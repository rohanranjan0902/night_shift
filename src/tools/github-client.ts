import { redactSecrets, type NightWatchConfig } from "../config.js";
import type { NightWatchTask } from "../types.js";

export interface GithubRepoRef {
  readonly owner: string;
  readonly repo: string;
  readonly slug: string;
}

export interface GithubPullRequest {
  readonly number: number;
  readonly url: string;
  readonly title: string;
  readonly state: string;
}

/**
 * Parses `owner/repo` or `https://github.com/owner/repo(.git)` into owner and repo names.
 */
export function parseGithubRepo(input: string): GithubRepoRef {
  const cleaned = input
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/^git@github\.com:/i, "")
    .replace(/\.git$/i, "");

  const parts = cleaned.split("/").filter(Boolean);
  if (parts.length !== 2) {
    throw new Error(`Invalid GitHub repository "${input}". Expected "owner/repo" or GitHub URL.`);
  }
  const [owner, repo] = parts;
  return { owner, repo, slug: `${owner}/${repo}` };
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "nightwatch-agents",
  };
}

export function isGithubConfigured(
  config: Pick<NightWatchConfig, "githubRepo" | "githubToken">,
): boolean {
  return Boolean(config.githubRepo && config.githubToken);
}

/**
 * Validates GITHUB_TOKEN and confirms access to the configured repository.
 */
export async function validateGithubAccess(
  config: Pick<NightWatchConfig, "githubRepo" | "githubToken">,
): Promise<{ valid: boolean; detail: string }> {
  if (!config.githubRepo || !config.githubToken) {
    return { valid: false, detail: "GITHUB_REPO or GITHUB_TOKEN not set." };
  }
  try {
    const ref = parseGithubRepo(config.githubRepo);
    const res = await fetch(`https://api.github.com/repos/${ref.owner}/${ref.repo}`, {
      headers: githubHeaders(config.githubToken),
    });
    if (!res.ok) {
      return { valid: false, detail: `GitHub API ${res.status} ${res.statusText}` };
    }
    const data = (await res.json()) as { full_name?: string; default_branch?: string; permissions?: { push?: boolean } };
    const pushNote = data.permissions?.push === false ? " (warning: read-only token, push=false)" : "";
    return {
      valid: true,
      detail: `Connected to ${data.full_name ?? ref.slug} (default=${data.default_branch ?? "main"})${pushNote}`,
    };
  } catch (err: unknown) {
    return {
      valid: false,
      detail: redactSecrets(err instanceof Error ? err.message : String(err)),
    };
  }
}

/**
 * Fetches open GitHub issues (excluding PRs) and converts them into NightWatch tasks.
 */
