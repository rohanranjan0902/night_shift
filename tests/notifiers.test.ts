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
    expect(receipts).toHaveLength(3);
    expect(receipts.every((r) => r.status === "skipped")).toBe(true);
  });

  it("delivers rich plain-English payloads to Discord, Telegram, and Resend email", async () => {
    const data = buildMorningReportData(sampleState, gate);
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, id: "msg-1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const config = {
      ...loadConfig(),
      discordWebhookUrl: "https://discord.com/api/webhooks/123/abc",
      telegramBotToken: "123456:TEST_TOKEN",
      telegramChatId: "999888777",
      emailFrom: "nightwatch@example.com",
      emailTo: "owner@example.com",
      resendApiKey: "re_test_1234567",
    };

    const receipts = await deliverMorningReport(config, data);
    expect(receipts.map((r) => [r.channel, r.status])).toEqual([
      ["discord", "sent"],
      ["telegram", "sent"],
      ["email", "sent"],
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const discordCall = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(discordCall[0]).toBe("https://discord.com/api/webhooks/123/abc");
    expect(String(discordCall[1].body)).toContain("Morning Report: demo-shop");

    const telegramCall = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect(telegramCall[0]).toContain("api.telegram.org/bot123456:TEST_TOKEN/sendMessage");
    expect(String(telegramCall[1].body)).toContain("Honest confession");

    const emailCall = fetchMock.mock.calls[2] as unknown as [string, RequestInit];
    expect(emailCall[0]).toBe("https://api.resend.com/emails");
    expect(String(emailCall[1].body)).toContain("Good Morning");
  });
});
