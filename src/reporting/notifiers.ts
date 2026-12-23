import path from "node:path";
import nodemailer from "nodemailer";
import { redactSecrets, type NightWatchConfig } from "../config.js";
import type { MorningReportData } from "../types.js";
import {
  buildDiscordTimelinePayloads,
  buildDiscordWebhookPayloads,
  buildPlainEnglishSummary,
  renderMorningReportChatText,
  renderMorningReportEmailHtml,
  renderSlackPayloads,
} from "./morning-report.js";

export type NotificationChannel = "slack" | "discord" | "telegram" | "email";

export interface NotificationReceipt {
  readonly channel: NotificationChannel;
  readonly status: "sent" | "skipped" | "failed";
  readonly detail: string;
}

/**
 * Sends the cumulative Morning Summary and all logs from shift start to Slack via Webhook.
 */
export async function sendSlackNotification(
  webhookUrl: string | undefined,
  data: MorningReportData,
): Promise<NotificationReceipt> {
  if (!webhookUrl) {
    return { channel: "slack", status: "skipped", detail: "SLACK_WEBHOOK_URL not set." };
  }

  try {
    const payloads = renderSlackPayloads(data);
    for (const payload of payloads) {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        return {
          channel: "slack",
          status: "failed",
          detail: redactSecrets(`Slack HTTP ${response.status}: ${errBody.slice(0, 200)}`),
        };
      }
    }

    return {
      channel: "slack",
      status: "sent",
      detail: `Delivered interactive Morning Summary & timeline (${payloads.length} message(s)) to Slack.`,
    };
  } catch (err: unknown) {
    return {
      channel: "slack",
      status: "failed",
      detail: redactSecrets(err instanceof Error ? err.message : String(err)),
    };
  }
}

/**
 * Sends the Morning Report to a Discord channel via Webhook.
 */
export async function sendDiscordNotification(
  webhookUrl: string | undefined,
  data: MorningReportData,
): Promise<NotificationReceipt> {
  if (!webhookUrl) {
    return { channel: "discord", status: "skipped", detail: "DISCORD_WEBHOOK_URL not set." };
  }

  try {
    const summaryPayloads = buildDiscordWebhookPayloads(data);
    for (const payload of summaryPayloads) {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        return {
          channel: "discord",
          status: "failed",
          detail: redactSecrets(`Discord HTTP ${response.status}: ${errBody.slice(0, 200)}`),
        };
      }
    }

    const timelinePayloads = buildDiscordTimelinePayloads(data);
    for (const timelinePayload of timelinePayloads) {
      const logRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(timelinePayload),
      });
      if (!logRes.ok) {
        break;
      }
    }

    return { channel: "discord", status: "sent", detail: "Delivered Morning Report embed to Discord." };
  } catch (err: unknown) {
    return {
      channel: "discord",
      status: "failed",
      detail: redactSecrets(err instanceof Error ? err.message : String(err)),
    };
  }
}

/**
 * Sends the Morning Report to a Telegram chat/group via Bot API.
 */
export async function sendTelegramNotification(
  botToken: string | undefined,
  chatId: string | undefined,
  data: MorningReportData,
): Promise<NotificationReceipt> {
  if (!botToken || !chatId) {
    return {
      channel: "telegram",
      status: "skipped",
      detail: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set.",
    };
  }

  try {
    const text = renderMorningReportChatText(data);
    const chunks = splitMessage(text, 3900);
    const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

    for (const chunk of chunks) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: chunk,
          disable_web_page_preview: true,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        return {
          channel: "telegram",
          status: "failed",
          detail: redactSecrets(`Telegram HTTP ${response.status}: ${errBody.slice(0, 200)}`),
        };
      }
    }

    return {
      channel: "telegram",
      status: "sent",
      detail: `Delivered Morning Report (${chunks.length} message(s)) to Telegram chat ${chatId}.`,
    };
  } catch (err: unknown) {
    return {
      channel: "telegram",
      status: "failed",
      detail: redactSecrets(err instanceof Error ? err.message : String(err)),
    };
  }
}

/**
 * Sends the Morning Report HTML + plain-text email digest via Resend HTTP API or Nodemailer SMTP.
 */
export async function sendEmailNotification(
  config: Pick<
    NightWatchConfig,
    "smtpHost" | "smtpPort" | "smtpSecure" | "smtpUser" | "smtpPass" | "emailFrom" | "emailTo" | "resendApiKey"
  >,
  data: MorningReportData,
): Promise<NotificationReceipt> {
  if (!config.emailTo) {
    return { channel: "email", status: "skipped", detail: "EMAIL_TO not set." };
  }

  const project = path.basename(data.targetDir);
  const summary = buildPlainEnglishSummary(data);
  const subject = `NightWatch Morning Report (${project}): ${summary.headline}`;
  const html = renderMorningReportEmailHtml(data);
  const text = renderMorningReportChatText(data);
  const from = config.emailFrom ?? config.smtpUser ?? "NightWatch <onboarding@resend.dev>";

  if (config.resendApiKey) {
    try {
      const recipients = config.emailTo.split(",").map((addr) => addr.trim()).filter(Boolean);
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: recipients, subject, html, text }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        return {
          channel: "email",
          status: "failed",
          detail: redactSecrets(`Resend HTTP ${response.status}: ${errBody.slice(0, 200)}`),
        };
      }

      return { channel: "email", status: "sent", detail: `Delivered Morning Report email via Resend to ${config.emailTo}.` };
    } catch (err: unknown) {
      return {
        channel: "email",
        status: "failed",
        detail: redactSecrets(err instanceof Error ? err.message : String(err)),
      };
    }
  }

  if (!config.smtpHost || !config.smtpUser || !config.smtpPass) {
    return {
      channel: "email",
      status: "skipped",
      detail: "Set SMTP_HOST/SMTP_USER/SMTP_PASS (or RESEND_API_KEY) + EMAIL_TO to enable email.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass,
      },
    });

    await transporter.sendMail({
      from,
      to: config.emailTo,
      subject,
      text,
      html,
    });

    return { channel: "email", status: "sent", detail: `Delivered Morning Report email via SMTP to ${config.emailTo}.` };
  } catch (err: unknown) {
    return {
      channel: "email",
      status: "failed",
      detail: redactSecrets(err instanceof Error ? err.message : String(err)),
    };
  }
}

/**
 * Dispatches the Morning Report across all configured channels (Discord, Telegram, Email) in parallel.
 */
export async function deliverMorningReport(
  config: Pick<
    NightWatchConfig,
    | "slackWebhookUrl"
    | "discordWebhookUrl"
    | "telegramBotToken"
    | "telegramChatId"
    | "smtpHost"
    | "smtpPort"
    | "smtpSecure"
    | "smtpUser"
    | "smtpPass"
    | "emailFrom"
    | "emailTo"
    | "resendApiKey"
  >,
  data: MorningReportData,
): Promise<NotificationReceipt[]> {
  return Promise.all([
    sendSlackNotification(config.slackWebhookUrl, data),
    sendDiscordNotification(config.discordWebhookUrl, data),
    sendTelegramNotification(config.telegramBotToken, config.telegramChatId, data),
    sendEmailNotification(config, data),
  ]);
}

function splitMessage(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) {
    return [text];
  }
  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    chunks.push(text.slice(cursor, cursor + maxLen));
    cursor += maxLen;
  }
  return chunks;
}
