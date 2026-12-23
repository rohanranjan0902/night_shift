import fs from "node:fs";
import path from "node:path";
import { redactSecrets } from "../config.js";
import type { MorningReportData, NightWatchTask, ShiftCheckpointState, SonarGateStatus, TaskSource } from "../types.js";

/**
 * Builds structured Morning Report data from a checkpoint state and latest SonarQube gate.
 */
export function buildMorningReportData(
  state: Readonly<ShiftCheckpointState>,
  sonarGate: SonarGateStatus,
  logs: readonly string[] = [],
): MorningReportData {
  const startedMs = Date.parse(state.startedAt);
  const endedMs = Date.parse(state.endedAt ?? new Date().toISOString());
  const durationMinutes = Math.max(0, Math.round((endedMs - startedMs) / 60_000));

  return {
    runId: state.runId,
    targetDir: state.targetDir,
    startedAt: state.startedAt,
    generatedAt: new Date().toISOString(),
    durationMinutes,
    cyclesCompleted: state.cyclesCompleted,
    recoveryCount: state.recoveryCount,
    completedTasks: state.tasks.filter((t) => t.status === "completed"),
    failedTasks: state.tasks.filter((t) => t.status === "failed" || t.status === "needs_human"),
    pendingTasks: state.tasks.filter(
      (t) =>
        t.status === "pending" ||
        t.status === "in_progress" ||
        t.status === "fixing" ||
        t.status === "verifying",
    ),
    sonarGate,
    notes: state.notes,
    logs,
  };
}

/**
 * Summarizes in 1–2 plain lines what a task or PR actually changes.
 */
