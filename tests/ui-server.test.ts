import fs from "node:fs";
import type http from "node:http";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../src/config.js";
import { ShiftLogger } from "../src/logging/shift-logger.js";
import { CheckpointManager } from "../src/state/checkpoint.js";
import { loadDashboardSnapshot } from "../src/ui/dashboard-data.js";
import { createDashboardHandler } from "../src/ui/server.js";

const tempDirs: string[] = [];

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.SLACK_WEBHOOK_URL;
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

async function invokeHandler(
  handler: http.RequestListener,
  url: string,
): Promise<{ status: number; contentType: string; body: string }> {
  return new Promise((resolve) => {
    let status = 200;
    let headers: Record<string, string> = {};
    const chunks: string[] = [];

    const req = { url, method: "GET" } as http.IncomingMessage;
    const res = {
      writeHead(code: number, hdrs?: Record<string, string>) {
        status = code;
        headers = hdrs ?? {};
        return this;
      },
      end(chunk?: string | Buffer) {
        if (chunk) {
          chunks.push(chunk.toString());
        }
        resolve({
          status,
          contentType: headers["Content-Type"] ?? "",
          body: chunks.join(""),
        });
      },
    } as unknown as http.ServerResponse;

    void handler(req, res);
  });
}

async function invokePost(
  handler: http.RequestListener,
  url: string,
): Promise<{ status: number; body: string }> {
  return new Promise((resolve) => {
    let status = 200;
    const chunks: string[] = [];
    const req = {
      url,
      method: "POST",
      async *[Symbol.asyncIterator]() {
        yield Buffer.from("{}");
      },
    } as unknown as http.IncomingMessage;
    const res = {
      writeHead(code: number) {
        status = code;
        return this;
      },
      end(chunk?: string | Buffer) {
        if (chunk) chunks.push(chunk.toString());
        resolve({ status, body: chunks.join("") });
      },
    } as unknown as http.ServerResponse;
    void handler(req, res);
  });
}

