import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../src/config.js";
import {
  branchNameForTask,
  commitAndPushBranch,
  prepareIssueBranch,
  syncAndResolveConflicts,
} from "../src/tools/git-branch-workflow.js";
import {
  buildPullRequestContent,
  createPullRequest,
  fetchOpenGithubIssues,
  parseGithubRepo,
} from "../src/tools/github-client.js";
import type { NightWatchTask } from "../src/types.js";

const execFileAsync = promisify(execFile);
const tempDirs: string[] = [];

function createTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

async function git(cwd: string, args: readonly string[]): Promise<string> {
  const { stdout } = await execFileAsync("git", [...args], { cwd });
  return stdout.trim();
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("GitHub client & PR generation", () => {
  it("parses GitHub repo slugs and URLs accurately", () => {
    expect(parseGithubRepo("octocat/hello-world")).toEqual({
      owner: "octocat",
      repo: "hello-world",
      slug: "octocat/hello-world",
    });
    expect(parseGithubRepo("https://github.com/octocat/hello-world.git")).toEqual({
      owner: "octocat",
      repo: "hello-world",
      slug: "octocat/hello-world",
    });
    expect(() => parseGithubRepo("invalid-slug")).toThrow();
  });

  it("fetches open GitHub issues (skipping PRs) and maps branch names", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify([
          {
            number: 12,
            title: "Discount calculation adds instead of subtracting",
            body: "Fix applyDiscountPercent",
            html_url: "https://github.com/acme/shop/issues/12",
            labels: [{ name: "bug" }],
          },
          {
            number: 13,
            title: "Existing PR should be ignored",
            html_url: "https://github.com/acme/shop/pull/13",
            pull_request: { url: "https://api.github.com/repos/acme/shop/pulls/13" },
          },
        ]),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const tasks = await fetchOpenGithubIssues({
      githubRepo: "acme/shop",
      githubToken: "ghp_testtoken123",
      githubIssueLabel: undefined,
      maxRetriesPerTask: 2,
    });

    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.id).toBe("gh-issue:12");
    expect(tasks[0]?.issueNumber).toBe(12);
    expect(tasks[0]?.branchName).toBe("nightwatch/issue-12");
    expect(tasks[0]?.severity).toBe("critical");
  });

  it("builds PR title/body and avoids duplicate PRs when one already exists", async () => {
    const task: NightWatchTask = {
      id: "gh-issue:42",
      source: "github_issue",
      severity: "critical",
      title: "[Issue #42] Fix cart total rounding",
      description: "Fix rounding",
      issueNumber: 42,
      branchName: "nightwatch/issue-42",
      status: "verifying",
      attempts: 1,
      maxAttempts: 2,
      fixSummary: "Used Math.round on cents",
      filesChanged: ["src/cart.ts"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const prContent = buildPullRequestContent(task, "tests=PASS, typecheck=PASS", true);
    expect(prContent.title).toBe("fix: Fix cart total rounding (#42)");
    expect(prContent.body).toContain("Closes #42");
    expect(prContent.body).toContain("Detected conflict with base branch and resolved cleanly");
    expect(prContent.body).toContain("never auto-merges");

    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify([
          {
            number: 99,
            html_url: "https://github.com/acme/shop/pull/99",
            title: prContent.title,
            state: "open",
          },
        ]),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const pr = await createPullRequest(
      { githubRepo: "acme/shop", githubToken: "ghp_test", githubBaseBranch: "main" },
      { title: prContent.title, body: prContent.body, headBranch: "nightwatch/issue-42" },
    );
    expect(pr.number).toBe(99);
    expect(fetchMock).toHaveBeenCalledTimes(1); // Only GET /pulls, did not POST duplicate
  });

  it("marks Needs Human Review PRs clearly while keeping merge manual", async () => {
    const failedTask: NightWatchTask = {
      id: "gh-issue:55",
      source: "github_issue",
      severity: "critical",
      title: "[Issue #55] Fix edge-case checkout crash",
      description: "Fix crash",
      issueNumber: 55,
      branchName: "nightwatch/issue-55",
      status: "needs_human",
      attempts: 2,
      maxAttempts: 2,
      lastError: "Unit test edge case failed after 2 attempts",
      fixSummary: "Added null guard in checkout helper",
      filesChanged: ["src/checkout.ts"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const reviewPr = buildPullRequestContent(failedTask, "tests=FAIL (NEEDS HUMAN REVIEW)", false, true);
    expect(reviewPr.title).toBe("[Needs Human Review] fix: Fix edge-case checkout crash (#55)");
    expect(reviewPr.body).toContain("Human Review Required");
    expect(reviewPr.body).toContain("Related issue: #55");
    expect(reviewPr.body).toContain("Unit test edge case failed after 2 attempts");
    expect(reviewPr.body).toContain("Only a human maintainer can merge");

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            number: 101,
            html_url: "https://github.com/acme/shop/pull/101",
            title: reviewPr.title,
            state: "open",
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const created = await createPullRequest(
      { githubRepo: "acme/shop", githubToken: "ghp_test", githubBaseBranch: "main" },
      {
        title: reviewPr.title,
        body: reviewPr.body,
        headBranch: "nightwatch/issue-55",
        needsHumanReview: true,
      },
    );
    expect(created.number).toBe(101);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("Git branch & conflict workflow", () => {
  it("creates per-issue branches, commits/pushes to bare remote, and detects merge conflicts", async () => {
    const bareDir = createTempDir("nw-bare-");
    const repoDir = createTempDir("nw-work-");

    await git(bareDir, ["init", "--bare", "--initial-branch=main"]);
    await git(repoDir, ["clone", bareDir, "."]);
    await git(repoDir, ["config", "commit.gpgsign", "false"]);
    await git(repoDir, ["config", "user.name", "Tester"]);
    await git(repoDir, ["config", "user.email", "tester@example.com"]);

    fs.writeFileSync(path.join(repoDir, "app.ts"), "export const price = 100;\n", "utf8");
    await git(repoDir, ["add", "."]);
    await git(repoDir, ["commit", "-m", "initial"]);
    await git(repoDir, ["push", "-u", "origin", "main"]);

    const task: NightWatchTask = {
      id: "gh-issue:7",
      source: "github_issue",
      severity: "major",
      title: "[Issue #7] Update price",
      description: "Update price",
      issueNumber: 7,
      branchName: "nightwatch/issue-7",
      status: "in_progress",
      attempts: 0,
      maxAttempts: 2,
      filesChanged: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const branch = branchNameForTask(task);
    expect(branch).toBe("nightwatch/issue-7");

    const prep = await prepareIssueBranch(repoDir, "main", branch);
    expect(prep.isGitRepo).toBe(true);
    expect(await git(repoDir, ["branch", "--show-current"])).toBe("nightwatch/issue-7");

    // Edit and push on issue branch
    fs.writeFileSync(path.join(repoDir, "app.ts"), "export const price = 120;\n", "utf8");
    const pushRes = await commitAndPushBranch(repoDir, branch, "fix: update price");
    expect(pushRes.committed).toBe(true);
    expect(pushRes.pushed).toBe(true);

    // Simulate a conflicting commit pushed to main by someone else
    const secondClone = createTempDir("nw-second-");
    await git(secondClone, ["clone", bareDir, "."]);
    await git(secondClone, ["config", "commit.gpgsign", "false"]);
    await git(secondClone, ["config", "user.name", "Teammate"]);
    await git(secondClone, ["config", "user.email", "teammate@example.com"]);
    fs.writeFileSync(path.join(secondClone, "app.ts"), "export const price = 150;\n", "utf8");
    await git(secondClone, ["add", "."]);
    await git(secondClone, ["commit", "-m", "teammate change"]);
    await git(secondClone, ["push", "origin", "main"]);

    // In dry-run mode, Tirion leaves conflict markers untouched so syncAndResolveConflicts aborts cleanly
    const cfg = loadConfig({ dryRun: true });
    const syncRes = await syncAndResolveConflicts(repoDir, "main", branch, cfg, task);
    expect(syncRes.hadConflicts).toBe(true);
    expect(syncRes.conflictFiles).toContain("app.ts");
    expect(syncRes.ok).toBe(false);
  }, 20_000);
});
