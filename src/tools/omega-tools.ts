import fs from "node:fs";
import path from "node:path";
import { tool, type JsonObject } from "@future-agi/omega-core";
import type { NightWatchConfig } from "../config.js";
import type { CheckpointManager } from "../state/checkpoint.js";
import {
  branchNameForTask,
  commitAndPushBranch,
  ensureReviewableBranchCommit,
  ensureTargetRepoReady,
  prepareIssueBranch,
  returnToBaseBranch,
  syncAndResolveConflicts,
} from "./git-branch-workflow.js";
import {
  buildPullRequestContent,
  createPullRequest,
  fetchOpenGithubIssues,
  isGithubConfigured,
} from "./github-client.js";
import {
  fetchOpenSonarIssues,
  fetchSonarQualityGate,
  isSonarApplicableToTarget,
  isSonarConfigured,
  runSonarScanner,
  sonarIssuesToTasks,
} from "./sonarqube-client.js";
import { invokeTirionHeadless } from "./tirion-runner.js";
import {
  findMatchingTestFile,
  getChangedFiles,
  revertChanges,
  runTargetTestFile,
  runTargetTests,
  runTargetTypecheck,
  scanWorkspaceIssues,
  truncateOutput,
} from "./workspace-tools.js";

function hasStandaloneGitRepo(targetDir: string): boolean {
  return fs.existsSync(path.join(targetDir, ".git"));
}

async function openHumanReviewPrOnBranch(
  config: Pick<NightWatchConfig, "targetDir" | "githubBaseBranch" | "githubToken" | "githubRepo">,
  task: ReturnType<CheckpointManager["getState"]>["tasks"][number],
  branchName: string,
  verificationSummary: string,
  conflictResolved: boolean,
  reason: string,
): Promise<{ prUrl?: string; prNumber?: number; error?: string }> {
  await ensureReviewableBranchCommit(config.targetDir, config.githubBaseBranch, task, reason);
  const pushRes = await commitAndPushBranch(
    config.targetDir,
    branchName,
    `wip(needs-human): ${task.title}`,
    config.githubToken,
  );
  let prUrl: string | undefined;
  let prNumber: number | undefined;
  let prError: string | undefined = pushRes.error;
  if (pushRes.pushed) {
    try {
      const prBody = buildPullRequestContent(task, verificationSummary, conflictResolved, true);
      const pr = await createPullRequest(config, {
        title: prBody.title,
        body: prBody.body,
        headBranch: branchName,
        baseBranch: config.githubBaseBranch,
        needsHumanReview: true,
      });
      prUrl = pr.url;
      prNumber = pr.number;
    } catch (err: unknown) {
      prError = err instanceof Error ? err.message : String(err);
    }
  }
  await returnToBaseBranch(config.targetDir, config.githubBaseBranch);
  return { prUrl, prNumber, error: prError };
}

/**
 * Builds the Omega tool suite shared across the NightWatch multi-agent team.
 */
