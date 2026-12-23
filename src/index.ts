import { runAgent } from "@future-agi/omega-core";
import { loadConfig, type CliOverrides } from "./config.js";
import { readCumulativeRunLogs } from "./logging/shift-logger.js";
import { buildMorningReportData, writeMorningReport } from "./reporting/morning-report.js";
import { deliverMorningReport } from "./reporting/notifiers.js";
import { runNightShift } from "./shift/runner.js";
import { CheckpointManager } from "./state/checkpoint.js";
import { isGithubConfigured, validateGithubAccess } from "./tools/github-client.js";
import { fetchSonarQualityGate, isSonarConfigured, validateSonarToken } from "./tools/sonarqube-client.js";
import { checkTirionAvailable, pingTirionHeadless } from "./tools/tirion-runner.js";
import { startDashboardServer } from "./ui/server.js";

function parseArgs(argv: readonly string[]): {
  command: string;
  overrides: CliOverrides;
  runId?: string;
  fresh: boolean;
  live: boolean;
  send: boolean;
  noNotify: boolean;
  port: number;
} {
  const [, , command = "help", ...rest] = argv;
  const overrides: CliOverrides = {};
  let runId: string | undefined;
  let fresh = false;
  let live = false;
  let send = false;
  let noNotify = false;
  let port = Number.parseInt(process.env.NIGHTWATCH_UI_PORT ?? "3333", 10) || 3333;

  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    const next = rest[i + 1];
    switch (arg) {
      case "--target":
        if (next) {
          overrides.targetDir = next;
          i += 1;
        }
        break;
      case "--duration-hours":
        if (next) {
          overrides.durationHours = Number(next);
          i += 1;
        }
        break;
      case "--cycles":
        if (next) {
          overrides.maxCycles = Number.parseInt(next, 10);
          i += 1;
        }
        break;
      case "--interval-sec":
        if (next) {
          overrides.intervalSec = Number(next);
          i += 1;
        }
        break;
      case "--model":
        if (next) {
          overrides.modelSpec = next;
          i += 1;
        }
        break;
      case "--github":
        if (next) {
          overrides.githubRepo = next;
          i += 1;
        }
        break;
      case "--base-branch":
        if (next) {
          overrides.githubBaseBranch = next;
          i += 1;
        }
        break;
      case "--run-id":
        if (next) {
          runId = next;
          i += 1;
        }
        break;
      case "--dry-run":
        overrides.dryRun = true;
        break;
      case "--fresh":
        fresh = true;
        break;
      case "--live":
        live = true;
        break;
      case "--send":
        send = true;
        break;
      case "--no-notify":
        noNotify = true;
        break;
      case "--port":
        if (next) {
          port = Number.parseInt(next, 10) || 3333;
          i += 1;
        }
        break;
      default:
        break;
    }
  }

  return { command, overrides, runId, fresh, live, send, noNotify, port };
}

async function handleDoctor(overrides: CliOverrides, live: boolean): Promise<void> {
  const config = loadConfig(overrides);
  const tirion = await checkTirionAvailable(config.tirionBin);
  const sonarConfigured = isSonarConfigured(config);
  const githubConfigured = isGithubConfigured(config);

  console.log("=== NightWatch Doctor ===");
  console.log(`Node.js:          ${process.version}`);
  console.log(`Target Workspace: ${config.targetDir}`);
  console.log(`Omega Model:      ${config.modelSpec}`);
  console.log(`Tirion CLI:       ${tirion.available ? `OK (${tirion.version})` : `MISSING (${tirion.error})`}`);
  console.log(`SonarQube Cloud:  ${sonarConfigured ? `CONFIGURED (${config.sonarProjectKey})` : "UNCONFIGURED (set SONAR_TOKEN & SONAR_PROJECT_KEY in .env)"}`);
  console.log(`GitHub Repo:      ${githubConfigured ? `CONFIGURED (${config.githubRepo}, base=${config.githubBaseBranch})` : "UNCONFIGURED (set GITHUB_REPO & GITHUB_TOKEN in .env)"}`);

  if (!live) {
    return;
  }

  console.log("\n=== Live API & Model Checks ===");
  let allOk = true;

  if (githubConfigured) {
    const ghCheck = await validateGithubAccess(config);
    console.log(`GitHub Access:    ${ghCheck.valid ? "PASS" : "FAIL"} (${ghCheck.detail})`);
    if (!ghCheck.valid) {
      allOk = false;
    }
  } else {
    console.log("GitHub Access:    SKIP (not configured)");
  }

  if (sonarConfigured) {
    const tokenCheck = await validateSonarToken(config);
    const gate = await fetchSonarQualityGate(config);
    console.log(`Sonar Token:      ${tokenCheck.valid ? "PASS" : "FAIL"} (${tokenCheck.detail})`);
    console.log(`Sonar Gate:       ${gate.status} (${gate.details})`);
    if (!tokenCheck.valid) {
      allOk = false;
    }
  } else {
    console.log("Sonar Token:      SKIP (not configured)");
  }

  if (config.modelSpec === "echo") {
    console.log("Omega LLM Ping:   SKIP (OMEGA_MODEL=echo)");
  } else {
    try {
      const res = await runAgent(
        { name: "DoctorPing", instructions: "Reply with exactly: OK.", model: config.modelSpec },
        "OK",
      );
      const text = typeof res.content === "string" ? res.content.trim() : JSON.stringify(res.content);
      console.log(`Omega LLM Ping:   PASS (${text.slice(0, 40)})`);
    } catch (err: unknown) {
      allOk = false;
      console.log(`Omega LLM Ping:   FAIL (${err instanceof Error ? err.message : String(err)})`);
    }
  }

  if (tirion.available) {
    const tirionPing = await pingTirionHeadless(config, 90);
    console.log(`Tirion LLM Ping:  ${tirionPing.ok ? "PASS" : "FAIL"} (${tirionPing.ok ? tirionPing.output.trim().slice(0, 40) : tirionPing.error})`);
    if (!tirionPing.ok) {
      allOk = false;
    }
  } else {
    allOk = false;
    console.log("Tirion LLM Ping:  FAIL (Tirion CLI missing)");
  }

  if (!allOk) {
    process.exitCode = 1;
  }
}