export function summarizeTaskForHumans(task: Pick<NightWatchTask, "title" | "description" | "fixSummary" | "lastError">): string {
  const sourceText = task.fixSummary || task.description || task.title;
  const cleaned = sourceText
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^GitHub Issue #\d+:\s*/i, "")
    .replace(/Issue Details:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return oneLine(cleaned, 180);
}

/**
 * Returns a plain-English, non-technical summary headline and honest narrative.
 */
export function buildPlainEnglishSummary(data: MorningReportData): {
  headline: string;
  story: string;
  qualitySummary: string;
  crashStory: string;
} {
  const doneCount = data.completedTasks.length;
  const failCount = data.failedTasks.length;
  const pendingCount = data.pendingTasks.length;
  const durationLabel = formatDuration(data.durationMinutes);

  let headline: string;
  let story: string;

  if (doneCount > 0 && failCount === 0 && pendingCount === 0) {
    headline = "Smooth overnight shift — everything we touched is fixed and verified.";
    story = `Your NightWatch team worked for ${durationLabel}, fixed ${doneCount} issue(s), and verified every single change with automated tests before saving.`;
  } else if (doneCount > 0 && failCount > 0) {
    headline = `Mixed shift — ${doneCount} fixed cleanly, ${failCount} need your eyes this morning.`;
    story = `We worked for ${durationLabel}. We safely fixed ${doneCount} issue(s), but ${failCount} problem(s) failed our safety checks—so we rolled back those risky edits instead of leaving broken code behind.`;
  } else if (doneCount === 0 && failCount > 0) {
    headline = `Rough night — ${failCount} issue(s) could not be fixed safely without a human.`;
    story = `We ran for ${durationLabel} and attempted fixes, but none passed our verification checks. Rather than guessing and breaking your app, we reverted every unverified edit and flagged what went wrong below.`;
  } else if (pendingCount > 0) {
    headline = `Shift paused with ${pendingCount} item(s) still waiting in the queue.`;
    story = `We worked for ${durationLabel} across ${data.cyclesCompleted} patrol round(s). ${pendingCount} item(s) are still queued for the next shift.`;
  } else {
    headline = "All quiet overnight — no bugs or warnings needed fixing.";
    story = `We patrolled your project for ${durationLabel} across ${data.cyclesCompleted} round(s) and found nothing broken.`;
  }

  const qualitySummary =
    data.sonarGate.status === "OK"
      ? "All automated quality and security checks passed (Green)."
      : data.sonarGate.status === "ERROR"
        ? "Quality checks flagged problems that still need attention (Red)."
        : data.sonarGate.status === "NONE"
          ? "Code checks haven't received a baseline upload yet (run `npm run sonar:scan` once to activate the green badge)."
          : "External quality dashboard is not connected yet (local checks still ran).";

  const crashStory =
    data.recoveryCount > 0
      ? `Honest note: the process stopped unexpectedly ${data.recoveryCount} time(s) overnight, but it remembered its saved progress and resumed right where it left off without redoing finished work.`
      : "No crashes or interruptions happened during this shift.";

  return { headline, story, qualitySummary, crashStory };
}

/**
 * Renders an honest, plain-English + technical Morning Handover Report in Markdown.
 */
export function renderMorningReportMarkdown(data: MorningReportData): string {
  const plain = buildPlainEnglishSummary(data);
  const totalHandled = data.completedTasks.length + data.failedTasks.length;

  const lines: string[] = [
    `# NightWatch Morning Report — \`${data.runId}\``,
    "",
    `> **Good Morning!** ${plain.headline}`,
    "",
    "## The Short Version (Plain English)",
    "",
    `${plain.story}`,
    "",
    `- **Safety & Quality Checks:** ${plain.qualitySummary}`,
    `- **Reliability:** ${plain.crashStory}`,
    "",
    "## Shift Telemetry",
    "",
    "| Metric | Value |",
    "| :--- | :--- |",
    `| **Target Project** | \`${path.basename(data.targetDir)}\` (\`${data.targetDir}\`) |`,
    `| **Started At** | ${data.startedAt} |`,
    `| **Generated At** | ${data.generatedAt} |`,
    `| **Total Shift Duration** | ${formatDuration(data.durationMinutes)} |`,
    `| **Patrol Cycles Completed** | ${data.cyclesCompleted} |`,
    `| **Crash / Interrupt Recoveries** | ${data.recoveryCount} |`,
    `| **Fixed & Verified** | ${data.completedTasks.length} / ${totalHandled || data.pendingTasks.length} |`,
    `| **Needs Human Attention** | ${data.failedTasks.length} |`,
    `| **SonarQube Quality Gate** | **${data.sonarGate.status}** (${data.sonarGate.details}) |`,
    "",
    "## What We Fixed Overnight",
    "",
  ];

  if (data.completedTasks.length === 0) {
    lines.push("- Nothing reached `completed` status during this run.");
  } else {
    for (const task of data.completedTasks) {
      const files = task.filesChanged.length > 0 ? task.filesChanged.join(", ") : "no files modified";
      const prNote = task.prUrl ? ` | PR: [#${task.prNumber ?? "open"}](${task.prUrl})` : "";
      const branchNote = task.branchName ? ` | Branch: \`${task.branchName}\`` : "";
      const conflictNote = task.conflictResolved ? " | Merge conflict resolved cleanly" : "";
      lines.push(`- **[${task.severity.toUpperCase()}] ${task.title}** (\`${task.id}\`)`);
      lines.push(`  - What this was: ${describeSourcePlainly(task.source)} | Attempts: ${task.attempts} | Files: \`${files}\`${branchNote}${prNote}${conflictNote}`);
      lines.push(`  - About this PR: ${summarizeTaskForHumans(task)}`);
    }
  }
  lines.push("");

  lines.push("## Honest Failures & What Went Wrong (Needs Your Review)");
  lines.push("");
  if (data.failedTasks.length === 0) {
    lines.push("- Zero unhandled failures or stuck tasks escalated.");
  } else {
    for (const task of data.failedTasks) {
      const prNote = task.prUrl ? ` | Needs-Review PR: [#${task.prNumber ?? "open"}](${task.prUrl})` : "";
      const branchNote = task.branchName ? ` | Branch: \`${task.branchName}\`` : "";
      lines.push(`- **[${task.status.toUpperCase()}] ${task.title}** (\`${task.id}\`) after ${task.attempts} attempt(s)${branchNote}${prNote}`);
      lines.push(`  - About this PR: ${summarizeTaskForHumans(task)}`);
      lines.push(`  - Why it matters: ${describeSourcePlainly(task.source)}`);
      if (task.lastError) {
        lines.push(`  - What went wrong: \`${oneLine(task.lastError, 260)}\``);
      }
    }
  }
  lines.push("");

  if (data.pendingTasks.length > 0) {
    lines.push("## Still Waiting in Queue");
    lines.push("");
    for (const task of data.pendingTasks) {
      lines.push(`- \`${task.id}\` (${task.status}): ${task.title}`);
    }
    lines.push("");
  }

  lines.push("## Overnight Timeline & Recovery Notes");
  lines.push("");
  if (data.notes.length === 0) {
    lines.push("- Smooth run with no interruptions or anomalies recorded.");
  } else {
    for (const note of data.notes) {
      lines.push(`- ${note}`);
    }
  }
  lines.push("");

  lines.push("## Cumulative Shift Logs (Start to Now)");
  lines.push("");
  if (!data.logs || data.logs.length === 0) {
    lines.push("- No shift log entries recorded yet.");
  } else {
    lines.push("```text");
    lines.push(...data.logs);
    lines.push("```");
  }
  lines.push("");

  lines.push("## Your 2-Minute Morning Checklist");
  lines.push("");
  lines.push("1. Open the project and review the overnight changes before merging.");
  lines.push("2. Confirm SonarQube Cloud Quality Gate is **OK** on `main`.");
  if (data.failedTasks.length > 0) {
    lines.push(`3. Check the ${data.failedTasks.length} item(s) under *What Went Wrong* above—we left the code untouched where fixes didn't pass tests.`);
  } else {
    lines.push("3. Grab coffee—zero escalations waiting.");
  }
  lines.push("");

  return redactSecrets(lines.join("\n"));
}

/**
 * Renders a concise, non-technical plain-text digest for Telegram & SMS/chat notifications.
 */
export function renderMorningReportChatText(data: MorningReportData): string {
  const plain = buildPlainEnglishSummary(data);
  const project = path.basename(data.targetDir);

  const lines: string[] = [
    `☀️ NightWatch Morning Report (${project})`,
    "",
    plain.headline,
    plain.story,
    "",
    `⏱ Time worked: ${formatDuration(data.durationMinutes)} (${data.cyclesCompleted} rounds)`,
    `✅ Fixed & verified: ${data.completedTasks.length}`,
    `⚠️ Needs your decision: ${data.failedTasks.length}`,
    `⏳ Still queued: ${data.pendingTasks.length}`,
    `🛡️ Crash recoveries: ${data.recoveryCount}`,
    `📊 Quality Gate: ${data.sonarGate.status} — ${plain.qualitySummary}`,
  ];

  if (data.completedTasks.length > 0) {
    lines.push("", "✅ Fixed overnight (ready for your review/merge):");
    for (const task of data.completedTasks) {
      const prSuffix = task.prUrl ? ` → PR #${task.prNumber ?? ""}: ${task.prUrl}` : "";
      lines.push(`• ${task.title}${prSuffix}`);
      lines.push(`  What this PR does: ${summarizeTaskForHumans(task)}`);
    }
  }

  if (data.failedTasks.length > 0) {
    lines.push("", "❌ Honest confession (what went wrong / human review needed):");
    for (const task of data.failedTasks) {
      const prSuffix = task.prUrl ? ` → PR #${task.prNumber ?? ""}: ${task.prUrl}` : "";
      const reason = task.lastError ? oneLine(task.lastError, 110) : "Verification tests did not pass";
      lines.push(`• ${task.title}${prSuffix}`);
      lines.push(`  About this PR: ${summarizeTaskForHumans(task)} (Issue: ${reason})`);
    }
  }

  if (data.logs && data.logs.length > 0) {
    lines.push("", `📜 Cumulative Shift Logs (${data.logs.length} entries from shift start):`);
    lines.push(...data.logs);
  }

  lines.push("", `📁 Run ID: ${data.runId}`);
  return redactSecrets(lines.join("\n"));
}

/**
 * Renders cumulative summary + full shift logs split into Slack-safe text chunks.
 */
export function renderSlackReportChunks(data: MorningReportData): string[] {
  return renderSlackPayloads(data).map((p) => p.text);
}

/**
 * Converts raw technical shift logs into clean, chronological plain-English timeline entries.
 */
export function formatHumanTimeline(
  logs: readonly string[],
  tasks: readonly NightWatchTask[] = [],
): string[] {
  const titleById = new Map(
    tasks.map((t) => [t.id, t.title.replace(/^\[Issue #\d+\]\s*/i, "").trim()]),
  );
  const timeline: string[] = [];

  for (const rawLine of logs) {
    const cleanRaw = redactSecrets(rawLine).trim();
    if (!cleanRaw) {
      continue;
    }

    const match = cleanRaw.match(
      /^\[([^\]]+)\] \[([A-Z]+)\] \[cycle=(\d+)\] \[([a-z]+)\](?: task=(\S+))? (.*)$/,
    );
    if (!match) {
      timeline.push(`• ${cleanRaw}`);
      continue;
    }

    const [, iso, , cycleStr, , taskId, rest] = match;
    const timeLabel = formatHumanTime(iso);
    const taskLabel = taskId ? formatTaskRef(taskId, titleById.get(taskId)) : undefined;
    const message = humanizeLogEvent(rest, cycleStr, taskLabel);
    if (message) {
      timeline.push(`• **${timeLabel}** — ${message}`);
    }
  }

  return timeline;
}

/**
 * Renders Slack Block Kit payloads (clean cards + clickable PR links + plain-English timeline).
 */
export function renderSlackPayloads(
  data: MorningReportData,
): Array<{ text: string; blocks?: Array<Record<string, unknown>> }> {
  const plain = buildPlainEnglishSummary(data);
  const project = path.basename(data.targetDir);
  const allTasks = [...data.completedTasks, ...data.failedTasks, ...data.pendingTasks];
  const timeline = formatHumanTimeline(data.logs ?? [], allTasks);

  const summaryFallback = [
    `*☀️ NightWatch Morning Summary — ${project}*`,
    `*${plain.headline}*`,
    plain.story,
    ...(data.completedTasks.length > 0
      ? data.completedTasks.map(
          (t) => `• ${t.title}${t.prUrl ? ` (<${t.prUrl}|PR #${t.prNumber ?? "open"}>)` : ""} — ${summarizeTaskForHumans(t)}`,
        )
      : []),
    ...(data.failedTasks.length > 0
      ? data.failedTasks.map(
          (t) => `• ${t.title}${t.prUrl ? ` (<${t.prUrl}|Review PR #${t.prNumber ?? "open"}>)` : ""} — ${summarizeTaskForHumans(t)}`,
        )
      : []),
    ...timeline,
  ].join("\n");

  const blocks: Array<Record<string, unknown>> = [
    {
      type: "header",
      text: { type: "plain_text", text: `☀️ NightWatch Morning Summary — ${project}`, emoji: true },
    },
    {
      type: "section",
      text: { type: "mrkdwn", text: `*${plain.headline}*\n${plain.story}` },
    },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*⏱ Time Worked*\n${formatDuration(data.durationMinutes)} (${data.cyclesCompleted} rounds)` },
        { type: "mrkdwn", text: `*✅ Ready to Merge*\n${data.completedTasks.length} PR(s)` },
        { type: "mrkdwn", text: `*⚠️ Needs Review*\n${data.failedTasks.length} item(s)` },
        { type: "mrkdwn", text: `*⏳ Waiting in Queue*\n${data.pendingTasks.length} item(s)` },
      ],
    },
    { type: "divider" },
  ];

  if (data.completedTasks.length > 0) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*✅ Fixed & Ready for Your Approval*\n${data.completedTasks
          .map((t) => {
            const link = t.prUrl ? `<${t.prUrl}|Open PR #${t.prNumber ?? "open"} ↗>` : "_Fixed locally_";
            return `• *${t.title}* — ${link}\n   ${summarizeTaskForHumans(t)}`;
          })
          .join("\n")}`.slice(0, 2900),
      },
    });
  }

  if (data.failedTasks.length > 0) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*⚠️ Needs Human Review (Main Kept Safe)*\n${data.failedTasks
          .map((t) => {
            const link = t.prUrl ? `<${t.prUrl}|Review PR #${t.prNumber ?? "open"} ↗>` : "_Flagged for review_";
            return `• *${t.title}* — ${link}\n   ${summarizeTaskForHumans(t)}`;
          })
          .join("\n")}`.slice(0, 2900),
      },
    });
  }

  const payloads: Array<{ text: string; blocks?: Array<Record<string, unknown>> }> = [];

  if (timeline.length === 0) {
    blocks.push({
      type: "context",
      elements: [{ type: "mrkdwn", text: `NightWatch • Run ${data.runId} • Human approval required before merge` }],
    });
    payloads.push({ text: redactSecrets(summaryFallback), blocks });
    return payloads;
  }

  // First payload carries summary + first chunk of readable timeline
  const timelineChunks = groupLinesByLength(timeline.map((l) => l.replaceAll("**", "*")), 2600);
  blocks.push({
    type: "section",
    text: {
      type: "mrkdwn",
      text: `*📜 What Happened (Cumulative Timeline)*\n${timelineChunks[0]}`,
    },
  });
  blocks.push({
    type: "context",
    elements: [{ type: "mrkdwn", text: `NightWatch • Run ${data.runId} • ${timeline.length} cumulative updates` }],
  });
  payloads.push({ text: redactSecrets(summaryFallback), blocks });

  for (let i = 1; i < timelineChunks.length; i += 1) {
    const chunkText = `*📜 Activity Timeline (continued ${i + 1}/${timelineChunks.length})*\n${timelineChunks[i]}`;
    payloads.push({
      text: redactSecrets(chunkText),
      blocks: [{ type: "section", text: { type: "mrkdwn", text: redactSecrets(chunkText) } }],
    });
  }

  return payloads;
}

/**
 * Builds clean, human-readable Discord embeds for the cumulative overnight timeline.
 */
export function buildDiscordTimelinePayloads(data: MorningReportData): Array<Record<string, unknown>> {
  const allTasks = [...data.completedTasks, ...data.failedTasks, ...data.pendingTasks];
  const timeline = formatHumanTimeline(data.logs ?? [], allTasks);
  if (timeline.length === 0) {
    return [];
  }

  const chunks = groupLinesByLength(timeline, 3500);
  return chunks.map((chunk, idx) => ({
    username: "NightWatch Morning Reporter",
    embeds: [
      {
        title:
          chunks.length > 1
            ? `📜 Overnight Activity Timeline (${idx + 1}/${chunks.length})`
            : "📜 What Happened Overnight (Activity Timeline)",
        description: redactSecrets(chunk),
        color: 0xff8b3e,
        footer: {
          text: `NightWatch • ${timeline.length} cumulative update(s) from shift start`,
        },
        timestamp: data.generatedAt,
      },
    ],
  }));
}

/**
 * Builds a rich Discord Webhook embed payload suitable for both technical and non-technical readers.
 */
export function buildDiscordWebhookPayload(data: MorningReportData): Record<string, unknown> {
  return buildDiscordWebhookPayloads(data)[0]!;
}

/**
 * Splits rich Discord Morning Report embeds cleanly so no single Discord webhook message
 * exceeds Discord's 6,000-character embed limit even with 25+ Pull Requests.
 */
export function buildDiscordWebhookPayloads(data: MorningReportData): Array<Record<string, unknown>> {
  const plain = buildPlainEnglishSummary(data);
  const project = path.basename(data.targetDir);

  const color =
    data.failedTasks.length > 0
      ? 0xd96b27
      : data.completedTasks.length > 0
        ? 0x246a49
        : 0xff8b3e;

  const fixedEntries = data.completedTasks.map((t) => {
    const linkPart = t.prUrl ? `🔗 **[Open PR #${t.prNumber ?? ""} ↗](${t.prUrl})**` : "Saved locally";
    return `**${t.title}** — ${linkPart}\n↳ ${summarizeTaskForHumans(t)}`;
  });

  const failedEntries = data.failedTasks.map((t) => {
    const linkPart = t.prUrl ? `🔗 **[Review PR #${t.prNumber ?? ""} ↗](${t.prUrl})**` : "Main untouched";
    const why = oneLine(t.lastError ?? "Automated checks did not pass cleanly.", 90);
    return `**${t.title}** — ${linkPart}\n↳ ${summarizeTaskForHumans(t)} *(Needs review: ${why})*`;
  });

  const summaryFields: Array<{ name: string; value: string; inline: boolean }> = [
    { name: "⏱ Time Worked", value: `${formatDuration(data.durationMinutes)} (${data.cyclesCompleted} rounds)`, inline: true },
    { name: "✅ Ready to Merge", value: `${data.completedTasks.length} Pull Request(s)`, inline: true },
    { name: "⚠️ Needs Review", value: `${data.failedTasks.length} item(s)`, inline: true },
    { name: "⏳ Still Queued", value: `${data.pendingTasks.length} item(s)`, inline: true },
    { name: "🛡️ Recoveries", value: `${data.recoveryCount}`, inline: true },
    { name: "📊 Quality Gate", value: `${data.sonarGate.status}`, inline: true },
  ];

  const detailFields: Array<{ name: string; value: string; inline: boolean }> = [
    ...buildDiscordFields("✅ Wins Overnight (Click to Review & Merge)", fixedEntries, "None completed in this round yet."),
    ...buildDiscordFields(
      "⚠️ Needs Human Review (PRs Opened Safely)",
      failedEntries,
      "None — nothing needs review right now.",
    ),
  ];

  const primaryTitle = `☀️ NightWatch Morning Report: ${project}`;
  const primaryDescription = redactSecrets(`**${plain.headline}**\n\n${plain.story}`);
  const footerText = `NightWatch • Only you can merge PRs • Run ${data.runId}`;

  const batches: Array<Array<{ name: string; value: string; inline: boolean }>> = [summaryFields];
  let currentChars = primaryTitle.length + primaryDescription.length + footerText.length + fieldBatchSize(summaryFields);

  for (const field of detailFields) {
    const cost = field.name.length + field.value.length;
    const currentBatch = batches[batches.length - 1]!;
    if (currentBatch.length >= 20 || currentChars + cost > 4800) {
      batches.push([field]);
      currentChars = primaryTitle.length + footerText.length + cost;
    } else {
      currentBatch.push(field);
      currentChars += cost;
    }
  }

  return batches.map((fields, idx) => ({
    username: "NightWatch Morning Reporter",
    embeds: [
      {
        title: idx === 0 ? primaryTitle : `${primaryTitle} (Part ${idx + 1}/${batches.length})`,
        description: idx === 0 ? primaryDescription : "Continued list of Pull Requests opened overnight:",
        color,
        fields,
        footer: { text: footerText },
        timestamp: data.generatedAt,
      },
    ],
  }));
}

