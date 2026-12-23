<div align="center">

# 🌙 NightWatch

### Autonomous Overnight Developer & SonarQube Maintenance Crew

Built for the **WeMakeDevs Night Shift Hackathon** (sponsored by **Sonar** and **Future AGI**)

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=rohanranjan0902_night_shift&metric=alert_status)](https://sonarcloud.io/project/overview?id=rohanranjan0902_night_shift)
[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.18-brightgreen.svg)](https://nodejs.org/)
[![Orchestrator](https://img.shields.io/badge/Omega-Future%20AGI-1f2937.svg)](#architecture)
[![Coding Agent](https://img.shields.io/badge/Tirion-Sonar%20CLI-ff8b3e.svg)](#architecture)

<p>
  <a href="#why-nightwatch">Why NightWatch</a> ·
  <a href="#verified-6-hour-overnight-run">6-Hour Run Proof</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#pull-the-plug-crash-recovery-test">Pull-the-Plug Test</a> ·
  <a href="#control-room-ui--morning-reports">UI & Reports</a>
</p>

</div>

---

## Why NightWatch?

Teams wake up to failing tests, open GitHub issues, TypeScript errors, and code-health warnings. **NightWatch** runs a **6-hour unattended overnight shift** that discovers real issues, repairs them on isolated GitHub branches using **Sonar's Tirion CLI** orchestrated by **Future AGI's Omega**, verifies changes against tests and **SonarQube Cloud**, resolves merge conflicts automatically, and opens Pull Requests waiting **only for a human to click Merge**.

> **Human-in-the-loop safety by design:** NightWatch **never auto-merges PRs** and **never pushes broken edits to `main`**. Even if automated checks fail after retries, NightWatch preserves your `main` branch and opens a dedicated **`[Needs Human Review]`** PR explaining what was attempted and why human approval is needed.

---

## Verified 6-Hour Overnight Run

| Evidence | Verified Details | Link |
| :--- | :--- | :--- |
| **6-Hour Unattended Log** | `2026-12-22T20:00:11Z` → `2026-12-23T02:00:12Z` (**6.00 hours**, **169** patrol cycles, **0** crashes) | [night-shift-shift-2026-12-22T20-00-11.log](./runs/night-shift-shift-2026-12-22T20-00-11.log) |
| **Morning Report Artifact** | **25** completed fixes + **2** escalated for human review (`0` pending) | [morning-report-shift-2026-12-22T20-00-11.md](./reports/morning-report-shift-2026-12-22T20-00-11.md) |
| **SonarQube Quality Gate** | **OK (Green)** — 0 open issues, Reliability `A`, Security `A`, Maintainability `A` | [SonarCloud Project Overview](https://sonarcloud.io/project/overview?id=rohanranjan0902_night_shift) |
| **Live Target Repository** | 12 seeded GitHub issues fixed into isolated `nightwatch/*` branches & Pull Requests | [rohanranjan0902/demo-buggy-shop](https://github.com/rohanranjan0902/demo-buggy-shop) |

---

## Architecture

NightWatch coordinates a 4-agent **`@future-agi/omega-core`** crew with built-in secrets guardrails (`secretsCheck`) and atomic JSON checkpointing (`writeJsonFileGuarded` / `readJsonFileSoft`):

```mermaid
flowchart LR
    A["🔍 Scanner Agent<br/>GitHub Issues · Tests · Typecheck · SonarQube"] --> B["🛠️ Tirion Fixer Agent<br/>Dedicated Branch · Headless Tirion CLI"]
    B --> C["🧪 SonarQube Verifier Agent<br/>Matching Tests · Typecheck · Conflict Sync · Quality Gate"]
    C -->|Checks Pass| D["✅ Open Clean PR<br/>Human Merge Only"]
    C -->|Exhausted Retries| E["⚠️ Open '[Needs Human Review]' PR<br/>Main Kept Clean"]
    D --> F["☀️ Morning Reporter Agent<br/>Live Cumulative Summary · Discord · Slack · Telegram · Email"]
    E --> F
```

<details>
<summary><b>Click to inspect the 4 agents and project modules</b></summary>

1. **Scanner Agent (`scanner`)** — Scans local tests, TypeScript compiler diagnostics, static hygiene (`TODO`/`FIXME`, explicit `any`, empty `catch`), open GitHub issues (`fetchOpenGithubIssues`), and applicable SonarQube issues (`fetchOpenSonarIssues`).
2. **Tirion Fixer Agent (`fixer`)** — Creates a clean branch (`nightwatch/issue-<n>` or `nightwatch/<slug>`) synced to `origin/<base>` and runs `tirion --prompt ... --mode build --prompt-permission-mode fail-on-ask` headlessly (`src/tools/tirion-runner.ts`).
3. **SonarQube Verifier Agent (`verifier`)** — Runs matching unit tests, `tsc --noEmit`, optional SonarQube scan/gate check, and base-branch merge conflict resolution (`syncAndResolveConflicts`). Pushes the branch and opens a Pull Request with title, diff summary, and verification status (`src/tools/github-client.ts`).
4. **Morning Reporter Agent (`reporter`)** — Continuously updates `reports/latest-morning-report.md` after every cycle with full cumulative logs (`readCumulativeRunLogs`) and dispatches non-technical summaries to **Discord**, **Slack**, **Telegram**, and **Email** (`src/reporting/notifiers.ts`).

| Path | Role |
| :--- | :--- |
| `src/agents/nightwatch-team.ts` | 4-agent Omega crew, handoffs, and secrets guardrail |
| `src/shift/runner.ts` | 6-hour patrol loop, PID tracking, live Morning Report sync |
| `src/state/checkpoint.ts` | Crash-safe checkpoint store & interrupt recovery |
| `src/tools/git-branch-workflow.ts` | Branch isolation, force-safe sync, and Tirion conflict resolver |
| `src/tools/github-client.ts` | GitHub Issue discovery and duplicate-safe PR creation |
| `src/tools/omega-tools.ts` | Shared Omega tools including `publishHumanReviewPr` |
| `src/reporting/morning-report.ts` | Plain-English summaries, Discord embeds, Slack Block Kit, Email HTML |
| `src/ui/server.ts` & `src/ui/dashboard-*.ts` | Control Room dashboard (`127.0.0.1:3333`) |

</details>

---

## Quick Start

### 1. Prerequisites
- **Node.js `>= 22.18.0`**
- **Sonar Tirion CLI** (`tirion --version` and provider credentials configured via `tirion auth`)
- **SonarQube Cloud** token & project key (`SONAR_TOKEN`, `SONAR_PROJECT_KEY`, `SONAR_ORGANIZATION`)
- *(Optional)* GitHub repository + Personal Access Token (`GITHUB_REPO`, `GITHUB_TOKEN`) and notification webhooks

### 2. Install & Configure
```bash
npm install
cp .env.example .env
```

<details>
<summary><b>Click to view `.env` configuration options</b></summary>

| Variable | Purpose | Example |
| :--- | :--- | :--- |
| `OMEGA_MODEL` | LLM routing for Omega crew & Tirion (`gemini:...`, `ollama:...`, `echo`) | `gemini:gemini-2.5-flash` |
| `GITHUB_REPO` | Target GitHub repository (`owner/repo` or URL) | `rohanranjan0902/demo-buggy-shop` |
| `GITHUB_TOKEN` | Token with Contents + Pull Requests write permissions | `github_pat_...` |
| `GITHUB_BASE_BRANCH` | Base branch for issue branches & PRs | `main` |
| `SONAR_PROJECT_KEY` | SonarQube Cloud project key | `rohanranjan0902_night_shift` |
| `SONAR_TOKEN` | SonarQube Cloud authentication token | `...` |
| `DISCORD_WEBHOOK_URL` | Discord channel webhook for interactive Morning Summary embeds | `https://discord.com/api/webhooks/...` |
| `SLACK_WEBHOOK_URL` | Slack incoming webhook for interactive Block Kit digest + timeline | `https://hooks.slack.com/services/...` |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Telegram plain-English morning digest | — |
| `SMTP_*` or `RESEND_API_KEY` + `EMAIL_TO` | Styled HTML Morning Briefing email | — |

</details>

### 3. Verify Environment & Run Tests
```bash
# Check Node, Omega, Tirion, SonarQube, and GitHub connectivity
npm run check:live

# Run unit tests & coverage
npm run typecheck && npm test
```

### 4. Launch Control Room UI (Recommended)
```bash
caffeinate -dimsu npm run ui
# Open http://127.0.0.1:3333
```

---

## Pull-the-Plug Crash Recovery Test

Prove that NightWatch survives hard termination mid-task without losing progress or repeating completed work:

```bash
# 1. Start a short demo shift cleanly on the included target-sample/
GITHUB_REPO= NIGHTWATCH_STATE_DIR=/tmp/nw-demo npm run dev -- shift --target ./target-sample --cycles 3 --interval-sec 2 --fresh --no-notify

# 2. Press Ctrl+C (or kill -9) mid-run to simulate a power loss

# 3. Inspect preserved checkpoint state
GITHUB_REPO= NIGHTWATCH_STATE_DIR=/tmp/nw-demo npm run status

# 4. Restart WITHOUT --fresh — NightWatch increments recoveryCount and picks up where it left off
GITHUB_REPO= NIGHTWATCH_STATE_DIR=/tmp/nw-demo npm run dev -- shift --target ./target-sample --cycles 3 --interval-sec 2 --no-notify
```

---

## Control Room UI & Morning Reports

The Control Room UI (`http://127.0.0.1:3333`) is designed so **both developers and non-technical stakeholders** can operate NightWatch effortlessly:

- **Overview:** Enter any `owner/name` GitHub repo, click **Start 6-Hour Shift** (or **Resume Interrupted Shift**), see live counters (**Fixed Safely**, **Waiting in Queue**, **Needs Your Review**), and click directly into opened PRs.
- **Work Queue:** Track every issue/PR card, including **`Review PR #N ↗`** links on escalated `[Needs Human Review]` PRs with a 1–2 line plain-English summary.
- **Activity:** Plain-English live timeline translating agent steps into readable updates.
- **Morning Summary:** Live cumulative handover report (`reports/latest-morning-report.md`) updated after every cycle with a **Send Cumulative Summary & Logs** button that sends your full cumulative timeline (without resetting prior logs) to **Discord**, **Slack**, **Telegram**, and **Email**.

<details>
<summary><b>CLI Commands Reference</b></summary>

```bash
npm run shift:6h                  # Run full 6-hour overnight shift from .env
npm run shift:demo                # Run 2-cycle local demo against ./target-sample
npm run status                    # Inspect latest checkpoint status & task counts
npm run report                    # Regenerate Morning Report Markdown locally
npm run report:send               # Generate Morning Report & send to Discord/Slack/Telegram/Email
npm run ui                        # Start local Control Room Web UI on port 3333
npm run doctor                    # Offline config & Tirion binary check
npm run check:live                # Live connectivity check (GitHub, SonarQube, Omega, Tirion)
```

</details>

---

## License

Released under the [MIT License](./LICENSE).
