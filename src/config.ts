import "dotenv/config";
import path from "node:path";
import { z } from "zod";

const ConfigSchema = z.object({
  targetDir: z.string().min(1),
  stateDir: z.string().min(1),
  runsDir: z.string().min(1),
  reportsDir: z.string().min(1),
  durationHours: z.number().positive(),
  maxCycles: z.number().int().positive().optional(),
  intervalSec: z.number().nonnegative(),
  maxRetriesPerTask: z.number().int().min(1).max(10),
  tirionTimeoutSec: z.number().int().positive(),
  modelSpec: z.string().min(1),
  tirionBin: z.string().min(1),
  tirionAccess: z.enum(["manual", "workspace", "auto", "full"]),
  tirionProviderProfile: z.string().optional(),
  tirionBaseModel: z.string().optional(),
  sonarHostUrl: z.string().url(),
  sonarOrganization: z.string().optional(),
  sonarProjectKey: z.string().optional(),
  sonarToken: z.string().optional(),
  githubToken: z.string().optional(),
  githubRepo: z.string().optional(),
  githubBaseBranch: z.string().min(1),
  githubIssueLabel: z.string().optional(),
  githubAutoPr: z.boolean(),
  slackWebhookUrl: z.string().url().optional(),
  discordWebhookUrl: z.string().url().optional(),
  telegramBotToken: z.string().optional(),
  telegramChatId: z.string().optional(),
  smtpHost: z.string().optional(),
  smtpPort: z.number().int().positive(),
  smtpSecure: z.boolean(),
  smtpUser: z.string().optional(),
  smtpPass: z.string().optional(),
  emailFrom: z.string().optional(),
  emailTo: z.string().optional(),
  resendApiKey: z.string().optional(),
  dryRun: z.boolean(),
});

export type NightWatchConfig = z.infer<typeof ConfigSchema>;

export interface CliOverrides {
  targetDir?: string;
  durationHours?: number;
  maxCycles?: number;
  intervalSec?: number;
  dryRun?: boolean;
  modelSpec?: string;
  githubRepo?: string;
  githubBaseBranch?: string;
}