export function createNightWatchTools(config: NightWatchConfig, checkpoint: CheckpointManager) {
  const scanTargetRepo = tool<{ targetDir: string }, JsonObject>({
    name: "scan_target_repo",
    description:
      "Scan the target repository for open GitHub issues, SonarQube issues, failing tests, TypeScript errors, and static hygiene smells.",
    inputSchema: {
      targetDir: "string",
    },
    execute: async ({ targetDir }): Promise<JsonObject> => {
      const resolvedTarget = String(targetDir);
      if (isGithubConfigured(config)) {
        const ready = await ensureTargetRepoReady(config);
        if (!ready.ready) {
          return {
            discoveredTotal: 0,
            newlyQueued: 0,
            pendingTotal: checkpoint.countByStatus("pending"),
            error: ready.detail,
          };
        }
      }

      let githubTasks: Awaited<ReturnType<typeof fetchOpenGithubIssues>> = [];
      let githubNote = "GitHub repo not configured.";
      if (isGithubConfigured(config)) {
        try {
          githubTasks = await fetchOpenGithubIssues(config);
          githubNote = `Fetched ${githubTasks.length} open GitHub issue(s).`;
        } catch (err: unknown) {
          githubNote = `GitHub issues fetch failed: ${err instanceof Error ? err.message : String(err)}`;
        }
      }

      const localTasks = await scanWorkspaceIssues(resolvedTarget, config.maxRetriesPerTask);
      let sonarTasks: ReturnType<typeof sonarIssuesToTasks> = [];
      let sonarNote = "SonarQube Cloud unconfigured; ran local scanner only.";

      if (isSonarApplicableToTarget(config)) {
        try {
          const issues = await fetchOpenSonarIssues(config);
          sonarTasks = sonarIssuesToTasks(issues, config.maxRetriesPerTask);
          sonarNote = `Fetched ${issues.length} open SonarQube issue(s).`;
        } catch (err: unknown) {
          sonarNote = `SonarQube fetch failed: ${err instanceof Error ? err.message : String(err)}`;
        }
      } else if (isSonarConfigured(config)) {
        sonarNote = `Skipped SonarQube project "${config.sonarProjectKey}" (tracks a different repo than ${config.githubRepo}).`;
      }

      const combined = [...githubTasks, ...sonarTasks, ...localTasks];
      const newlyAdded = checkpoint.upsertDiscoveredTasks(combined);
      return {
        discoveredTotal: combined.length,
        newlyQueued: newlyAdded.length,
        pendingTotal: checkpoint.countByStatus("pending"),
        githubNote,
        sonarNote,
      };
    },
  });

  const runTirionFix = tool<{ taskId: string }, JsonObject>({
    name: "run_tirion_fix",
    description:
      "Prepare a dedicated git branch for the task and run Sonar's Tirion coding agent headlessly to fix it.",
    inputSchema: {
      taskId: "string",
    },
    execute: async ({ taskId }): Promise<JsonObject> => {
      const id = String(taskId);
      const task = checkpoint.getState().tasks.find((t) => t.id === id);
      if (!task) {
        return { ok: false, error: `Unknown taskId: ${id}` };
      }

      const branchName = branchNameForTask(task);
      const usesGitBranch = hasStandaloneGitRepo(config.targetDir);

      if (usesGitBranch) {
        const prep = await prepareIssueBranch(
          config.targetDir,
          config.githubBaseBranch,
          branchName,
          config.githubToken,
        );
        if (prep.error) {
          checkpoint.transitionTask(id, {
            lastError: prep.error,
            branchName,
          });
          return { ok: false, error: prep.error };
        }
      }

      checkpoint.transitionTask(id, {
        status: "fixing",
        attempts: task.attempts + 1,
        branchName: usesGitBranch ? branchName : task.branchName,
      });

      const res = await invokeTirionHeadless(config, config.targetDir, task);
      const changedFiles = await getChangedFiles(config.targetDir, config.githubBaseBranch);

      if (!res.ok) {
        checkpoint.transitionTask(id, {
          lastError: res.error ?? "Tirion failed",
          filesChanged: changedFiles,
        });
        return { ok: false, error: res.error ?? "Tirion execution failed", output: res.output };
      }

      checkpoint.transitionTask(id, {
        status: "verifying",
        fixSummary: res.output,
        filesChanged: changedFiles,
      });

      return {
        ok: true,
        branchName: usesGitBranch ? branchName : "",
        filesChanged: changedFiles,
        output: res.output,
      };
    },
  });

  const verifyChangesAndSonarGate = tool<{ taskId: string }, JsonObject>({
    name: "verify_changes_and_sonar_gate",
    description:
      "Run target tests, TypeScript check, SonarQube Quality Gate, resolve any merge conflicts, commit/push the branch, and open a PR for human merge.",
    inputSchema: {
      taskId: "string",
    },
    execute: async ({ taskId }): Promise<JsonObject> => {
      const id = String(taskId);
      const task = checkpoint.getState().tasks.find((t) => t.id === id);
      const liveChangedFiles = await getChangedFiles(config.targetDir, config.githubBaseBranch);
      const taskMentionedPaths = task
        ? `${task.title}\n${task.description}`
            .split(/[\s'"`(),:;]+/)
            .filter((token) => /\.(?:ts|tsx|js|mjs|cjs)$/.test(token))
        : [];
      const matchedTest = task
        ? findMatchingTestFile(config.targetDir, [
            task.filePath,
            ...task.filesChanged,
            ...liveChangedFiles,
            ...taskMentionedPaths,
          ])
        : undefined;
      let tests = matchedTest
        ? await runTargetTestFile(config.targetDir, matchedTest)
        : await runTargetTests(config.targetDir);
      let tsc = await runTargetTypecheck(config.targetDir);

      let gate = await fetchSonarQualityGate(config);
      if (
        isSonarConfigured(config) &&
        process.env.NIGHTWATCH_SONAR_SCAN_TARGET === "true" &&
        tests.exitCode === 0 &&
        tsc.exitCode === 0
      ) {
        await runSonarScanner(config, config.targetDir);
        gate = await fetchSonarQualityGate(config);
      }

      const sonarPassed = !gate.configured || gate.status === "OK" || gate.status === "NONE";
      let allPassed = tests.exitCode === 0 && tsc.exitCode === 0 && sonarPassed;

      let summary = [
        `tests=${tests.exitCode === 0 ? "PASS" : "FAIL"}`,
        `typecheck=${tsc.exitCode === 0 ? "PASS" : "FAIL"}`,
        `sonarGate=${gate.status}`,
      ].join(", ");

      const usesGitBranch = hasStandaloneGitRepo(config.targetDir);
      const branchName = task ? branchNameForTask(task) : "";
      let conflictResolved = false;
      let prUrl: string | undefined;
      let prNumber: number | undefined;
      let gitError: string | undefined;

      if (allPassed && task && usesGitBranch) {
        // Stage and commit initial verified fix on branch before checking/merging baseBranch
        const preCommit = await commitAndPushBranch(
          config.targetDir,
          branchName,
          `fix: ${task.title}`,
          undefined, // defer push until after merge-conflict sync
        );
        if (preCommit.error) {
          allPassed = false;
          gitError = preCommit.error;
        } else if (!config.dryRun) {
          const syncRes = await syncAndResolveConflicts(
            config.targetDir,
            config.githubBaseBranch,
            branchName,
            config,
            task,
          );
          if (!syncRes.ok) {
            allPassed = false;
            gitError = syncRes.error ?? "Merge conflict resolution failed.";
          } else if (syncRes.hadConflicts) {
            conflictResolved = true;
            tests = matchedTest
              ? await runTargetTestFile(config.targetDir, matchedTest)
              : await runTargetTests(config.targetDir);
            tsc = await runTargetTypecheck(config.targetDir);
            if (tests.exitCode !== 0 || tsc.exitCode !== 0) {
              allPassed = false;
              gitError = "Post-conflict-resolution tests or typecheck failed.";
            }
            summary = [
              `tests=${tests.exitCode === 0 ? "PASS" : "FAIL"}`,
              `typecheck=${tsc.exitCode === 0 ? "PASS" : "FAIL"}`,
              `sonarGate=${gate.status}`,
              "conflicts=RESOLVED",
            ].join(", ");
          }
        }

        if (allPassed && !config.dryRun) {
          const pushRes = await commitAndPushBranch(
            config.targetDir,
            branchName,
            `fix: ${task.title}`,
            config.githubToken,
          );
          if (pushRes.error) {
            allPassed = false;
            gitError = pushRes.error;
          } else if (config.githubAutoPr && pushRes.pushed) {
            try {
              const prBody = buildPullRequestContent(task, summary, conflictResolved);
              const pr = await createPullRequest(config, {
                title: prBody.title,
                body: prBody.body,
                headBranch: branchName,
                baseBranch: config.githubBaseBranch,
              });
              prUrl = pr.url;
              prNumber = pr.number;
            } catch (err: unknown) {
              allPassed = false;
              gitError = err instanceof Error ? err.message : String(err);
            }
          }
        }

        await returnToBaseBranch(config.targetDir, config.githubBaseBranch);
      }

      if (allPassed) {
        checkpoint.transitionTask(id, {
          status: "completed",
          testsPassed: true,
          sonarGatePassed: sonarPassed,
          conflictResolved,
          branchName: usesGitBranch ? branchName : task?.branchName,
          prNumber,
          prUrl,
          lastError: undefined,
          completedAt: new Date().toISOString(),
        });
      } else {
        let failureText = truncateOutput(
          [
            tests.exitCode !== 0 ? `Tests failed:\n${tests.combined}` : "",
            tsc.exitCode !== 0 ? `Typecheck failed:\n${tsc.combined}` : "",
            !sonarPassed ? `SonarQube gate failed: ${gate.details}` : "",
            gitError ? `Git/PR error: ${gitError}` : "",
          ]
            .filter(Boolean)
            .join("\n\n"),
          1200,
        );

        const exhausted = task ? task.attempts >= task.maxAttempts : true;
        if (exhausted && task && usesGitBranch && !config.dryRun && config.githubAutoPr) {
          const updatedTask = checkpoint.transitionTask(id, {
            lastError: failureText,
            testsPassed: tests.exitCode === 0,
            sonarGatePassed: sonarPassed,
          });
          const pr = await openHumanReviewPrOnBranch(
            config,
            updatedTask,
            branchName,
            `${summary} (NEEDS HUMAN REVIEW)`,
            conflictResolved,
            failureText,
          );
          prUrl = pr.prUrl;
          prNumber = pr.prNumber;
          if (pr.error) {
            failureText = truncateOutput(`${failureText}\n\nGitHub PR error: ${pr.error}`, 1400);
          }
        }

        checkpoint.transitionTask(id, {
          status: exhausted ? "needs_human" : "pending",
          testsPassed: tests.exitCode === 0,
          sonarGatePassed: sonarPassed,
          branchName: exhausted && usesGitBranch ? branchName : task?.branchName,
          prNumber,
          prUrl,
          lastError: failureText,
        });
      }

      return {
        passed: allPassed,
        summary,
        sonarGate: gate.status,
        prUrl: prUrl ?? "",
      };
    },
  });

  const publishHumanReviewPr = tool<{ taskId: string; reason?: string }, JsonObject>({
    name: "publish_human_review_pr",
    description: "Push attempted edits (or review context) to the issue branch and open a Needs Human Review PR.",
    inputSchema: {
      taskId: "string",
    },
    execute: async ({ taskId, reason }): Promise<JsonObject> => {
      const id = String(taskId);
      const task = checkpoint.getState().tasks.find((t) => t.id === id);
      if (!task || !hasStandaloneGitRepo(config.targetDir) || config.dryRun || !config.githubAutoPr) {
        return { created: false };
      }

      const branchName = branchNameForTask(task);
      const detail = reason ?? task.lastError ?? "Automated fix attempt failed and needs human review.";
      const pr = await openHumanReviewPrOnBranch(
        config,
        task,
        branchName,
        "Attempted fix requires human review",
        Boolean(task.conflictResolved),
        detail,
      );
      checkpoint.transitionTask(id, {
        status: "needs_human",
        branchName,
        prNumber: pr.prNumber,
        prUrl: pr.prUrl,
        lastError: detail,
      });
      return { created: Boolean(pr.prUrl), prUrl: pr.prUrl ?? "", prNumber: pr.prNumber ?? 0 };
    },
  });

  const revertUnverifiedChanges = tool<{ targetDir: string }, JsonObject>({
    name: "revert_unverified_changes",
    description: "Revert uncommitted working tree edits when a fix fails verification.",
    inputSchema: {
      targetDir: "string",
    },
    execute: async ({ targetDir }): Promise<JsonObject> => {
      const target = String(targetDir);
      const reverted = await revertChanges(target);
      if (hasStandaloneGitRepo(target)) {
        await returnToBaseBranch(target, config.githubBaseBranch);
      }
      return { reverted };
    },
  });

  return {
    scanTargetRepo,
    runTirionFix,
    verifyChangesAndSonarGate,
    publishHumanReviewPr,
    revertUnverifiedChanges,
    all: [scanTargetRepo, runTirionFix, verifyChangesAndSonarGate, publishHumanReviewPr, revertUnverifiedChanges],
  };
}
