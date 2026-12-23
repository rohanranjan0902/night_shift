import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import type { NightWatchTask } from "../types.js";

const execFileAsync = promisify(execFile);

export interface CommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
  readonly combined: string;
}

export async function runCommand(
  cmd: string,
  args: readonly string[],
  cwd: string,
  timeoutMs = 120_000,
  extraEnv?: Readonly<Record<string, string>>,
): Promise<CommandResult> {
  try {
    const { stdout, stderr } = await execFileAsync(cmd, [...args], {
      cwd,
      timeout: timeoutMs,
      maxBuffer: 4 * 1024 * 1024,
      env: { ...process.env, CI: "true", FORCE_COLOR: "0", ...extraEnv },
    });
    const combined = [stdout, stderr].filter(Boolean).join("\n").trim();
    return { exitCode: 0, stdout, stderr, combined };
  } catch (err: unknown) {
    const error = err as { code?: number; stdout?: string; stderr?: string; message?: string };
    const stdout = error.stdout ?? "";
    const stderr = error.stderr ?? error.message ?? "";
    const combined = [stdout, stderr].filter(Boolean).join("\n").trim();
    return {
      exitCode: typeof error.code === "number" ? error.code : 1,
      stdout,
      stderr,
      combined,
    };
  }
}

export async function runTargetTests(targetDir: string): Promise<CommandResult> {
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  return runCommand(npmCmd, ["test"], targetDir, 120_000);
}

/**
 * Runs a single test file inside targetDir using node --test, vitest, or npm test.
 */
export async function runTargetTestFile(targetDir: string, relTestPath: string): Promise<CommandResult> {
  const pkgPath = path.join(targetDir, "package.json");
  let testScript = "";
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8")) as { scripts?: { test?: string } };
      testScript = pkg.scripts?.test ?? "";
    } catch {
      testScript = "";
    }
  }

  if (testScript.includes("vitest")) {
    const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
    return runCommand(npxCmd, ["vitest", "run", relTestPath], targetDir, 120_000);
  }
  if (testScript.includes("node --test") || relTestPath.endsWith(".mjs") || relTestPath.endsWith(".ts")) {
    return runCommand(process.execPath, ["--test", relTestPath], targetDir, 120_000);
  }
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  return runCommand(npmCmd, ["test", "--", relTestPath], targetDir, 120_000);
}

