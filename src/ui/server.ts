import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { loadConfig, type NightWatchConfig } from "../config.js";
import { readCumulativeRunLogs } from "../logging/shift-logger.js";
import { buildMorningReportData } from "../reporting/morning-report.js";
import { deliverMorningReport } from "../reporting/notifiers.js";
import { CheckpointManager } from "../state/checkpoint.js";
import { fetchSonarQualityGate } from "../tools/sonarqube-client.js";
import { loadDashboardSnapshot } from "./dashboard-data.js";
import { renderDashboardHtml } from "./dashboard-html.js";

export interface StartedUiServer {
  readonly server: http.Server;
  readonly port: number;
  readonly url: string;
  close(): Promise<void>;
}

/**
 * Builds the HTTP request handler for the NightWatch Control Room dashboard.
 */
export function createDashboardHandler(baseConfig: NightWatchConfig): http.RequestListener {
  const html = renderDashboardHtml();
  let activeShiftProcess: ChildProcess | null = null;

  return async (req, res) => {
    const reqPath = (req.url ?? "/").split("?")[0];

    if (reqPath === "/" || reqPath === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }

    if (reqPath === "/api/snapshot") {
      const freshConfig = refreshConfigSafely(baseConfig);
      const snapshot = loadDashboardSnapshot(freshConfig, activeShiftProcess !== null);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(snapshot));
      return;
    }

    if (reqPath === "/api/sonar") {
      try {
        const gate = await fetchSonarQualityGate(refreshConfigSafely(baseConfig));
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(gate));
      } catch (err: unknown) {
        res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ status: "ERROR", details: err instanceof Error ? err.message : String(err) }));
      }
      return;
    }

    if (reqPath === "/api/notify" && req.method === "POST") {
      try {
        const freshConfig = refreshConfigSafely(baseConfig);
        const state = CheckpointManager.readExisting(freshConfig.stateDir);
        if (!state) {
          res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ error: "No shift started yet. Start a shift first to collect updates and logs." }));
          return;
        }
        const gate = await fetchSonarQualityGate(freshConfig);
        const cumulativeLogs = readCumulativeRunLogs(freshConfig.runsDir, state.runId);
        const data = buildMorningReportData(state, gate, cumulativeLogs);
        const receipts = await deliverMorningReport(freshConfig, data);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ receipts, logLineCount: cumulativeLogs.length }));
      } catch (err: unknown) {
        res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
      }
      return;
    }

    if (reqPath === "/api/shift/start" && req.method === "POST") {
      if (activeShiftProcess) {
        res.writeHead(409, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "A shift is already running." }));
        return;
      }

      const body = await readJsonBody(req);
      const githubRepo = typeof body.githubRepo === "string" ? body.githubRepo.trim() : "";
      const resume = body.resume === true;
      const freshConfig = refreshConfigSafely(baseConfig, githubRepo || undefined);

      const args = [
        "--import",
        "tsx",
        "src/index.ts",
        "shift",
        "--duration-hours",
        "6",
      ];
      if (!resume) {
        args.push("--fresh");
      }
      if (githubRepo) {
        args.push("--github", githubRepo);
      } else if (freshConfig.githubRepo) {
        args.push("--github", freshConfig.githubRepo);
      }

      fs.mkdirSync(freshConfig.runsDir, { recursive: true });
      const errLogFd = fs.openSync(path.join(freshConfig.runsDir, "ui-shift.log"), "a");
      const child = spawn(process.execPath, args, {
        cwd: process.cwd(),
        env: {
          ...process.env,
          NIGHTWATCH_STATE_DIR: freshConfig.stateDir,
          NIGHTWATCH_RUNS_DIR: freshConfig.runsDir,
          NIGHTWATCH_REPORTS_DIR: freshConfig.reportsDir,
        },
        stdio: ["ignore", errLogFd, errLogFd],
      });
      fs.closeSync(errLogFd);

      activeShiftProcess = child;
      child.once("exit", () => {
        if (activeShiftProcess === child) {
          activeShiftProcess = null;
        }
      });

      res.writeHead(202, { "Content-Type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify({
          started: true,
          resumed: resume,
          target: githubRepo || freshConfig.githubRepo || freshConfig.targetDir,
          durationHours: 6,
        }),
      );
      return;
    }

    if (reqPath === "/api/shift/stop" && req.method === "POST") {
      if (activeShiftProcess) {
        activeShiftProcess.kill("SIGTERM");
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ stopped: true, detail: "Stop signal sent; finishing current safe step." }));
        return;
      }

      const freshConfig = refreshConfigSafely(baseConfig);
      const pidPath = path.join(freshConfig.stateDir, "shift.pid");
      if (fs.existsSync(pidPath)) {
        const pid = Number.parseInt(fs.readFileSync(pidPath, "utf8").trim(), 10);
        if (Number.isFinite(pid) && pid > 0) {
          try {
            process.kill(pid, "SIGTERM");
            res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ stopped: true, detail: "Stop signal sent to running shift." }));
            return;
          } catch {
            fs.rmSync(pidPath, { force: true });
          }
        }
      }

      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ stopped: false, detail: "No shift is currently running." }));
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Not found" }));
  };
}

function refreshConfigSafely(baseConfig: NightWatchConfig, githubRepo?: string): NightWatchConfig {
  try {
    const loaded = loadConfig(githubRepo ? { githubRepo } : {});
    return {
      ...loaded,
      stateDir: baseConfig.stateDir,
      runsDir: baseConfig.runsDir,
      reportsDir: baseConfig.reportsDir,
    };
  } catch {
    return baseConfig;
  }
}

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/**
 * Starts the local NightWatch Control Room HTTP server.
 */
export async function startDashboardServer(
  config: NightWatchConfig,
  port = 3333,
): Promise<StartedUiServer> {
  const server = http.createServer(createDashboardHandler(config));

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      server.off("error", reject);
      resolve();
    });
  });

  const boundPort = (server.address() as AddressInfo).port;
  const url = `http://127.0.0.1:${boundPort}`;

  return {
    server,
    port: boundPort,
    url,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
