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
  };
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
      if (task.fixSummary) {
        lines.push(`  - What changed: ${oneLine(task.fixSummary, 220)}`);
      }
    }
  }
  lines.push("");

  lines.push("## Honest Failures & What Went Wrong (Needs Your Review)");
  lines.push("");
  if (data.failedTasks.length === 0) {
    lines.push("- Zero unhandled failures or stuck tasks escalated.");
  } else {
    for (const task of data.failedTasks) {
      lines.push(`- **[${task.status.toUpperCase()}] ${task.title}** (\`${task.id}\`) after ${task.attempts} attempt(s)`);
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
    for (const note of data.notes.slice(-20)) {
      lines.push(`- ${note}`);
    }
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
    for (const task of data.completedTasks.slice(0, 6)) {
      const prSuffix = task.prUrl ? ` → PR #${task.prNumber ?? ""}: ${task.prUrl}` : "";
      lines.push(`• ${task.title}${prSuffix}`);
    }
    if (data.completedTasks.length > 6) {
      lines.push(`• ...and ${data.completedTasks.length - 6} more`);
    }
  }

  if (data.failedTasks.length > 0) {
    lines.push("", "❌ Honest confession (what went wrong):");
    for (const task of data.failedTasks.slice(0, 5)) {
      const reason = task.lastError ? oneLine(task.lastError, 110) : "Verification tests did not pass";
      lines.push(`• ${task.title} — ${reason}`);
    }
  }

  lines.push("", `📁 Run ID: ${data.runId}`);
  return redactSecrets(lines.join("\n"));
}

/**
 * Builds a rich Discord Webhook embed payload suitable for both technical and non-technical readers.
 */
export function buildDiscordWebhookPayload(data: MorningReportData): Record<string, unknown> {
  const plain = buildPlainEnglishSummary(data);
  const project = path.basename(data.targetDir);

  // Emerald for clean wins, crimson for failures, amber for partial/pending
  const color =
    data.failedTasks.length > 0
      ? 0xb23228
      : data.completedTasks.length > 0
        ? 0x246a49
        : 0x9c6514;

  const fixedPreview =
    data.completedTasks.length > 0
      ? data.completedTasks
          .slice(0, 5)
          .map((t) => (t.prUrl ? `• **${t.title}** — [PR #${t.prNumber ?? ""}](${t.prUrl})` : `• **${t.title}**`))
          .join("\n")
      : "None completed in this run.";

  const failedPreview =
    data.failedTasks.length > 0
      ? data.failedTasks
          .slice(0, 4)
          .map((t) => `• **${t.title}** — ${oneLine(t.lastError ?? "Tests failed; reverted safely.", 110)}`)
          .join("\n")
      : "None — nothing escalated.";

  return {
    username: "NightWatch Morning Reporter",
    embeds: [
      {
        title: `☀️ Morning Report: ${project}`,
        description: redactSecrets(`**${plain.headline}**\n\n${plain.story}`),
        color,
        fields: [
          {
            name: "Shift Summary",
            value: [
              `⏱ **Duration:** ${formatDuration(data.durationMinutes)} (${data.cyclesCompleted} cycles)`,
              `✅ **Fixed:** ${data.completedTasks.length}`,
              `⚠️ **Needs You:** ${data.failedTasks.length}`,
              `⏳ **Queued:** ${data.pendingTasks.length}`,
              `🛡️ **Crash Recoveries:** ${data.recoveryCount}`,
              `📊 **Quality Gate:** ${data.sonarGate.status}`,
            ].join("\n"),
            inline: false,
          },
          {
            name: "✅ Wins Overnight",
            value: redactSecrets(fixedPreview.slice(0, 1000)),
            inline: false,
          },
          {
            name: "❌ Honest Confession (What Went Wrong)",
            value: redactSecrets(failedPreview.slice(0, 1000)),
            inline: false,
          },
        ],
        footer: {
          text: `NightWatch • Run ${data.runId}`,
        },
        timestamp: data.generatedAt,
      },
    ],
  };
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
      ? oneLine(task.lastError ?? "Could not pass verification checks; code was left untouched.", 200)
      : oneLine(task.fixSummary ?? `Verified cleanly (${task.filesChanged.join(", ") || "no file diff"}).`, 200);

    return `<div style="background:${bg};border:1px solid ${border};border-radius:10px;padding:12px 14px;margin-bottom:10px;">
      <div style="font-weight:700;color:#221d17;font-size:14px;">
        <span style="color:${tagColor};text-transform:uppercase;font-size:11px;margin-right:6px;">${escapeHtml(task.severity)}</span>
        ${escapeHtml(task.title)}
      </div>
      <div style="color:#574e42;font-size:12px;margin-top:4px;">${escapeHtml(describeSourcePlainly(task.source))} • Attempts: ${task.attempts}/${task.maxAttempts}</div>
      <div style="color:#3b342b;font-size:12px;margin-top:6px;">${escapeHtml(detail)}</div>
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