export async function runTargetTypecheck(targetDir: string): Promise<CommandResult> {
  const absTargetDir = path.resolve(targetDir);
  const tsconfigPath = path.join(absTargetDir, "tsconfig.json");
  if (!fs.existsSync(tsconfigPath)) {
    return { exitCode: 0, stdout: "", stderr: "", combined: "" };
  }
  const localTsc = path.join(absTargetDir, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
  if (fs.existsSync(localTsc)) {
    return runCommand(localTsc, ["--noEmit"], absTargetDir, 90_000);
  }
  const hostTsc = path.resolve(process.cwd(), "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
  if (fs.existsSync(hostTsc)) {
    return runCommand(hostTsc, ["-p", tsconfigPath, "--noEmit"], absTargetDir, 90_000);
  }
  const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
  return runCommand(npxCmd, ["tsc", "--noEmit"], absTargetDir, 90_000);
}

/**
 * Finds the matching test file (if any) for a source file or task so unrelated failing tests don't block an isolated PR.
 */
export function findMatchingTestFile(
  targetDir: string,
  candidates: readonly (string | undefined)[],
): string | undefined {
  const testsDir = path.join(targetDir, "tests");
  if (!fs.existsSync(testsDir)) {
    return undefined;
  }
  const allTests = walkTestFiles(testsDir).map((full) => path.relative(targetDir, full));

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }
    const normalized = candidate.replace(/^\.\//, "");
    if (allTests.includes(normalized)) {
      return normalized;
    }
    const baseName = path.basename(normalized).replace(/\.(test|spec)?\.(ts|tsx|js|mjs|cjs)$/i, "").replace(/\.(ts|tsx|js|mjs|cjs)$/i, "");
    const matched = allTests.find((t) => path.basename(t).startsWith(`${baseName}.test.`));
    if (matched) {
      return matched;
    }
  }
  return undefined;
}

export async function getChangedFiles(targetDir: string, baseBranch?: string): Promise<string[]> {
  const gitCheck = await runCommand("git", ["rev-parse", "--is-inside-work-tree"], targetDir, 10_000);
  if (gitCheck.exitCode !== 0) {
    return [];
  }
  const changed = new Set<string>();
  const status = await runCommand("git", ["status", "--porcelain", "--", "."], targetDir, 10_000);
  if (status.exitCode === 0) {
    for (const line of status.stdout.split(/\r?\n/)) {
      if (line.length >= 4) {
        changed.add(line.slice(3).trim());
      }
    }
  }
  if (baseBranch) {
    const branchRes = await runCommand("git", ["branch", "--show-current"], targetDir, 10_000);
    const currentBranch = branchRes.stdout.trim();
    if (currentBranch && currentBranch !== baseBranch) {
      const diffRes = await runCommand("git", ["diff", "--name-only", `${baseBranch}..HEAD`], targetDir, 10_000);
      if (diffRes.exitCode === 0) {
        for (const line of diffRes.stdout.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
          changed.add(line);
        }
      }
    }
  }
  return [...changed];
}

export async function revertChanges(targetDir: string, files?: readonly string[]): Promise<boolean> {
  const gitCheck = await runCommand("git", ["rev-parse", "--is-inside-work-tree"], targetDir, 10_000);
  if (gitCheck.exitCode !== 0) {
    return false;
  }
  const args = files && files.length > 0 ? ["checkout", "--", ...files] : ["checkout", "--", "."];
  const res = await runCommand("git", args, targetDir, 15_000);
  return res.exitCode === 0;
}

type DiscoveredTask = Omit<NightWatchTask, "status" | "attempts" | "filesChanged" | "createdAt" | "updatedAt">;

/**
 * Scans a target workspace locally for failing tests, TypeScript errors, and static hygiene smells.
 */
export async function scanWorkspaceIssues(targetDir: string, maxAttempts: number): Promise<DiscoveredTask[]> {
  const discovered: DiscoveredTask[] = [];

  const testsDir = path.join(targetDir, "tests");
  const testFiles = fs.existsSync(testsDir) ? walkTestFiles(testsDir) : [];

  if (testFiles.length > 1) {
    for (const fullTestPath of testFiles) {
      const relTestPath = path.relative(targetDir, fullTestPath);
      const fileResult = await runTargetTestFile(targetDir, relTestPath);
      if (fileResult.exitCode !== 0) {
        discovered.push({
          id: `test-failure:${relTestPath}`,
          source: "test_failure",
          severity: "critical",
          title: `Fix failing test in ${relTestPath}`,
          description: `Test file ${relTestPath} failed with exit code ${fileResult.exitCode}.\n${truncateOutput(fileResult.combined, 1200)}`,
          filePath: relTestPath,
          maxAttempts,
        });
      }
    }
  } else {
    const testResult = await runTargetTests(targetDir);
    if (testResult.exitCode !== 0) {
      discovered.push({
        id: `test-failure:${hashShort(normalizeFailureText(testResult.combined).slice(0, 400))}`,
        source: "test_failure",
        severity: "critical",
        title: "Fix failing unit test suite",
        description: `Target test suite failed with exit code ${testResult.exitCode}.\n${truncateOutput(testResult.combined, 1200)}`,
        filePath: testFiles[0] ? path.relative(targetDir, testFiles[0]) : undefined,
        maxAttempts,
      });
    }
  }

  const tscResult = await runTargetTypecheck(targetDir);
  if (tscResult.exitCode !== 0) {
    discovered.push({
      id: `typecheck:${hashShort(normalizeFailureText(tscResult.combined).slice(0, 400))}`,
      source: "typecheck",
      severity: "critical",
      title: "Resolve TypeScript compiler errors",
      description: `TypeScript check failed:\n${truncateOutput(tscResult.combined, 1200)}`,
      maxAttempts,
    });
  }

  const hygieneIssues = scanStaticHygiene(targetDir, maxAttempts);
  discovered.push(...hygieneIssues);

  return discovered;
}

function scanStaticHygiene(targetDir: string, maxAttempts: number): DiscoveredTask[] {
  const tasks: DiscoveredTask[] = [];
  const srcDir = path.join(targetDir, "src");
  if (!fs.existsSync(srcDir)) {
    return tasks;
  }

  const files = walkTypeScriptFiles(srcDir);
  for (const fullPath of files) {
    const relPath = path.relative(targetDir, fullPath);
    const content = fs.readFileSync(fullPath, "utf8");
    const lines = content.split(/\r?\n/);

    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      if (/\b(?:TODO|FIXME)\b/.test(lineText)) {
        tasks.push({
          id: `hygiene:todo:${relPath}:${lineNum}`,
          source: "static_hygiene",
          severity: "minor",
          title: `Resolve TODO/FIXME in ${relPath}:${lineNum}`,
          description: `Found unfinished marker on line ${lineNum}: ${lineText.trim()}`,
          filePath: relPath,
          line: lineNum,
          ruleId: "local:todo-fixme",
          maxAttempts,
        });
      }
      if (/:\s*any\b/.test(lineText) || /\bas\s+any\b/.test(lineText)) {
        tasks.push({
          id: `hygiene:no-explicit-any:${relPath}:${lineNum}`,
          source: "static_hygiene",
          severity: "major",
          title: `Replace unsafe 'any' type in ${relPath}:${lineNum}`,
          description: `Found explicit 'any' usage on line ${lineNum}: ${lineText.trim()}`,
          filePath: relPath,
          line: lineNum,
          ruleId: "typescript:S4325",
          maxAttempts,
        });
      }
      if (/\bcatch\s*\([^)]*\)\s*\{\s*\}/.test(lineText)) {
        tasks.push({
          id: `hygiene:empty-catch:${relPath}:${lineNum}`,
          source: "static_hygiene",
          severity: "major",
          title: `Handle empty catch block in ${relPath}:${lineNum}`,
          description: `Empty catch block swallows errors silently on line ${lineNum}.`,
          filePath: relPath,
          line: lineNum,
          ruleId: "typescript:S2486",
          maxAttempts,
        });
      }
    });
  }

  return tasks;
}

function walkTestFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && entry.name !== "dist") {
        results.push(...walkTestFiles(full));
      }
    } else if (entry.isFile() && /\.test\.(ts|mts|js|mjs)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

function walkTypeScriptFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && entry.name !== "dist") {
        results.push(...walkTypeScriptFiles(full));
      }
    } else if (entry.isFile() && /\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

export function truncateOutput(text: string, maxChars: number): string {
  if (text.length <= maxChars) {
    return text;
  }
  return `${text.slice(0, maxChars)}\n...[truncated ${text.length - maxChars} chars]`;
}

function normalizeFailureText(input: string): string {
  return input
    .replace(/\(\s*\d+(?:\.\d+)?\s*m?s\s*\)/gi, "(<time>)")
    .replace(/duration_ms\s+\d+(?:\.\d+)?/gi, "duration_ms <time>")
    .replace(/\s+/g, " ")
    .trim();
}

function hashShort(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}