export async function fetchOpenGithubIssues(
  config: Pick<NightWatchConfig, "githubRepo" | "githubToken" | "githubIssueLabel" | "maxRetriesPerTask">,
): Promise<Array<Omit<NightWatchTask, "status" | "attempts" | "filesChanged" | "createdAt" | "updatedAt">>> {
  if (!config.githubRepo || !config.githubToken) {
    return [];
  }

  const ref = parseGithubRepo(config.githubRepo);
  const url = new URL(`https://api.github.com/repos/${ref.owner}/${ref.repo}/issues`);
  url.searchParams.set("state", "open");
  url.searchParams.set("per_page", "30");
  if (config.githubIssueLabel) {
    url.searchParams.set("labels", config.githubIssueLabel);
  }

  const res = await fetch(url, { headers: githubHeaders(config.githubToken) });
  if (!res.ok) {
    throw new Error(`GitHub issues API failed (${res.status} ${res.statusText})`);
  }

  const rawIssues = (await res.json()) as Array<{
    number: number;
    title: string;
    body?: string | null;
    html_url: string;
    pull_request?: unknown;
    labels?: Array<{ name?: string } | string>;
  }>;

  return rawIssues
    .filter((issue) => !issue.pull_request)
    .map((issue) => {
      const labelNames = (issue.labels ?? []).map((lbl) =>
        typeof lbl === "string" ? lbl : lbl.name ?? "",
      );
      return {
        id: `gh-issue:${issue.number}`,
        source: "github_issue",
        severity: mapLabelsToSeverity(labelNames),
        title: `[Issue #${issue.number}] ${issue.title}`,
        description: [
          `GitHub Issue #${issue.number}: ${issue.title}`,
          issue.body ? `\nIssue Details:\n${issue.body.slice(0, 2000)}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
        issueNumber: issue.number,
        issueUrl: issue.html_url,
        branchName: `nightwatch/issue-${issue.number}`,
        maxAttempts: config.maxRetriesPerTask,
      };
    });
}

/**
 * Checks whether an open PR already exists for the given branch (prevents duplicates after crash recovery).
 */
export async function findOpenPullRequest(
  config: Pick<NightWatchConfig, "githubRepo" | "githubToken">,
  branchName: string,
): Promise<GithubPullRequest | undefined> {
  if (!config.githubRepo || !config.githubToken) {
    return undefined;
  }

  const ref = parseGithubRepo(config.githubRepo);
  const url = new URL(`https://api.github.com/repos/${ref.owner}/${ref.repo}/pulls`);
  url.searchParams.set("head", `${ref.owner}:${branchName}`);
  url.searchParams.set("state", "open");

  const res = await fetch(url, { headers: githubHeaders(config.githubToken) });
  if (!res.ok) {
    return undefined;
  }

  const prs = (await res.json()) as Array<{
    number: number;
    html_url: string;
    title: string;
    state: string;
  }>;
  const first = prs[0];
  return first
    ? { number: first.number, url: first.html_url, title: first.title, state: first.state }
    : undefined;
}

/**
 * Opens a Pull Request on GitHub without auto-merging (human reviews and merges).
 */
export async function createPullRequest(
  config: Pick<NightWatchConfig, "githubRepo" | "githubToken" | "githubBaseBranch">,
  input: {
    readonly title: string;
    readonly body: string;
    readonly headBranch: string;
    readonly baseBranch?: string;
    readonly needsHumanReview?: boolean;
  },
): Promise<GithubPullRequest> {
  if (!config.githubRepo || !config.githubToken) {
    throw new Error("GITHUB_REPO and GITHUB_TOKEN are required to create a Pull Request.");
  }

  const ref = parseGithubRepo(config.githubRepo);
  const existing = await findOpenPullRequest(config, input.headBranch);
  if (existing) {
    return existing;
  }

  const res = await fetch(`https://api.github.com/repos/${ref.owner}/${ref.repo}/pulls`, {
    method: "POST",
    headers: {
      ...githubHeaders(config.githubToken),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: input.title,
      body: input.body,
      head: input.headBranch,
      base: input.baseBranch ?? config.githubBaseBranch,
      maintainer_can_modify: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(redactSecrets(`GitHub PR creation failed (${res.status}): ${errText.slice(0, 300)}`));
  }

  const created = (await res.json()) as {
    number: number;
    html_url: string;
    title: string;
    state: string;
  };

  if (input.needsHumanReview) {
    try {
      await fetch(`https://api.github.com/repos/${ref.owner}/${ref.repo}/issues/${created.number}/labels`, {
        method: "POST",
        headers: {
          ...githubHeaders(config.githubToken),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ labels: ["needs-human-review"] }),
      });
    } catch {
      // Best-effort label; PR title and body already mark human review required.
    }
  }

  return {
    number: created.number,
    url: created.html_url,
    title: created.title,
    state: created.state,
  };
}

/**
 * Generates a clear PR title and description ready for human review and merge.
 */
export function buildPullRequestContent(
  task: NightWatchTask,
  verificationSummary: string,
  conflictResolved: boolean,
  needsHumanReview = false,
): { title: string; body: string } {
  const cleanTitle = task.title.replace(/^\[Issue #\d+\]\s*/i, "").trim();
  const baseTitle = task.issueNumber
    ? `fix: ${cleanTitle} (#${task.issueNumber})`
    : `fix(nightwatch): ${cleanTitle}`;
  const title = needsHumanReview ? `[Needs Human Review] ${baseTitle}` : baseTitle;

  const filesList =
    task.filesChanged.length > 0
      ? task.filesChanged.map((file) => `- \`${file}\``).join("\n")
      : "- See commit diff";

  const reviewBanner = needsHumanReview
    ? "> **Human Review Required (Do Not Auto-Merge):** NightWatch attempted this fix, but automated verification checks did not pass cleanly. Please review the changes and decide whether to adjust or merge manually."
    : "> **Ready for human review & merge:** NightWatch never auto-merges PRs.";

  const issueRef = task.issueNumber
    ? needsHumanReview
      ? `Related issue: #${task.issueNumber}`
      : `Closes #${task.issueNumber}`
    : "";

  const lines = [
    needsHumanReview ? reviewBanner : "",
    "## Summary",
    task.issueNumber
      ? needsHumanReview
        ? `Attempted overnight fix for #${task.issueNumber} (**${cleanTitle}**), opened by **NightWatch** for human review.`
        : `Automated overnight fix for #${task.issueNumber} (**${cleanTitle}**), built by **NightWatch** (Omega + Tirion) and verified before opening this PR.`
      : needsHumanReview
        ? `Attempted overnight fix for **${cleanTitle}** (\`${task.id}\`), opened by **NightWatch** for human review.`
        : `Automated overnight fix for **${cleanTitle}** (\`${task.id}\`), built by **NightWatch** (Omega + Tirion).`,
    "",
    issueRef,
    "",
    needsHumanReview ? "## Why Human Review Is Needed" : "",
    needsHumanReview ? task.lastError ?? verificationSummary : "",
    needsHumanReview ? "" : "",
    needsHumanReview ? "## What Was Attempted" : "## What Changed",
    task.fixSummary
      ? task.fixSummary.slice(0, 800)
      : needsHumanReview
        ? "NightWatch attempted changes on this branch; see diff and review notes above."
        : "Applied minimal fix and verified passing checks.",
    "",
    "### Files Touched",
    filesList,
    "",
    "## Verification & Checks",
    `- **Checks:** ${verificationSummary}`,
    `- **Merge Conflicts:** ${conflictResolved ? "Detected conflict with base branch and resolved cleanly before re-verifying tests." : "Merged cleanly with base branch (no conflicts)."}`,
    `- **Merge Policy:** Only a human maintainer can merge this Pull Request.`,
    "",
    "---",
    reviewBanner,
  ].filter((line, idx, arr) => Boolean(line) || (idx > 0 && Boolean(arr[idx - 1])));

  return {
    title: title.slice(0, 120),
    body: redactSecrets(lines.join("\n")),
  };
}

function mapLabelsToSeverity(labels: readonly string[]): NightWatchTask["severity"] {
  const joined = labels.join(" ").toLowerCase();
  if (joined.includes("blocker") || joined.includes("p0") || joined.includes("security")) {
    return "blocker";
  }
  if (joined.includes("critical") || joined.includes("p1") || joined.includes("bug")) {
    return "critical";
  }
  if (joined.includes("minor") || joined.includes("chore") || joined.includes("docs")) {
    return "minor";
  }
  return "major";
}
