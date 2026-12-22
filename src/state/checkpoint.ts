import fs from "node:fs";
import path from "node:path";
import { readJsonFileSoft, writeJsonFileGuarded } from "@future-agi/omega-core";
import type { NightWatchTask, ShiftCheckpointState, TaskStatus } from "../types.js";

const IN_FLIGHT_STATUSES: ReadonlySet<TaskStatus> = new Set(["in_progress", "fixing", "verifying"]);

/**
 * Crash-safe checkpoint store built on @future-agi/omega-core's atomic JSON primitives.
 * Guarantees that abrupt termination (pull-the-plug test) never tears state and resumes
 * from the last saved step without duplicating completed tasks.
 */
export class CheckpointManager {
  readonly checkpointPath: string;
  private state: ShiftCheckpointState;

  private constructor(checkpointPath: string, initialState: ShiftCheckpointState) {
    this.checkpointPath = checkpointPath;
    this.state = initialState;
  }

  /**
   * Loads an existing unfinished run from disk (recovering any interrupted in-flight task)
   * or creates a fresh run checkpoint.
   */
  static loadOrCreate(options: {
    stateDir: string;
    targetDir: string;
    runId?: string;
    forceFresh?: boolean;
  }): { manager: CheckpointManager; recovered: boolean } {
    fs.mkdirSync(options.stateDir, { recursive: true });
    const checkpointPath = path.join(options.stateDir, "checkpoint.json");

    if (!options.forceFresh) {
      const existing = readJsonFileSoft(checkpointPath);
      if (existing.value && isCheckpointState(existing.value)) {
        const loaded = existing.value;
        if (loaded.status === "running" && (!options.runId || options.runId === loaded.runId)) {
          const manager = new CheckpointManager(checkpointPath, loaded);
          manager.recoverFromInterrupt();
          return { manager, recovered: true };
        }
      }
    }

    const now = new Date().toISOString();
    const runId = options.runId ?? `shift-${now.replaceAll(":", "-").slice(0, 19)}`;
    const fresh: ShiftCheckpointState = {
      schemaVersion: 1,
      runId,
      targetDir: options.targetDir,
      status: "running",
      startedAt: now,
      updatedAt: now,
      cyclesCompleted: 0,
      recoveryCount: 0,
      tasks: [],
      notes: [],
    };
    const manager = new CheckpointManager(checkpointPath, fresh);
    manager.save();
    return { manager, recovered: false };
  }

  /**
   * Reads the latest checkpoint without mutating it (used by `nightwatch status` and `report`).
   */
  static readExisting(stateDir: string): ShiftCheckpointState | undefined {
    const checkpointPath = path.join(stateDir, "checkpoint.json");
    const existing = readJsonFileSoft(checkpointPath);
    if (existing.value && isCheckpointState(existing.value)) {
      return existing.value;
    }
    return undefined;
  }

  getState(): Readonly<ShiftCheckpointState> {
    return this.state;
  }

  /**
   * Recovers from an unexpected crash or SIGKILL by moving any interrupted in-flight tasks
   * back to `pending` while leaving `completed`, `failed`, and `needs_human` tasks untouched.
   */
  recoverFromInterrupt(): void {
    const now = new Date().toISOString();
    let recoveredTaskCount = 0;

    for (const task of this.state.tasks) {
      if (IN_FLIGHT_STATUSES.has(task.status)) {
        task.status = "pending";
        task.updatedAt = now;
        task.lastError = task.lastError ?? "Recovered after unexpected process interruption.";
        recoveredTaskCount += 1;
      }
    }

    this.state.recoveryCount += 1;
    this.state.lastRecoveredAt = now;
    this.state.currentTaskId = undefined;
    this.state.updatedAt = now;
    this.state.notes.push(
      `[${now}] Resumed shift #${this.state.recoveryCount} after interruption (re-queued ${recoveredTaskCount} in-flight task(s), preserved ${this.countByStatus("completed")} completed task(s)).`,
    );
    this.save();
  }

  /**
   * Merges newly discovered tasks without overwriting already-tracked or completed tasks.
   */
  upsertDiscoveredTasks(discovered: readonly Omit<NightWatchTask, "status" | "attempts" | "filesChanged" | "createdAt" | "updatedAt">[]): NightWatchTask[] {
    const now = new Date().toISOString();
    const existingById = new Map(this.state.tasks.map((task) => [task.id, task]));
    const added: NightWatchTask[] = [];

    for (const item of discovered) {
      if (existingById.has(item.id)) {
        continue;
      }
      const created: NightWatchTask = {
        ...item,
        status: "pending",
        attempts: 0,
        filesChanged: [],
        createdAt: now,
        updatedAt: now,
      };
      this.state.tasks.push(created);
      existingById.set(created.id, created);
      added.push(created);
    }

    if (added.length > 0) {
      this.state.updatedAt = now;
      this.save();
    }
    return added;
  }

  getNextPendingTask(): NightWatchTask | undefined {
    const severityOrder = { blocker: 0, critical: 1, major: 2, minor: 3 };
    const candidates = this.state.tasks.filter(
      (task) => task.status === "pending" && task.attempts < task.maxAttempts,
    );
    candidates.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
    return candidates[0];
  }

  transitionTask(
    taskId: string,
    patch: Partial<
      Pick<
        NightWatchTask,
        | "status"
        | "attempts"
        | "lastError"
        | "fixSummary"
        | "filesChanged"
        | "branchName"
        | "prNumber"
        | "prUrl"
        | "conflictResolved"
        | "sonarGatePassed"
        | "testsPassed"
        | "completedAt"
      >
    >,
  ): NightWatchTask {
    const task = this.state.tasks.find((item) => item.id === taskId);
    if (!task) {
      throw new Error(`Cannot transition unknown task: ${taskId}`);
    }
    const now = new Date().toISOString();
    Object.assign(task, patch, { updatedAt: now });
    this.state.currentTaskId = IN_FLIGHT_STATUSES.has(task.status) ? task.id : undefined;
    this.state.updatedAt = now;
    this.save();
    return task;
  }

  recordCycleCompleted(): void {
    this.state.cyclesCompleted += 1;
    this.state.updatedAt = new Date().toISOString();
    this.save();
  }

  addNote(note: string): void {
    const now = new Date().toISOString();
    this.state.notes.push(`[${now}] ${note}`);
    this.state.updatedAt = now;
    this.save();
  }

  finalizeRun(status: "completed" | "stopped" | "failed"): void {
    const now = new Date().toISOString();
    this.state.status = status;
    this.state.endedAt = now;
    this.state.updatedAt = now;
    this.state.currentTaskId = undefined;
    this.save();
  }

  countByStatus(status: TaskStatus): number {
    return this.state.tasks.filter((task) => task.status === status).length;
  }

  private save(): void {
    writeJsonFileGuarded(this.checkpointPath, this.state, 2);
  }
}

function isCheckpointState(value: unknown): value is ShiftCheckpointState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    obj.schemaVersion === 1 &&
    typeof obj.runId === "string" &&
    typeof obj.targetDir === "string" &&
    Array.isArray(obj.tasks)
  );
}
