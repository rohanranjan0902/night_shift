import fs from "node:fs";
import path from "node:path";
import { redactSecrets, type NightWatchConfig } from "../config.js";
import type { NightWatchTask } from "../types.js";
import { parseGithubRepo } from "./github-client.js";
import { invokeTirionCustomPrompt } from "./tirion-runner.js";
import { runCommand } from "./workspace-tools.js";

export interface BranchPreparationResult {
  readonly isGitRepo: boolean;
  readonly branchName: string;
  readonly hasOriginRemote: boolean;
  readonly error?: string;
}

export interface ConflictSyncResult {
  readonly ok: boolean;
  readonly hadConflicts: boolean;
  readonly conflictFiles: string[];
  readonly error?: string;
}

export interface CommitPushResult {
  readonly committed: boolean;
  readonly pushed: boolean;
  readonly commitSha?: string;
  readonly error?: string;
}

/**
 * Generates a deterministic, git-safe branch name for a task or GitHub issue.
 */
export function branchNameForTask(task: Pick<NightWatchTask, "id" | "issueNumber" | "branchName">): string {
  if (task.branchName) {
    return task.branchName;
  }
  if (task.issueNumber) {
    return `nightwatch/issue-${task.issueNumber}`;
  }
  const rawSlug = task.id
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-");
  const slug = trimEdgeHyphens(rawSlug).slice(0, 48);
  return `nightwatch/${slug || "task"}`;
}

function trimEdgeHyphens(value: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && value[start] === "-") {
    start += 1;
  }
  while (end > start && value[end - 1] === "-") {
    end -= 1;
  }
  return value.slice(start, end);
}

function buildGithubGitArgs(githubToken: string | undefined, args: readonly string[]): string[] {
  if (!githubToken) {
    return [...args];
  }
  const basic = Buffer.from(`x-access-token:${githubToken}`, "utf8").toString("base64");
  return ["-c", `http.https://github.com/.extraheader=AUTHORIZATION: basic ${basic}`, ...args];
}

async function runGit(
  cwd: string,
  args: readonly string[],
  githubToken?: string,
  timeoutMs = 60_000,
) {
  const fullArgs = buildGithubGitArgs(githubToken, args);
  const res = await runCommand("git", fullArgs, cwd, timeoutMs, { GIT_TERMINAL_PROMPT: "0" });
  return {
    ...res,
    combined: redactSecrets(res.combined),
    stderr: redactSecrets(res.stderr),
  };
}

/**
 * Clones the configured GitHub repository if targetDir is not yet a git checkout.
 */
export async function ensureTargetRepoReady(
  config: Pick<NightWatchConfig, "targetDir" | "githubRepo" | "githubToken" | "githubBaseBranch">,
): Promise<{ ready: boolean; cloned: boolean; detail: string }> {
  const gitFolder = path.join(config.targetDir, ".git");
  if (fs.existsSync(gitFolder)) {
    const remoteCheck = await runGit(config.targetDir, ["remote", "get-url", "origin"]);
    if (remoteCheck.exitCode === 0 && config.githubRepo) {
      await runGit(config.targetDir, ["merge", "--abort"]);
      await runGit(config.targetDir, ["reset", "--hard", "HEAD"]);
      await runGit(config.targetDir, ["clean", "-fd"]);
      const fetchRes = await runGit(config.targetDir, ["fetch", "origin", config.githubBaseBranch], config.githubToken);
      if (fetchRes.exitCode === 0) {
        await runGit(config.targetDir, ["checkout", config.githubBaseBranch]);
        await runGit(config.targetDir, ["reset", "--hard", `origin/${config.githubBaseBranch}`]);
      }
    }
    return { ready: true, cloned: false, detail: `Using existing git workspace at ${config.targetDir}` };
  }

  if (!config.githubRepo) {
    return {
      ready: fs.existsSync(config.targetDir),
      cloned: false,
      detail: `Using local directory ${config.targetDir} (no GITHUB_REPO configured).`,
    };
  }

  const ref = parseGithubRepo(config.githubRepo);
  fs.mkdirSync(path.dirname(config.targetDir), { recursive: true });
  const cloneUrl = `https://github.com/${ref.slug}.git`;

  const cloneRes = await runGit(
    path.dirname(config.targetDir),
    ["clone", "--branch", config.githubBaseBranch, cloneUrl, config.targetDir],
    config.githubToken,
    120_000,
  );

  if (cloneRes.exitCode !== 0) {
    return {
      ready: false,
      cloned: false,
      detail: `Failed to clone ${ref.slug}: ${cloneRes.combined}`,
    };
  }

  const pkgPath = path.join(config.targetDir, "package.json");
  const nodeModulesPath = path.join(config.targetDir, "node_modules");
  if (fs.existsSync(pkgPath) && !fs.existsSync(nodeModulesPath)) {
    const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
    await runCommand(npmCmd, ["install"], config.targetDir, 180_000);
  }

  return { ready: true, cloned: true, detail: `Cloned ${ref.slug} into ${config.targetDir}` };
}

