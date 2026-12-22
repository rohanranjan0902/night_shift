import fs from "node:fs";
import path from "node:path";
import { redactSecrets, type NightWatchConfig } from "../config.js";
import { buildMorningReportData, buildPlainEnglishSummary } from "../reporting/morning-report.js";
import { CheckpointManager } from "../state/checkpoint.js";
import type { ShiftCheckpointState, ShiftLogEntry, TaskSource } from "../types.js";

export interface HumanTaskItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly statusLabel: "Fixed" | "Working on it" | "Needs your review" | "Waiting";
  readonly statusKey: "completed" | "active" | "attention" | "waiting";
  readonly summary: string;
  readonly prUrl?: string;
  readonly prNumber?: number;
  readonly conflictResolved: boolean;
}

export interface HumanActivityItem {
  readonly timeLabel: string;
  readonly message: string;
  readonly tone: "normal" | "warn" | "good";
}

export interface DashboardSnapshot {
  readonly generatedAt: string;
  readonly projectName: string;
  readonly githubRepo: string | null;
  readonly githubBaseBranch: string;
  readonly targetDir: string;
  readonly modelSpec: string;
  readonly sonarConfigured: boolean;
  readonly sonarProjectKey?: string;
  readonly shiftRunning: boolean;
  readonly headline: string;
  readonly story: string;
  readonly humanTasks: HumanTaskItem[];
  readonly humanActivity: HumanActivityItem[];
  readonly checkpoint: ShiftCheckpointState | null;
  readonly logFileName: string | null;
  readonly logLines: string[];
  readonly logEntries: ShiftLogEntry[];
  readonly morningReportFileName: string | null;
  readonly morningReportMarkdown: string | null;
}

/**
 * Collects the latest checkpoint, run logs, Morning Report, and non-technical summaries for the UI.
 */
export function loadDashboardSnapshot(
  config: Pick<
    NightWatchConfig,
    | "stateDir"
    | "runsDir"
    | "reportsDir"
    | "targetDir"
    | "modelSpec"
    | "sonarToken"
    | "sonarProjectKey"
    | "githubRepo"
    | "githubBaseBranch"
  >,
  shiftRunning = false,
): DashboardSnapshot {
  const checkpoint = CheckpointManager.readExisting(config.stateDir) ?? null;

  const logFile = resolveLogFile(config.runsDir, checkpoint?.runId);
  const rawLines = logFile ? readTailLines(logFile.fullPath, 200) : [];
  const logLines = rawLines.map((line) => redactSecrets(line));

  const jsonlPath = logFile ? logFile.fullPath.replace(/\.log$/, ".jsonl") : undefined;
  const logEntries = jsonlPath && fs.existsSync(jsonlPath) ? parseJsonlEntries(jsonlPath, 200) : [];

  const report = resolveMorningReport(config.reportsDir, checkpoint?.runId);
  const targetDir = checkpoint?.targetDir ?? config.targetDir;
  const projectName = config.githubRepo ?? path.basename(targetDir);

  let headline = "Ready when you are.";
  let story = "Connect a GitHub repository and start a 6-hour shift to fix issues while you sleep.";

  if (checkpoint) {
    const data = buildMorningReportData(checkpoint, {
      configured: Boolean(config.sonarToken && config.sonarProjectKey),
      status: "NONE",
      details: "",
      conditions: [],
    });
    const plain = buildPlainEnglishSummary(data);
    headline = checkpoint.status === "running" || shiftRunning
      ? "Working through your project right now."
      : plain.headline;
    story = checkpoint.status === "running" || shiftRunning
      ? "NightWatch is checking issues, applying safe fixes, and testing every change automatically."
      : plain.story;
  }

  const humanTasks = (checkpoint?.tasks ?? []).map(toHumanTask);
  const humanActivity = logEntries.slice(-25).reverse().map(toHumanActivity);

  return {
    generatedAt: new Date().toISOString(),
    projectName,
    githubRepo: config.githubRepo ?? null,
    githubBaseBranch: config.githubBaseBranch,
    targetDir,
    modelSpec: config.modelSpec,
    sonarConfigured: Boolean(config.sonarToken && config.sonarProjectKey),
    sonarProjectKey: config.sonarProjectKey,
    shiftRunning: shiftRunning || checkpoint?.status === "running",
    headline,
    story,
    humanTasks,
    humanActivity,
    checkpoint,
    logFileName: logFile?.fileName ?? null,
    logLines,
    logEntries,
    morningReportFileName: report?.fileName ?? null,
    morningReportMarkdown: report ? redactSecrets(report.content) : null,
  };
}