describe("NightWatch Control Room UI server", () => {
  it("loads dashboard snapshot and serves HTML, JSON, and 404 responses cleanly", async () => {
    const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "nightwatch-ui-"));
    tempDirs.push(workDir);

    const stateDir = path.join(workDir, "state");
    const runsDir = path.join(workDir, "runs");
    const reportsDir = path.join(workDir, "reports");
    fs.mkdirSync(reportsDir, { recursive: true });

    const { manager } = CheckpointManager.loadOrCreate({
      stateDir,
      targetDir: path.resolve("target-sample"),
      runId: "ui-test-run",
      forceFresh: true,
    });
    manager.upsertDiscoveredTasks([
      {
        id: "ui-task-1",
        source: "test_failure",
        severity: "critical",
        title: "Sample UI task",
        description: "Verify dashboard serialization",
        maxAttempts: 2,
      },
    ]);

    process.env.NIGHTWATCH_QUIET = "true";
    const logger = new ShiftLogger(runsDir, "ui-test-run");
    logger.log({ cycle: 1, agent: "scanner", level: "info", event: "Scanned sample workspace" });
    delete process.env.NIGHTWATCH_QUIET;

    fs.writeFileSync(path.join(reportsDir, "latest-morning-report.md"), "# Morning Report\nAll good.", "utf8");

    const config = {
      ...loadConfig({ targetDir: path.resolve("target-sample") }),
      stateDir,
      runsDir,
      reportsDir,
    };

    const directSnapshot = loadDashboardSnapshot(config);
    expect(directSnapshot.checkpoint?.runId).toBe("ui-test-run");

    const handler = createDashboardHandler(config);

    const htmlRes = await invokeHandler(handler, "/");
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.contentType).toContain("text/html");
    expect(htmlRes.body).toContain("NightWatch Control Room");

    const snapRes = await invokeHandler(handler, "/api/snapshot");
    expect(snapRes.status).toBe(200);
    const snap = JSON.parse(snapRes.body) as {
      checkpoint: { runId: string; tasks: Array<{ id: string }> };
      humanTasks: Array<{ title: string; statusLabel: string }>;
      humanActivity: Array<{ message: string }>;
      headline: string;
      shiftRunning: boolean;
      interrupted: boolean;
      logEntries: Array<{ event: string }>;
      morningReportMarkdown: string;
    };
    expect(snap.checkpoint.runId).toBe("ui-test-run");
    expect(snap.checkpoint.tasks[0]?.id).toBe("ui-task-1");
    expect(snap.humanTasks[0]?.statusLabel).toBe("Waiting");
    expect(snap.humanActivity[0]?.message).toBe("Scanned sample workspace");
    expect(snap.shiftRunning).toBe(false);
    expect(snap.interrupted).toBe(true);
    expect(snap.logEntries[0]?.event).toBe("Scanned sample workspace");
    expect(snap.morningReportMarkdown).toContain("# Morning Report");

    const stopRes = await invokePost(handler, "/api/shift/stop");
    expect(stopRes.status).toBe(200);
    expect(JSON.parse(stopRes.body).stopped).toBe(false);

    const missingRes = await invokeHandler(handler, "/unknown-route");
    expect(missingRes.status).toBe(404);
  });

  it("sends full cumulative logs to Slack on click without resetting across repeated sends", async () => {
    const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "nightwatch-ui-cumul-"));
    tempDirs.push(workDir);

    const stateDir = path.join(workDir, "state");
    const runsDir = path.join(workDir, "runs");
    const reportsDir = path.join(workDir, "reports");
    fs.mkdirSync(reportsDir, { recursive: true });

    CheckpointManager.loadOrCreate({
      stateDir,
      targetDir: path.resolve("target-sample"),
      runId: "cumul-run",
      forceFresh: true,
    });

    process.env.NIGHTWATCH_QUIET = "true";
    const logger = new ShiftLogger(runsDir, "cumul-run");
    logger.log({ cycle: 1, agent: "scanner", level: "info", event: "Hour 1 scan completed" });
    logger.log({ cycle: 10, agent: "fixer", level: "info", event: "Hour 3 fix applied" });
    delete process.env.NIGHTWATCH_QUIET;

    const sentPayloads: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL, init?: RequestInit) => {
        const href = String(url);
        if (href.includes("hooks.slack.com")) {
          sentPayloads.push(String(init?.body ?? ""));
          return new Response("ok", { status: 200 });
        }
        return new Response(
          JSON.stringify({ ok: true, projectStatus: { status: "OK", conditions: [] } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }),
    );

    process.env.SLACK_WEBHOOK_URL = "https://hooks.slack.com/services/T1/B1/S1";
    const config = {
      ...loadConfig({ targetDir: path.resolve("target-sample") }),
      stateDir,
      runsDir,
      reportsDir,
      slackWebhookUrl: process.env.SLACK_WEBHOOK_URL,
    };
    const handler = createDashboardHandler(config);

    // Click at hour 3
    const firstSend = await invokePost(handler, "/api/notify");
    expect(firstSend.status).toBe(200);
    expect(JSON.parse(firstSend.body).logLineCount).toBe(2);
    expect(sentPayloads[0]).toContain("Hour 1 scan completed");
    expect(sentPayloads[0]).toContain("Hour 3 fix applied");

    // Another hour passes without resetting prior logs
    process.env.NIGHTWATCH_QUIET = "true";
    logger.log({ cycle: 15, agent: "verifier", level: "info", event: "Hour 4 checks verified" });
    delete process.env.NIGHTWATCH_QUIET;

    // Click again at hour 4 -> gets all 3 entries (hours 1..4)
    const secondSend = await invokePost(handler, "/api/notify");
    expect(secondSend.status).toBe(200);
    expect(JSON.parse(secondSend.body).logLineCount).toBe(3);
    expect(sentPayloads[1]).toContain("Hour 1 scan completed");
    expect(sentPayloads[1]).toContain("Hour 3 fix applied");
    expect(sentPayloads[1]).toContain("Hour 4 checks verified");
  });
});