function fieldBatchSize(fields: ReadonlyArray<{ name: string; value: string }>): number {
  return fields.reduce((sum, f) => sum + f.name.length + f.value.length, 0);
}

function buildDiscordFields(
  baseTitle: string,
  entries: readonly string[],
  emptyText: string,
): Array<{ name: string; value: string; inline: boolean }> {
  if (entries.length === 0) {
    return [{ name: baseTitle, value: emptyText, inline: false }];
  }

  const chunks: string[] = [];
  let current = "";
  for (const item of entries) {
    const clean = redactSecrets(item);
    const sep = current ? "\n\n" : "";
    if (current.length + sep.length + clean.length > 980) {
      if (current) {
        chunks.push(current);
      }
      current = clean.slice(0, 980);
    } else {
      current += `${sep}${clean}`;
    }
  }
  if (current) {
    chunks.push(current);
  }

  return chunks.map((value, idx) => ({
    name: chunks.length > 1 ? `${baseTitle} (${idx + 1}/${chunks.length})` : baseTitle,
    value,
    inline: false,
  }));
}

/**
 * Renders a warm cream-styled HTML Email Digest that is easy for anyone to read.
 */
export function renderMorningReportEmailHtml(data: MorningReportData): string {
  const plain = buildPlainEnglishSummary(data);
  const project = escapeHtml(path.basename(data.targetDir));

  const renderTaskRow = (task: NightWatchTask, isFailure: boolean) => {
    const bg = isFailure ? "#fdf2f0" : "#f1f7f3";
    const border = isFailure ? "#e8c5c0" : "#c5dfd0";
    const tagColor = isFailure ? "#b23228" : "#246a49";
    const detail = isFailure
      ? `${summarizeTaskForHumans(task)} (Issue: ${oneLine(task.lastError ?? "Could not pass verification checks cleanly.", 140)})`
      : summarizeTaskForHumans(task);
    const prBadge = task.prUrl
      ? `<div style="margin-top:6px;"><a href="${escapeHtml(task.prUrl)}" style="color:#a64b2a;font-weight:700;text-decoration:underline;">Open PR #${task.prNumber ?? ""} ↗</a></div>`
      : "";

    return `<div style="background:${bg};border:1px solid ${border};border-radius:10px;padding:12px 14px;margin-bottom:10px;">
      <div style="font-weight:700;color:#221d17;font-size:14px;">
        <span style="color:${tagColor};text-transform:uppercase;font-size:11px;margin-right:6px;">${escapeHtml(task.severity)}</span>
        ${escapeHtml(task.title)}
      </div>
      <div style="color:#574e42;font-size:12px;margin-top:4px;">${escapeHtml(describeSourcePlainly(task.source))} • Attempts: ${task.attempts}/${task.maxAttempts}</div>
      <div style="color:#3b342b;font-size:12px;margin-top:6px;">${escapeHtml(detail)}</div>
      ${prBadge}
    </div>`;
  };

  const completedHtml =
    data.completedTasks.length > 0
      ? data.completedTasks.map((t) => renderTaskRow(t, false)).join("")
      : `<p style="color:#847867;font-size:13px;">No issues reached completed status during this run.</p>`;

  const failedHtml =
    data.failedTasks.length > 0
      ? data.failedTasks.map((t) => renderTaskRow(t, true)).join("")
      : `<p style="color:#246a49;font-size:13px;">Zero failures or escalations overnight.</p>`;

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#f6f1e7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#221d17;">
  <div style="max-width:640px;margin:0 auto;background:#fffdf9;border:1px solid #e3dac8;border-radius:16px;padding:26px 28px;">
    <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#a64b2a;">NightWatch Morning Briefing</div>
    <h1 style="font-family:Georgia,serif;font-size:24px;margin:6px 0 10px;color:#221d17;">Good Morning — ${project}</h1>
    <p style="font-size:15px;line-height:1.55;color:#221d17;margin:0 0 8px;"><strong>${escapeHtml(plain.headline)}</strong></p>
    <p style="font-size:14px;line-height:1.6;color:#574e42;margin:0 0 18px;">${escapeHtml(plain.story)}</p>

    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;background:#fcfaf4;border:1px solid #e3dac8;border-radius:10px;">
      <tr>
        <td style="padding:10px 12px;font-size:12px;color:#847867;">Time Worked<br><strong style="font-size:16px;color:#221d17;">${escapeHtml(formatDuration(data.durationMinutes))}</strong></td>
        <td style="padding:10px 12px;font-size:12px;color:#847867;">Fixed &amp; Safe<br><strong style="font-size:16px;color:#246a49;">${data.completedTasks.length}</strong></td>
        <td style="padding:10px 12px;font-size:12px;color:#847867;">Needs Review<br><strong style="font-size:16px;color:#b23228;">${data.failedTasks.length}</strong></td>
        <td style="padding:10px 12px;font-size:12px;color:#847867;">Crash Recoveries<br><strong style="font-size:16px;color:#221d17;">${data.recoveryCount}</strong></td>
      </tr>
    </table>

    <div style="background:#f3ede0;border-radius:10px;padding:12px 14px;font-size:13px;color:#3b342b;margin-bottom:20px;">
      <strong>Quality Checks (${escapeHtml(data.sonarGate.status)}):</strong> ${escapeHtml(plain.qualitySummary)}<br/>
      <strong>Reliability:</strong> ${escapeHtml(plain.crashStory)}
    </div>

    <h2 style="font-family:Georgia,serif;font-size:17px;margin:0 0 10px;color:#221d17;">What We Fixed Overnight</h2>
    ${completedHtml}

    <h2 style="font-family:Georgia,serif;font-size:17px;margin:20px 0 10px;color:#221d17;">Honest Confession (What Went Wrong)</h2>
    ${failedHtml}

    ${
      data.logs && data.logs.length > 0
        ? `<h2 style="font-family:Georgia,serif;font-size:17px;margin:20px 0 10px;color:#221d17;">Cumulative Shift Logs (${data.logs.length} entries from start)</h2>
    <pre style="background:#171210;color:#FDFAF6;padding:12px 14px;border-radius:10px;font-size:11px;line-height:1.5;overflow-x:auto;white-space:pre-wrap;">${escapeHtml(data.logs.join("\n"))}</pre>`
        : ""
    }

    <hr style="border:none;border-top:1px solid #e3dac8;margin:22px 0 14px;"/>
    <div style="font-size:11px;color:#847867;">Run ID: ${escapeHtml(data.runId)} • Generated at ${escapeHtml(data.generatedAt)}</div>
  </div>
</body>
</html>`;

  return redactSecrets(html);
}

/**
 * Writes both a run-specific report and `latest-morning-report.md` inside `reportsDir`.
 */
export function writeMorningReport(
  reportsDir: string,
  data: MorningReportData,
): { reportPath: string; latestPath: string } {
  fs.mkdirSync(reportsDir, { recursive: true });
  const markdown = renderMorningReportMarkdown(data);
  const reportPath = path.join(reportsDir, `morning-report-${data.runId}.md`);
  const latestPath = path.join(reportsDir, "latest-morning-report.md");

  fs.writeFileSync(reportPath, markdown, "utf8");
  fs.writeFileSync(latestPath, markdown, "utf8");
  return { reportPath, latestPath };
}

function formatHumanTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso.slice(11, 16) || "Now";
  }
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatTaskRef(taskId: string, cleanTitle?: string): string {
  if (taskId.startsWith("gh-issue:")) {
    const num = taskId.split(":")[1];
    return cleanTitle ? `**Issue #${num}** (*${oneLine(cleanTitle, 70)}*)` : `**Issue #${num}**`;
  }
  return cleanTitle ? `*${oneLine(cleanTitle, 70)}*` : `\`${taskId}\``;
}