function toHumanTask(task: ShiftCheckpointState["tasks"][number]): HumanTaskItem {
  const cleanTitle = task.title.replace(/^\[Issue #\d+\]\s*/i, "").replace(/^\[Sonar [^\]]+\]\s*/i, "").trim();

  let statusLabel: HumanTaskItem["statusLabel"] = "Waiting";
  let statusKey: HumanTaskItem["statusKey"] = "waiting";

  if (task.status === "completed") {
    statusLabel = "Fixed";
    statusKey = "completed";
  } else if (task.status === "fixing" || task.status === "verifying" || task.status === "in_progress") {
    statusLabel = "Working on it";
    statusKey = "active";
  } else if (task.status === "needs_human" || task.status === "failed") {
    statusLabel = "Needs your review";
    statusKey = "attention";
  }

  let summary: string;
  if (task.status === "completed") {
    summary = task.prUrl
      ? "Fixed, verified, and opened as a Pull Request ready for you to merge."
      : "Fixed and verified cleanly with automated checks.";
  } else if (task.status === "needs_human" || task.status === "failed") {
    summary = "Tried fixing automatically, but checks did not pass—kept your code safe and flagged for you.";
  } else if (statusKey === "active") {
    summary = "Currently applying a fix and running safety checks.";
  } else {
    summary = "Queued for the next check.";
  }

  return {
    id: task.id,
    title: task.issueNumber ? `#${task.issueNumber} — ${cleanTitle}` : cleanTitle,
    category: friendlyCategory(task.source),
    statusLabel,
    statusKey,
    summary,
    prUrl: task.prUrl,
    prNumber: task.prNumber,
    conflictResolved: Boolean(task.conflictResolved),
  };
}

function toHumanActivity(entry: ShiftLogEntry): HumanActivityItem {
  const timeLabel = entry.timestamp.slice(11, 19);
  const raw = entry.event;

  let message = raw;
  let tone: HumanActivityItem["tone"] = entry.level === "warn" || entry.level === "error" ? "warn" : "normal";

  if (raw.startsWith("Started new NightWatch shift")) {
    message = "Started 6-hour overnight shift.";
    tone = "good";
  } else if (raw.startsWith("Recovered interrupted shift")) {
    message = "Resumed smoothly after an interruption without redoing finished work.";
    tone = "warn";
  } else if (raw.startsWith("Scanning target workspace")) {
    message = "Checking project for open issues and failing checks...";
  } else if (raw.startsWith("Workspace scan finished")) {
    message = "Finished scanning project queue.";
  } else if (raw.startsWith("Invoking Tirion")) {
    message = "Writing a fix for the next issue...";
  } else if (raw.startsWith("Running verification suite")) {
    message = "Testing changes and checking quality standards...";
  } else if (raw.startsWith("Task verified and completed")) {
    message = "Fix passed all checks and is ready for review.";
    tone = "good";
  } else if (raw.startsWith("Verification failed")) {
    message = "Checks did not pass—reverted unsafe changes cleanly.";
    tone = "warn";
  } else if (raw.startsWith("Tirion fix attempt did not succeed")) {
    message = "Fix attempt hit a snag—saving state and moving safely.";
    tone = "warn";
  } else if (raw.startsWith("Morning Report generated")) {
    message = "Morning Summary is ready to read.";
    tone = "good";
  } else if (raw.startsWith("Notification [")) {
    message = raw.replace("Notification ", "Sent update ");
    tone = entry.level === "warn" ? "warn" : "good";
  } else if (raw.startsWith("Dispatching Omega")) {
    message = "Coordinating overnight crew on the next issue...";
  } else if (raw.startsWith("Omega workflow cycle completed")) {
    message = "Crew finished reviewing the current step.";
  }

  return { timeLabel, message, tone };
}

function friendlyCategory(source: TaskSource): string {
  switch (source) {
    case "github_issue":
      return "GitHub Issue";
    case "test_failure":
      return "Failing Check";
    case "sonarqube":
      return "Quality Check";
    case "typecheck":
      return "Safety Check";
    case "static_hygiene":
      return "Code Health";
  }
}

function resolveLogFile(
  runsDir: string,
  runId?: string,
): { fileName: string; fullPath: string } | undefined {
  if (!fs.existsSync(runsDir)) {
    return undefined;
  }

  if (runId) {
    const exactName = `night-shift-${runId}.log`;
    const exactPath = path.join(runsDir, exactName);
    if (fs.existsSync(exactPath)) {
      return { fileName: exactName, fullPath: exactPath };
    }
  }

  const candidates = fs
    .readdirSync(runsDir)
    .filter((name) => name.endsWith(".log"))
    .map((name) => {
      const fullPath = path.join(runsDir, name);
      return { fileName: name, fullPath, mtimeMs: fs.statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  return candidates[0] ? { fileName: candidates[0].fileName, fullPath: candidates[0].fullPath } : undefined;
}

function resolveMorningReport(
  reportsDir: string,
  runId?: string,
): { fileName: string; content: string } | undefined {
  if (!fs.existsSync(reportsDir)) {
    return undefined;
  }

  if (runId) {
    const exactName = `morning-report-${runId}.md`;
    const exactPath = path.join(reportsDir, exactName);
    if (fs.existsSync(exactPath)) {
      return { fileName: exactName, content: fs.readFileSync(exactPath, "utf8") };
    }
  }

  const latestPath = path.join(reportsDir, "latest-morning-report.md");
  if (fs.existsSync(latestPath)) {
    return { fileName: "latest-morning-report.md", content: fs.readFileSync(latestPath, "utf8") };
  }

  return undefined;
}

function readTailLines(filePath: string, limit: number): string[] {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/).filter(Boolean);
  return lines.slice(-limit);
}

function parseJsonlEntries(filePath: string, limit: number): ShiftLogEntry[] {
  const lines = readTailLines(filePath, limit);
  const parsed: ShiftLogEntry[] = [];
  for (const line of lines) {
    try {
      parsed.push(JSON.parse(redactSecrets(line)) as ShiftLogEntry);
    } catch {
      // Skip partial/malformed trailing lines during live writes
    }
  }
  return parsed;
}