/**
 * Checks out a clean dedicated branch for a task/issue from the latest base branch.
 */
export async function prepareIssueBranch(
  targetDir: string,
  baseBranch: string,
  branchName: string,
  githubToken?: string,
): Promise<BranchPreparationResult> {
  const gitCheck = await runGit(targetDir, ["rev-parse", "--is-inside-work-tree"]);
  if (gitCheck.exitCode !== 0) {
    return { isGitRepo: false, branchName, hasOriginRemote: false };
  }

  const remoteCheck = await runGit(targetDir, ["remote", "get-url", "origin"]);
  const hasOriginRemote = remoteCheck.exitCode === 0;

  if (hasOriginRemote) {
    await runGit(targetDir, ["fetch", "origin", baseBranch], githubToken);
  }

  // Clean working tree before switching to base branch
  await runGit(targetDir, ["merge", "--abort"]);
  await runGit(targetDir, ["reset", "--hard", "HEAD"]);
  await runGit(targetDir, ["clean", "-fd"]);

  const checkoutBase = await runGit(targetDir, ["checkout", baseBranch]);
  if (checkoutBase.exitCode !== 0) {
    return {
      isGitRepo: true,
      branchName,
      hasOriginRemote,
      error: `Could not check out base branch "${baseBranch}": ${checkoutBase.combined}`,
    };
  }

  if (hasOriginRemote) {
    const fetchRes = await runGit(targetDir, ["fetch", "origin", baseBranch], githubToken);
    if (fetchRes.exitCode === 0) {
      const syncRes = await runGit(targetDir, ["reset", "--hard", `origin/${baseBranch}`]);
      if (syncRes.exitCode !== 0) {
        return {
          isGitRepo: true,
          branchName,
          hasOriginRemote,
          error: `Could not sync "${baseBranch}" to origin/${baseBranch}: ${syncRes.combined}`,
        };
      }
    }
  }

  const createBranch = await runGit(targetDir, ["checkout", "-B", branchName]);
  if (createBranch.exitCode !== 0) {
    return {
      isGitRepo: true,
      branchName,
      hasOriginRemote,
      error: `Could not create branch "${branchName}": ${createBranch.combined}`,
    };
  }

  return { isGitRepo: true, branchName, hasOriginRemote };
}

/**
 * Merges latest baseBranch into the issue branch and uses Tirion to resolve any merge conflicts.
 */
export async function syncAndResolveConflicts(
  targetDir: string,
  baseBranch: string,
  branchName: string,
  config: Pick<
    NightWatchConfig,
    "tirionBin" | "tirionAccess" | "tirionTimeoutSec" | "dryRun" | "tirionProviderProfile" | "tirionBaseModel" | "githubToken"
  >,
  task: NightWatchTask,
): Promise<ConflictSyncResult> {
  const remoteCheck = await runGit(targetDir, ["remote", "get-url", "origin"]);
  const mergeTarget = remoteCheck.exitCode === 0 ? `origin/${baseBranch}` : baseBranch;

  if (remoteCheck.exitCode === 0) {
    await runGit(targetDir, ["fetch", "origin", baseBranch], config.githubToken);
  }

  const mergeRes = await runGit(targetDir, ["merge", "--no-edit", mergeTarget]);
  if (mergeRes.exitCode === 0) {
    return { ok: true, hadConflicts: false, conflictFiles: [] };
  }

  const conflictFiles = await listConflictedFiles(targetDir);
  if (conflictFiles.length === 0) {
    await runGit(targetDir, ["merge", "--abort"]);
    return {
      ok: false,
      hadConflicts: false,
      conflictFiles: [],
      error: `Merge with ${mergeTarget} failed: ${mergeRes.combined}`,
    };
  }

  const prompt = [
    `Git merge conflict occurred while merging ${mergeTarget} into branch ${branchName} for task: ${task.title}.`,
    `Conflicted files:\n${conflictFiles.map((f) => `- ${f}`).join("\n")}`,
    "Instructions: Open each conflicted file, resolve all <<<<<<< / ======= / >>>>>>> conflict markers cleanly preserving both the base branch changes and our fix, save the files, and make sure tests pass.",
  ].join("\n\n");

  const tirionRes = await invokeTirionCustomPrompt(config, targetDir, prompt);
  const remainingConflicts = await listConflictedFiles(targetDir);
  const hasMarkers = conflictFiles.some((file) => fileHasConflictMarkers(path.join(targetDir, file)));

  if (!tirionRes.ok || hasMarkers) {
    await runGit(targetDir, ["merge", "--abort"]);
    return {
      ok: false,
      hadConflicts: true,
      conflictFiles,
      error: tirionRes.error ?? `Conflict markers remained in: ${remainingConflicts.join(", ") || conflictFiles.join(", ")}`,
    };
  }

  await runGit(targetDir, ["add", "-A"]);
  const commitMerge = await runGit(targetDir, [
    "-c",
    "commit.gpgsign=false",
    "-c",
    "user.name=NightWatch",
    "-c",
    "user.email=nightwatch@users.noreply.github.com",
    "commit",
    "--no-edit",
  ]);

  if (commitMerge.exitCode !== 0 && !commitMerge.combined.includes("nothing to commit")) {
    await runGit(targetDir, ["merge", "--abort"]);
    return {
      ok: false,
      hadConflicts: true,
      conflictFiles,
      error: `Failed to commit resolved merge: ${commitMerge.combined}`,
    };
  }

  return { ok: true, hadConflicts: true, conflictFiles };
}