async function handleStatus(overrides: CliOverrides): Promise<void> {
  const config = loadConfig(overrides);
  const state = CheckpointManager.readExisting(config.stateDir);
  if (!state) {
    console.log("No checkpoint found yet. Run `npm run shift` or `npm run shift:demo` first.");
    return;
  }

  const completed = state.tasks.filter((t) => t.status === "completed").length;
  const pending = state.tasks.filter((t) => t.status === "pending").length;
  const escalated = state.tasks.filter((t) => t.status === "needs_human" || t.status === "failed").length;

  console.log("=== NightWatch Shift Status ===");
  console.log(`Run ID:           ${state.runId}`);
  console.log(`Status:           ${state.status}`);
  console.log(`Cycles Completed: ${state.cyclesCompleted}`);
  console.log(`Recoveries:       ${state.recoveryCount}`);
  console.log(`Tasks:            ${completed} completed | ${pending} pending | ${escalated} escalated | ${state.tasks.length} total`);
}

async function handleReport(overrides: CliOverrides, send: boolean): Promise<void> {
  const config = loadConfig(overrides);
  const state = CheckpointManager.readExisting(config.stateDir);
  if (!state) {
    console.log("No checkpoint state found to generate a report from.");
    return;
  }
  const gate = await fetchSonarQualityGate(config);
  const cumulativeLogs = readCumulativeRunLogs(config.runsDir, state.runId);
  const data = buildMorningReportData(state, gate, cumulativeLogs);
  const { reportPath, latestPath } = writeMorningReport(config.reportsDir, data);
  console.log(`Generated Morning Report:\n- ${reportPath}\n- ${latestPath}`);

  if (send) {
    const receipts = await deliverMorningReport(config, data);
    console.log("\n=== Morning Report Delivery ===");
    for (const r of receipts) {
      console.log(`- ${r.channel.padEnd(9)} ${r.status.toUpperCase()} — ${r.detail}`);
    }
    if (receipts.some((r) => r.status === "failed")) {
      process.exitCode = 1;
    }
  }
}

function printHelp(): void {
  console.log(`NightWatch — Autonomous Overnight Developer & SonarQube Agent Crew

Usage:
  nightwatch shift [options]    Run (or resume) an overnight shift
  nightwatch status             Inspect current checkpoint state
  nightwatch report [--send]    Generate Morning Report (and send to Slack/Discord/Telegram/Email)
  nightwatch ui [--port 3333]   Launch local NightWatch Control Room Web UI
  nightwatch doctor [--live]    Verify Node, Omega, Tirion CLI, and live API keys

Options:
  --target <dir>                Target repository directory (default: ./target-sample)
  --github <owner/repo>         Connect a GitHub repository (fetches issues, opens PRs)
  --base-branch <branch>        Base branch for PRs & conflict checks (default: main)
  --duration-hours <n>          Maximum shift duration in hours (default: 6)
  --cycles <n>                  Stop after N cycles (useful for local demos)
  --interval-sec <n>            Wait seconds between patrol cycles (default: 120)
  --model <spec>                Omega model spec (e.g., openai:gpt-4o-mini or echo)
  --run-id <id>                 Explicit run ID for logs & reports
  --fresh                       Ignore previous unfinished checkpoint and start fresh
  --dry-run                     Simulate Tirion edits without modifying files
  --no-notify                   Skip Slack/Discord/Telegram/Email delivery at end of shift
`);
}

async function main(): Promise<void> {
  const { command, overrides, runId, fresh, live, send, noNotify, port } = parseArgs(process.argv);

  switch (command) {
    case "shift": {
      const summary = await runNightShift(loadConfig(overrides), {
        runId,
        forceFresh: fresh,
        notify: !noNotify,
      });
      console.log("\n=== Shift Complete ===");
      console.log(JSON.stringify(summary, null, 2));
      break;
    }
    case "status":
      await handleStatus(overrides);
      break;
    case "report":
      await handleReport(overrides, send);
      break;
    case "ui": {
      const started = await startDashboardServer(loadConfig(overrides), port);
      console.log(`NightWatch Control Room UI running at ${started.url}`);
      console.log("Press Ctrl+C to stop.");
      await new Promise<void>((resolve) => {
        const stop = () => {
          void started.close().catch(() => undefined).finally(resolve);
        };
        process.once("SIGINT", stop);
        process.once("SIGTERM", stop);
      });
      break;
    }
    case "doctor":
      await handleDoctor(overrides, live);
      break;
    default:
      printHelp();
      break;
  }
}

main().catch((err: unknown) => {
  console.error("NightWatch error:", err);
  process.exit(1);
});