function parseOptionalInt(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parsePositiveNumber(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Resolves NightWatch runtime configuration from environment variables and CLI overrides.
 */
export function loadConfig(overrides: CliOverrides = {}): NightWatchConfig {
  const cwd = process.cwd();
  const homeDir = process.env.HOME ?? "";
  const defaultTirion = homeDir ? path.join(homeDir, ".local", "bin", "tirion") : "tirion";

  const modelSpec = overrides.modelSpec ?? process.env.OMEGA_MODEL ?? "echo";
  const [rawProfile, ...inferredModelParts] = modelSpec.includes(":") ? modelSpec.split(":") : [];
  const inferredProfile = rawProfile === "gemini" ? "google" : rawProfile;
  const inferredModel = inferredModelParts.join(":");

  const githubRepo = overrides.githubRepo ?? (process.env.GITHUB_REPO || undefined);
  const githubToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || undefined;
  const defaultTargetDir = githubRepo
    ? path.join(cwd, "workspaces", githubRepo.replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replaceAll("/", "__"))
    : path.join(cwd, "target-sample");

  const envTargetDir = process.env.NIGHTWATCH_TARGET_DIR?.trim();
  const isDefaultSampleTarget = !envTargetDir || envTargetDir === "./target-sample" || envTargetDir === "target-sample";
  const resolvedTargetDir =
    overrides.targetDir ??
    (overrides.githubRepo ? defaultTargetDir : undefined) ??
    (githubRepo && isDefaultSampleTarget ? defaultTargetDir : envTargetDir) ??
    defaultTargetDir;

  const raw = {
    targetDir: path.resolve(resolvedTargetDir),
    stateDir: path.resolve(process.env.NIGHTWATCH_STATE_DIR ?? path.join(cwd, "state")),
    runsDir: path.resolve(process.env.NIGHTWATCH_RUNS_DIR ?? path.join(cwd, "runs")),
    reportsDir: path.resolve(process.env.NIGHTWATCH_REPORTS_DIR ?? path.join(cwd, "reports")),
    durationHours: overrides.durationHours ?? parsePositiveNumber(process.env.NIGHTWATCH_DURATION_HOURS, 6),
    maxCycles: overrides.maxCycles ?? parseOptionalInt(process.env.NIGHTWATCH_MAX_CYCLES),
    intervalSec: overrides.intervalSec ?? parsePositiveNumber(process.env.NIGHTWATCH_INTERVAL_SEC, 120),
    maxRetriesPerTask: parseOptionalInt(process.env.NIGHTWATCH_MAX_RETRIES) ?? 2,
    tirionTimeoutSec: parseOptionalInt(process.env.NIGHTWATCH_TIRION_TIMEOUT_SEC) ?? 300,
    modelSpec,
    tirionBin: process.env.TIRION_BIN ?? defaultTirion,
    tirionAccess: (process.env.TIRION_ACCESS as NightWatchConfig["tirionAccess"] | undefined) ?? "workspace",
    tirionProviderProfile: process.env.TIRION_BUILD_PROVIDER_PROFILE || inferredProfile || undefined,
    tirionBaseModel: process.env.TIRION_BUILD_BASE_MODEL || inferredModel || undefined,
    sonarHostUrl: process.env.SONAR_HOST_URL ?? "https://sonarcloud.io",
    sonarOrganization: process.env.SONAR_ORGANIZATION || undefined,
    sonarProjectKey: process.env.SONAR_PROJECT_KEY || undefined,
    sonarToken: process.env.SONAR_TOKEN || undefined,
    githubToken,
    githubRepo,
    githubBaseBranch: overrides.githubBaseBranch ?? (process.env.GITHUB_BASE_BRANCH || "main"),
    githubIssueLabel: process.env.GITHUB_ISSUE_LABEL || undefined,
    githubAutoPr: process.env.GITHUB_AUTO_PR !== "false" && Boolean(githubRepo && githubToken),
    slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || undefined,
    discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL || undefined,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || undefined,
    telegramChatId: process.env.TELEGRAM_CHAT_ID || undefined,
    smtpHost: process.env.SMTP_HOST || undefined,
    smtpPort: parseOptionalInt(process.env.SMTP_PORT) ?? 587,
    smtpSecure: process.env.SMTP_SECURE === "true",
    smtpUser: process.env.SMTP_USER || undefined,
    smtpPass: process.env.SMTP_PASS || undefined,
    emailFrom: process.env.EMAIL_FROM || process.env.SMTP_USER || undefined,
    emailTo: process.env.EMAIL_TO || undefined,
    resendApiKey: process.env.RESEND_API_KEY || undefined,
    dryRun: overrides.dryRun ?? process.env.NIGHTWATCH_DRY_RUN === "true",
  };

  return ConfigSchema.parse(raw);
}

/**
 * Redacts known secret values before persisting logs or reports.
 */
export function redactSecrets(input: string): string {
  const secretKeys = [
    "SONAR_TOKEN",
    "GROQ_API_KEY",
    "OPENAI_API_KEY",
    "ANTHROPIC_API_KEY",
    "GEMINI_API_KEY",
    "GITHUB_TOKEN",
    "GH_TOKEN",
    "OMEGA_API_KEY",
    "SLACK_WEBHOOK_URL",
    "DISCORD_WEBHOOK_URL",
    "TELEGRAM_BOT_TOKEN",
    "SMTP_PASS",
    "RESEND_API_KEY",
  ];

  let sanitized = input;
  for (const key of secretKeys) {
    const val = process.env[key];
    if (val && val.length >= 6) {
      sanitized = sanitized.split(val).join(`[REDACTED:${key}]`);
    }
  }
  return sanitized;
}