function humanizeLogEvent(rawEvent: string, cycleStr: string, taskLabel?: string): string | undefined {
  const braceIdx = rawEvent.indexOf(" {");
  const textWithoutJson = (
    braceIdx !== -1 && rawEvent.trimEnd().endsWith("}")
      ? rawEvent.slice(0, braceIdx)
      : rawEvent
  ).trim();
  const targetRef = taskLabel ?? "next issue";
  const suffix = taskLabel ? ` on ${taskLabel}` : "";

  if (textWithoutJson.startsWith("Started new NightWatch shift")) {
    return "🚀 Started the overnight shift.";
  }
  if (textWithoutJson.startsWith("Recovered interrupted shift")) {
    return "🔄 Resumed seamlessly after an interruption without redoing finished work.";
  }
  if (
    textWithoutJson.startsWith("Using existing git workspace") ||
    textWithoutJson.startsWith("Scanning target workspace") ||
    textWithoutJson.startsWith("Omega workflow cycle completed") ||
    textWithoutJson.startsWith("Morning Report generated")
  ) {
    return undefined;
  }
  if (textWithoutJson.startsWith("Cloned ")) {
    return "📂 Connected and synced the GitHub repository.";
  }
  if (textWithoutJson.startsWith("Workspace scan finished")) {
    const totalMatch = rawEvent.match(/"discoveredTotal"\s*:\s*(\d+)/);
    const newlyMatch = rawEvent.match(/"newlyQueued"\s*:\s*(\d+)/);
    const newly = newlyMatch ? Number(newlyMatch[1]) : 0;
    const total = totalMatch ? Number(totalMatch[1]) : undefined;
    if (Number(cycleStr) > 1 && newly === 0) {
      return undefined;
    }
    return total !== undefined
      ? `🔍 Checked project backlog — tracking **${total} item(s)**.`
      : "🔍 Checked project backlog for open issues.";
  }
  if (textWithoutJson.startsWith("Dispatching Omega team workflow")) {
    return `🤖 Round ${cycleStr}: started working on ${targetRef}.`;
  }
  if (textWithoutJson.startsWith("Invoking Tirion headless fixer")) {
    return `🛠️ Writing a fix${suffix}...`;
  }
  if (textWithoutJson.startsWith("Running verification suite")) {
    return `🧪 Running tests and safety checks${suffix}...`;
  }
  if (textWithoutJson.startsWith("Task verified and completed")) {
    return `✅ Fixed, tested, and opened a Pull Request${suffix} for your approval.`;
  }
  if (textWithoutJson.includes("opened PR #") && textWithoutJson.includes("human review")) {
    return `⚠️ Automated checks did not pass${suffix} — kept \`main\` safe and opened a **Needs Human Review** PR.`;
  }
  if (textWithoutJson.startsWith("Verification failed")) {
    return `⚠️ Checks failed${suffix} — kept your code safe and moved cleanly to the next step.`;
  }
  if (textWithoutJson.startsWith("Tirion fix attempt did not succeed")) {
    return `⚠️ Fix attempt hit a snag${suffix} — saved progress safely.`;
  }
  if (textWithoutJson.startsWith("Cycle ") && textWithoutJson.includes("finished with status=")) {
    if (textWithoutJson.endsWith("status=completed")) {
      return `✅ Finished & opened PR for ${targetRef}.`;
    }
    if (textWithoutJson.endsWith("status=needs_human")) {
      return `⚠️ Opened **Needs Human Review** PR for ${targetRef} (main kept safe).`;
    }
    if (textWithoutJson.endsWith("status=pending") || textWithoutJson.endsWith("status=retry_queued")) {
      return `🔁 Saved state — retrying ${targetRef} on the next round.`;
    }
    return undefined;
  }
  if (textWithoutJson.startsWith("Reached maxCycles") || textWithoutJson.startsWith("Reached ")) {
    return "🏁 Completed planned rounds cleanly.";
  }
  if (textWithoutJson.startsWith("Received SIG")) {
    return "⏹️ Stopped cleanly at your request.";
  }
  if (textWithoutJson.startsWith("Notification [")) {
    return "📣 Sent status digest.";
  }

  return `${oneLine(textWithoutJson, 160)}`;
}

function groupLinesByLength(lines: readonly string[], maxChars: number): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const line of lines) {
    const clean = redactSecrets(line);
    const sep = current ? "\n" : "";
    if (current.length + sep.length + clean.length > maxChars) {
      if (current) {
        chunks.push(current);
      }
      current = clean.slice(0, maxChars);
    } else {
      current += `${sep}${clean}`;
    }
  }
  if (current) {
    chunks.push(current);
  }
  return chunks;
}

function describeSourcePlainly(source: TaskSource): string {
  switch (source) {
    case "github_issue":
      return "Open GitHub issue waiting to be fixed";
    case "test_failure":
      return "Automated test catching broken app behavior";
    case "sonarqube":
      return "Code quality or security warning from SonarQube";
    case "typecheck":
      return "Type mismatch that could cause runtime crashes";
    case "static_hygiene":
      return "Code cleanliness / error-handling warning";
  }
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) {
    return `${mins}m`;
  }
  return `${hrs}h ${mins}m`;
}

function oneLine(text: string, maxLen: number): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  if (collapsed.length <= maxLen) {
    return collapsed;
  }
  return `${collapsed.slice(0, maxLen)}...`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
