import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../src/config.js";
import { buildMorningReportData } from "../src/reporting/morning-report.js";
import { deliverMorningReport } from "../src/reporting/notifiers.js";
import type { ShiftCheckpointState, SonarGateStatus } from "../src/types.js";

const sampleState: ShiftCheckpointState = {
  schemaVersion: 1,
  runId: "shift-notify-test",
  targetDir: "/tmp/demo-shop",
  status: "completed",
  startedAt: "2026-12-22T00:00:00.000Z",
  updatedAt: "2026-12-22T06:00:00.000Z",
  endedAt: "2026-12-22T06:00:00.000Z",
  cyclesCompleted: 12,
  recoveryCount: 1,
  tasks: [
    {
      id: "task-1",
      source: "test_failure",
      severity: "critical",
      title: "Fix checkout discount math",
      description: "Subtract discount instead of adding",
      status: "completed",
      attempts: 1,
      maxAttempts: 2,
      filesChanged: ["src/pricing.ts"],
      createdAt: "2026-12-22T00:10:00.000Z",
      updatedAt: "2026-12-22T00:15:00.000Z",
      completedAt: "2026-12-22T00:15:00.000Z",
    },
    {
      id: "task-2",
      source: "sonarqube",
      severity: "major",
      title: "Simplify nested auth check",
      description: "Complexity > 15",
      status: "needs_human",
      attempts: 2,
      maxAttempts: 2,
      lastError: "Tests failed on legacy SSO branch",
      filesChanged: [],
      createdAt: "2026-12-22T02:00:00.000Z",
      updatedAt: "2026-12-22T02:20:00.000Z",
    },
  ],
  notes: [],
};

const gate: SonarGateStatus = {
  configured: true,
  status: "OK",
  details: "SonarQube Quality Gate passed.",
  conditions: [],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Morning Report Notifiers (Discord, Telegram, Email)", () => {
  it("skips unconfigured channels cleanly without throwing", async () => {
    const data = buildMorningReportData(sampleState, gate);
    const config = {
      ...loadConfig(),
      slackWebhookUrl: undefined,
      discordWebhookUrl: undefined,
      telegramBotToken: undefined,
      telegramChatId: undefined,
      smtpHost: undefined,
      smtpUser: undefined,
      smtpPass: undefined,
      emailTo: undefined,
      resendApiKey: undefined,
    };

    const receipts = await deliverMorningReport(config, data);
    expect(receipts).toHaveLength(4);
    expect(receipts.every((r) => r.status === "skipped")).toBe(true);
  });

  it("delivers rich plain-English payloads + cumulative logs to Slack, Discord, Telegram, and Email", async () => {
    const cumulativeLogs = [
      "[2026-12-22T00:05:00.000Z] [INFO] [cycle=1] [fixer] Fixed discount math",
      "[2026-12-22T03:00:00.000Z] [WARN] [cycle=12] [verifier] Opened human-review PR",
    ];
    const data = buildMorningReportData(sampleState, gate, cumulativeLogs);
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, id: "msg-1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const config = {
      ...loadConfig(),
      slackWebhookUrl: "https://hooks.slack.com/services/T000/B000/XYZ",
      discordWebhookUrl: "https://discord.com/api/webhooks/123/abc",
      telegramBotToken: "123456:TEST_TOKEN",
      telegramChatId: "999888777",
      emailFrom: "nightwatch@example.com",
      emailTo: "owner@example.com",
      resendApiKey: "re_test_1234567",
    };

    const receipts = await deliverMorningReport(config, data);
    expect(receipts.map((r) => [r.channel, r.status])).toEqual([
      ["slack", "sent"],
      ["discord", "sent"],
      ["telegram", "sent"],
      ["email", "sent"],
    ]);

    const slackCall = fetchMock.mock.calls.find((c) => String((c as unknown[])[0]).includes("hooks.slack.com")) as unknown as [string, RequestInit];
    expect(slackCall).toBeTruthy();
    expect(String(slackCall[1].body)).toContain("NightWatch Morning Summary");
    expect(String(slackCall[1].body)).toContain("Fixed discount math");
    expect(String(slackCall[1].body)).toContain("Opened human-review PR");

    const discordCalls = fetchMock.mock.calls.filter((c) => String((c as unknown[])[0]).includes("discord.com")) as unknown as Array<[string, RequestInit]>;
    expect(discordCalls.length).toBeGreaterThanOrEqual(2);
    expect(String(discordCalls[0]?.[1].body)).toContain("Morning Report: demo-shop");
    expect(String(discordCalls[1]?.[1].body)).toContain("Fixed discount math");

    const telegramCall = fetchMock.mock.calls.find((c) => String((c as unknown[])[0]).includes("api.telegram.org")) as unknown as [string, RequestInit];
    expect(String(telegramCall[1].body)).toContain("Honest confession");

    const emailCall = fetchMock.mock.calls.find((c) => String((c as unknown[])[0]).includes("api.resend.com")) as unknown as [string, RequestInit];
    expect(String(emailCall[1].body)).toContain("Good Morning");
    expect(String(emailCall[1].body)).toContain("Cumulative Shift Logs");
  });
});