/**
 * Stages, commits, and pushes the verified branch to origin.
 */
export async function commitAndPushBranch(
  targetDir: string,
  branchName: string,
  commitMessage: string,
  githubToken?: string,
): Promise<CommitPushResult> {
  await runGit(targetDir, ["add", "-A"]);
  const status = await runGit(targetDir, ["status", "--porcelain"]);
  let committed = false;

  if (status.stdout.trim()) {
    const commitRes = await runGit(targetDir, [
      "-c",
      "commit.gpgsign=false",
      "-c",
      "user.name=NightWatch",
      "-c",
      "user.email=nightwatch@users.noreply.github.com",
      "commit",
      "-m",
      commitMessage,
    ]);
    if (commitRes.exitCode !== 0) {
      return { committed: false, pushed: false, error: `Git commit failed: ${commitRes.combined}` };
    }
    committed = true;
  }

  const shaRes = await runGit(targetDir, ["rev-parse", "--short", "HEAD"]);
  const commitSha = shaRes.exitCode === 0 ? shaRes.stdout.trim() : undefined;

  const remoteCheck = await runGit(targetDir, ["remote", "get-url", "origin"]);
  if (remoteCheck.exitCode !== 0) {
    return { committed, pushed: false, commitSha };
  }

  const pushArgs = branchName.startsWith("nightwatch/")
    ? ["push", "--force", "-u", "origin", `HEAD:${branchName}`]
    : ["push", "-u", "origin", `HEAD:${branchName}`];
  const pushRes = await runGit(targetDir, pushArgs, githubToken, 90_000);
  if (pushRes.exitCode !== 0) {
    return {
      committed,
      pushed: false,
      commitSha,
      error: `Git push failed: ${pushRes.combined}`,
    };
  }

  return { committed, pushed: true, commitSha };
}

/**
 * Ensures the task branch has at least one commit ahead of `baseBranch` so GitHub can open
 * a `[Needs Human Review]` PR even if no code edits remained on disk.
 */
export async function ensureReviewableBranchCommit(
  targetDir: string,
  baseBranch: string,
  task: Pick<NightWatchTask, "id" | "title" | "issueNumber">,
  reason: string,
): Promise<{ createdNote: boolean; notePath?: string }> {
  const status = await runGit(targetDir, ["status", "--porcelain"]);
  if (status.stdout.trim()) {
    return { createdNote: false };
  }

  const ahead = await runGit(targetDir, ["rev-list", "--count", `${baseBranch}..HEAD`]);
  const aheadCount = Number.parseInt(ahead.stdout.trim(), 10);
  if (Number.isFinite(aheadCount) && aheadCount > 0) {
    return { createdNote: false };
  }

  const safeId = trimEdgeHyphens(task.id.toLowerCase().replace(/[^a-z0-9._-]+/g, "-")) || "task";
  const relPath = path.join(".nightwatch", `human-review-${safeId}.md`);
  const fullPath = path.join(targetDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(
    fullPath,
    [
      `# Human Review Needed: ${task.title}`,
      "",
      `- **Task ID:** \`${task.id}\``,
      task.issueNumber ? `- **Issue:** #${task.issueNumber}` : "",
      `- **Reason:** ${redactSecrets(reason)}`,
      "",
      "NightWatch escalated this branch for human review and never auto-merges PRs.",
      "",
    ]
      .filter(Boolean)
      .join("\n"),
    "utf8",
  );
  return { createdNote: true, notePath: relPath };
}

export async function returnToBaseBranch(targetDir: string, baseBranch: string): Promise<void> {
  await runGit(targetDir, ["merge", "--abort"]);
  await runGit(targetDir, ["checkout", baseBranch]);
}

async function listConflictedFiles(targetDir: string): Promise<string[]> {
  const res = await runGit(targetDir, ["diff", "--name-only", "--diff-filter=U"]);
  if (res.exitCode !== 0) {
    return [];
  }
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function fileHasConflictMarkers(filePath: string): boolean {
  if (!fs.existsSync(filePath)) {
    return false;
  }
  const content = fs.readFileSync(filePath, "utf8");
  return /^(?:<<<<<<<|=======|>>>>>>>)/m.test(content);
}
