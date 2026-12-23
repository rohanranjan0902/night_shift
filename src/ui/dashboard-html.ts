/**
 * Returns the NightWatch Control Room UI styled with the Arrakis-inspired
 * warm alabaster (#FDFAF6) + deep obsidian (#0F0C0B) + espresso (#3F3630) +
 * warm stone (#B1ACA6) + ember orange (#FF8B3E) palette for non-technical users.
 */
export function renderDashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NightWatch Control Room</title>
  <style>
    :root {
      --cream: #FDFAF6;
      --obsidian: #0F0C0B;
      --obsidian-soft: #171210;
      --espresso: #3F3630;
      --stone: #B1ACA6;
      --ember: #FF8B3E;
      --ember-soft: rgba(255, 139, 62, 0.14);
      --ember-glow: rgba(255, 139, 62, 0.28);
      --serif: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
      --sans: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: var(--sans);
      background-color: var(--cream);
      background-image:
        radial-gradient(ellipse 90% 42% at 50% 100%, rgba(255, 139, 62, 0.24) 0%, rgba(255, 139, 62, 0.06) 48%, transparent 78%),
        radial-gradient(ellipse 70% 35% at 50% 0%, #FFFFFF 0%, transparent 70%);
      color: var(--obsidian);
      -webkit-font-smoothing: antialiased;
    }

    .page {
      max-width: 1120px;
      margin: 0 auto;
      padding: 44px 24px 64px;
    }

    /* Editorial Top Header on #FDFAF6 Cream */
    .hero {
      text-align: center;
      max-width: 680px;
      margin: 0 auto 38px;
    }

    .emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      margin-bottom: 14px;
      color: var(--obsidian);
    }

    .hero h1 {
      font-family: var(--serif);
      font-size: clamp(28px, 4vw, 42px);
      font-weight: 500;
      line-height: 1.14;
      letter-spacing: -0.02em;
      margin: 0 0 12px;
      color: var(--obsidian);
    }

    .hero p {
      margin: 0;
      font-size: 15px;
      line-height: 1.6;
      color: var(--espresso);
    }

    /* Floating Obsidian Console Frame */
    .console-wrap {
      position: relative;
      border-radius: 18px;
      padding: 1px;
      background: linear-gradient(180deg, rgba(63, 54, 48, 0.9) 0%, rgba(63, 54, 48, 0.45) 100%);
      box-shadow:
        0 34px 90px -24px rgba(15, 12, 11, 0.42),
        0 22px 60px -18px var(--ember-glow);
    }

    .console {
      display: grid;
      grid-template-columns: 220px 1fr;
      min-height: 600px;
      border-radius: 17px;
      overflow: hidden;
      background:
        radial-gradient(ellipse 65% 40% at 62% 100%, rgba(255, 139, 62, 0.14) 0%, transparent 65%),
        var(--obsidian);
      color: var(--cream);
    }

    /* Left Sidebar */
    .sidebar {
      border-right: 1px solid var(--espresso);
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: rgba(15, 12, 11, 0.96);
    }

    .brand-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 10px 18px;
      font-family: var(--serif);
      font-size: 18px;
      color: var(--cream);
      letter-spacing: -0.01em;
    }

    .nav {
      display: grid;
      gap: 4px;
    }

    .nav button {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--stone);
      font-family: var(--sans);
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: all 0.16s ease;
    }

    .nav button:hover {
      color: var(--cream);
      background: rgba(63, 54, 48, 0.35);
    }

    .nav button.active {
      color: var(--cream);
      background: rgba(63, 54, 48, 0.55);
      border-color: var(--espresso);
    }

    .nav button.active .nav-icon {
      color: var(--ember);
    }

    .sidebar-foot {
      padding: 12px 10px 4px;
      border-top: 1px solid rgba(63, 54, 48, 0.6);
      font-size: 12px;
      color: var(--stone);
      line-height: 1.5;
    }

    .sidebar-foot strong {
      color: var(--cream);
      display: block;
      font-weight: 600;
      margin-bottom: 2px;
    }

    /* Console Main Body */
    .main {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 28px;
      border-bottom: 1px solid var(--espresso);
    }

    .topbar-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--stone);
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid var(--espresso);
      background: var(--obsidian-soft);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--stone);
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--stone);
    }

    .dot.live {
      background: var(--ember);
      box-shadow: 0 0 10px var(--ember);
      animation: pulse 1.8s infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.28); opacity: 0.7; }
    }

    .workspace {
      padding: 32px 34px 38px;
      display: grid;
      gap: 24px;
    }

    .welcome h2 {
      font-family: var(--serif);
      font-size: 28px;
      font-weight: 400;
      margin: 0 0 8px;
      color: var(--cream);
      letter-spacing: -0.01em;
    }

    .welcome p {
      margin: 0;
      font-size: 14px;
      color: var(--stone);
      line-height: 1.55;
    }

    /* Action Box (Connect GitHub & Start 6-Hour Shift) */
    .action-box {
      background: var(--obsidian-soft);
      border: 1px solid var(--espresso);
      border-radius: 14px;
      padding: 18px 20px;
      display: grid;
      gap: 14px;
    }

    .action-label {
      font-size: 12px;
      color: var(--stone);
      font-weight: 500;
    }

    .action-row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }

    .repo-input {
      flex: 1 1 260px;
      background: var(--obsidian);
      border: 1px solid var(--espresso);
      border-radius: 10px;
      padding: 11px 14px;
      font-family: var(--sans);
      font-size: 14px;
      color: var(--cream);
      outline: none;
      transition: border-color 0.16s ease;
    }

    .repo-input::placeholder { color: #746b64; }
    .repo-input:focus { border-color: var(--ember); }

    .btn-primary {
      background: var(--ember);
      color: var(--obsidian);
      border: none;
      border-radius: 10px;
      padding: 11px 20px;
      font-family: var(--sans);
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
      box-shadow: 0 6px 20px rgba(255, 139, 62, 0.25);
    }

    .btn-primary:hover {
      background: #ff9c59;
      transform: translateY(-1px);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: transparent;
      color: var(--cream);
      border: 1px solid var(--espresso);
      border-radius: 10px;
      padding: 10px 16px;
      font-family: var(--sans);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: border-color 0.16s ease, background 0.16s ease;
    }

    .btn-secondary:hover {
      border-color: var(--ember);
      background: rgba(63, 54, 48, 0.35);
    }

    .action-feedback {
      font-size: 12.5px;
      color: var(--ember);
      min-height: 18px;
    }

    /* Minimal 3-Metric Strip */
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }

    .stat {
      background: var(--obsidian-soft);
      border: 1px solid var(--espresso);
      border-radius: 12px;
      padding: 14px 16px;
    }

    .stat-label {
      font-size: 11.5px;
      color: var(--stone);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .stat-value {
      font-family: var(--serif);
      font-size: 28px;
      color: var(--cream);
      margin-top: 6px;
      font-variant-numeric: tabular-nums;
    }

    .stat-value.accent { color: var(--ember); }

    /* Section Heading */
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .section-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--stone);
    }

    .cards-list {
      display: grid;
      gap: 10px;
    }

    .item-card {
      background: var(--obsidian-soft);
      border: 1px solid var(--espresso);
      border-radius: 12px;
      padding: 15px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .item-left {
      display: grid;
      gap: 4px;
      min-width: 220px;
      flex: 1;
    }

    .item-title-row {
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: 14.5px;
      font-weight: 600;
      color: var(--cream);
    }

    .item-desc {
      font-size: 13px;
      color: var(--stone);
      line-height: 1.45;
    }

    .item-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .tag {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      border: 1px solid var(--espresso);
      color: var(--stone);
      background: var(--obsidian);
    }

    .tag.completed {
      border-color: rgba(255, 139, 62, 0.45);
      color: var(--ember);
      background: var(--ember-soft);
    }

    .tag.active {
      border-color: var(--ember);
      color: var(--cream);
      background: var(--ember-soft);
    }

    .tag.attention {
      border-color: #8c4a38;
      color: #ffab91;
      background: rgba(178, 50, 40, 0.16);
    }

    a.pr-link {
      text-decoration: none;
      padding: 6px 12px;
      border-radius: 8px;
      background: var(--cream);
      color: var(--obsidian);
      font-size: 12px;
      font-weight: 700;
    }

    a.pr-link:hover {
      background: var(--ember);
    }

    .activity-row {
      display: flex;
      gap: 14px;
      padding: 10px 4px;
      border-bottom: 1px solid rgba(63, 54, 48, 0.55);
      font-size: 13.5px;
      align-items: baseline;
    }

    .activity-row:last-child { border-bottom: none; }
    .activity-time { color: var(--stone); font-size: 12px; min-width: 64px; }
    .activity-msg { color: var(--cream); }
    .activity-msg.good { color: var(--ember); }
    .activity-msg.warn { color: #f5b993; }

    .report-box {
      background: var(--obsidian-soft);
      border: 1px solid var(--espresso);
      border-radius: 12px;
      padding: 20px 22px;
      font-size: 14px;
      line-height: 1.65;
      color: var(--cream);
      white-space: pre-wrap;
      max-height: 380px;
      overflow-y: auto;
    }

    .empty {
      padding: 18px;
      border-radius: 12px;
      border: 1px dashed var(--espresso);
      color: var(--stone);
      font-size: 13.5px;
      text-align: center;
    }

    @media (max-width: 780px) {
      .console { grid-template-columns: 1fr; }
      .sidebar { border-right: none; border-bottom: 1px solid var(--espresso); }
      .stats { grid-template-columns: 1fr; }
      .workspace { padding: 22px 18px 28px; }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="hero">
      <div class="emblem" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="12" stroke="currentColor" stroke-width="1.6"/>
          <ellipse cx="16" cy="16" rx="12" ry="5.5" transform="rotate(35 16 16)" stroke="currentColor" stroke-width="1.4"/>
          <ellipse cx="16" cy="16" rx="12" ry="5.5" transform="rotate(-35 16 16)" stroke="currentColor" stroke-width="1.4"/>
        </svg>
      </div>
      <h1>NightWatch handles your GitHub backlog while you sleep</h1>
      <p>Connect your GitHub repository, launch a 6-hour autonomous shift, and wake up to verified Pull Requests waiting only for your approval.</p>
    </header>

    <div class="console-wrap">
      <div class="console">
        <aside class="sidebar">
          <div>
            <div class="brand-row">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="11" stroke="#FF8B3E" stroke-width="2"/>
                <circle cx="16" cy="16" r="4" fill="#FF8B3E"/>
              </svg>
              <span>nightwatch</span>
            </div>
            <nav class="nav">
              <button class="active" data-view="home"><span class="nav-icon">◎</span> Overview</button>
              <button data-view="queue"><span class="nav-icon">☰</span> Work Queue</button>
              <button data-view="activity"><span class="nav-icon">⚡</span> Activity</button>
              <button data-view="summary"><span class="nav-icon">☀</span> Morning Summary</button>
            </nav>
          </div>
          <div class="sidebar-foot">
            <strong id="side-project">—</strong>
            <span>Human approval required before any code merges.</span>
          </div>
        </aside>

        <section class="main">
          <div class="topbar">
            <span class="topbar-title" id="view-title">Overview</span>
            <span class="status-pill">
              <span class="dot" id="status-dot"></span>
              <span id="status-label">READY</span>
            </span>
          </div>

          <div class="workspace">
            <!-- OVERVIEW -->
            <div id="view-home" style="display:grid;gap:22px;">
              <div class="welcome">
                <h2 id="headline">Welcome back</h2>
                <p id="story">Connect a GitHub repository and start a 6-hour shift whenever you're ready.</p>
              </div>

              <div class="action-box">
                <div class="action-label">GitHub Repository (owner/name)</div>
                <div class="action-row">
                  <input id="repo-input" class="repo-input" type="text" placeholder="e.g. yourname/your-project" />
                  <button id="start-shift-btn" class="btn-primary">Start 6-Hour Shift</button>
                  <button id="resume-shift-btn" class="btn-secondary" style="display:none;">Resume Interrupted Shift</button>
                  <button id="stop-shift-btn" class="btn-secondary" style="display:none;">Stop Shift</button>
                </div>
                <div class="action-feedback" id="shift-feedback"></div>
              </div>

              <div class="stats">
                <div class="stat">
                  <div class="stat-label">Fixed Safely</div>
                  <div class="stat-value accent" id="stat-fixed">0</div>
                </div>
                <div class="stat">
                  <div class="stat-label">Waiting in Queue</div>
                  <div class="stat-value" id="stat-waiting">0</div>
                </div>
                <div class="stat">
                  <div class="stat-label">Needs Your Review</div>
                  <div class="stat-value" id="stat-attention">0</div>
                </div>
              </div>

              <div>
                <div class="section-head" style="margin-bottom:10px;">
                  <span class="section-label" id="recent-label">Recent Work</span>
                </div>
                <div class="cards-list" id="home-preview"></div>
              </div>
            </div>

            <!-- WORK QUEUE -->
            <div id="view-queue" style="display:none;gap:16px;">
              <div class="section-head">
                <span class="section-label">All Discovered Issues &amp; Fixes</span>
              </div>
              <div class="cards-list" id="queue-list"></div>
            </div>

            <!-- ACTIVITY -->
            <div id="view-activity" style="display:none;gap:16px;">
              <div class="section-head">
                <span class="section-label">Plain-English Activity Timeline</span>
              </div>
              <div class="action-box" id="activity-list" style="gap:0;"></div>
            </div>

            <!-- MORNING SUMMARY -->
            <div id="view-summary" style="display:none;gap:18px;">
              <div class="section-head">
                <div>
                  <span class="section-label">Your Morning Handover (Live Cumulative Summary &amp; Logs)</span>
                  <div style="font-size:12px;color:var(--stone);margin-top:4px;">Continuously accumulates all updates &amp; logs from shift start—never clears when you send.</div>
                </div>
                <button id="send-report-btn" class="btn-primary">Send Cumulative Summary &amp; Logs</button>
              </div>
              <div class="action-feedback" id="notify-feedback"></div>
              <div class="report-box" id="summary-box">No Morning Summary generated yet. Start a shift to create one.</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>

  <script>
    let currentView = "home";
    const viewTitles = {
      home: "Overview",
      queue: "Work Queue",
      activity: "Activity",
      summary: "Morning Summary",
    };

    function esc(str) {
      return String(str ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    }

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentView = btn.dataset.view;
        document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("view-title").textContent = viewTitles[currentView] || "Overview";
        ["home", "queue", "activity", "summary"].forEach((v) => {
          document.getElementById("view-" + v).style.display = v === currentView ? "grid" : "none";
        });
      });
    });

    async function launchShift(resume) {
      const btn = document.getElementById("start-shift-btn");
      const resumeBtn = document.getElementById("resume-shift-btn");
      const feedback = document.getElementById("shift-feedback");
      const repo = document.getElementById("repo-input").value.trim();

      btn.disabled = true;
      resumeBtn.disabled = true;
      feedback.textContent = resume ? "Resuming interrupted shift..." : "Starting your 6-hour overnight shift...";
      try {
        const res = await fetch("/api/shift/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ githubRepo: repo, resume }),
        });
        const data = await res.json();
        if (!res.ok) {
          feedback.textContent = data.error || "Could not start shift.";
          btn.disabled = false;
          resumeBtn.disabled = false;
          return;
        }
        feedback.textContent = (resume ? "Resumed" : "Started") + " 6-hour shift for " + data.target + ". You can leave this running safely.";
        fetchSnapshot();
      } catch (err) {
        feedback.textContent = "Error starting shift: " + err.message;
        btn.disabled = false;
        resumeBtn.disabled = false;
      }
    }

    document.getElementById("start-shift-btn").addEventListener("click", () => launchShift(false));
    document.getElementById("resume-shift-btn").addEventListener("click", () => launchShift(true));

    document.getElementById("stop-shift-btn").addEventListener("click", async () => {
      const feedback = document.getElementById("shift-feedback");
      feedback.textContent = "Stopping cleanly after the current step...";
      try {
        const res = await fetch("/api/shift/stop", { method: "POST" });
        const data = await res.json();
        feedback.textContent = data.detail || "Stop requested.";
        fetchSnapshot();
      } catch (err) {
        feedback.textContent = "Error stopping shift: " + err.message;
      }
    });

    document.getElementById("send-report-btn").addEventListener("click", async () => {
      const feedback = document.getElementById("notify-feedback");
      feedback.textContent = "Sending full cumulative summary & logs from shift start...";
      try {
        const res = await fetch("/api/notify", { method: "POST" });
        const data = await res.json();
        if (!res.ok) {
          feedback.textContent = data.error || "Could not send summary.";
          return;
        }
        const sent = (data.receipts || [])
          .filter((r) => r.status !== "skipped")
          .map((r) => r.channel.toUpperCase() + ": " + r.status.toUpperCase());
        const linesCount = typeof data.logLineCount === "number" ? " (" + data.logLineCount + " cumulative log lines included)" : "";
        feedback.textContent = sent.length > 0
          ? "Sent" + linesCount + " — " + sent.join("  ·  ")
          : "No channels configured yet. Add SLACK_WEBHOOK_URL, DISCORD_WEBHOOK_URL, Telegram, or Email to .env first.";
      } catch (err) {
        feedback.textContent = "Send failed: " + err.message;
      }
    });

    function renderTaskCards(tasks, emptyText) {
      if (!tasks || tasks.length === 0) {
        return '<div class="empty">' + esc(emptyText) + '</div>';
      }
      return tasks.map((t) => {
        const prLabel = t.statusKey === "attention"
          ? "Review PR #" + esc(t.prNumber || "") + " ↗"
          : "Open PR #" + esc(t.prNumber || "") + " ↗";
        const prButton = t.prUrl
          ? '<a class="pr-link" href="' + esc(t.prUrl) + '" target="_blank" rel="noopener noreferrer">' + prLabel + '</a>'
          : "";
        const prInline = t.prUrl
          ? '<div style="margin-top:6px;font-size:12px;"><a href="' + esc(t.prUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--ember);text-decoration:underline;word-break:break-all;">PR #' + esc(t.prNumber || "") + ': ' + esc(t.prUrl) + ' ↗</a></div>'
          : "";
        const conflictTag = t.conflictResolved ? '<span class="tag completed">Conflict Resolved</span>' : "";
        return '<div class="item-card">' +
          '<div class="item-left">' +
            '<div class="item-title-row">' +
              '<span class="dot ' + (t.statusKey === "active" ? "live" : "") + '"></span>' +
              '<span>' + esc(t.title) + '</span>' +
            '</div>' +
            '<div class="item-desc">' + esc(t.category) + ' · ' + esc(t.summary) + '</div>' +
            prInline +
          '</div>' +
          '<div class="item-actions">' +
            conflictTag +
            prButton +
            '<span class="tag ' + esc(t.statusKey) + '">' + esc(t.statusLabel) + '</span>' +
          '</div>' +
        '</div>';
      }).join("");
    }

    function renderSnapshot(snap) {
      document.getElementById("side-project").textContent = snap.projectName || "No repo selected";

      const repoInput = document.getElementById("repo-input");
      if (!repoInput.value && snap.githubRepo) {
        repoInput.value = snap.githubRepo;
      }

      const dot = document.getElementById("status-dot");
      const label = document.getElementById("status-label");
      const startBtn = document.getElementById("start-shift-btn");
      const resumeBtn = document.getElementById("resume-shift-btn");
      const stopBtn = document.getElementById("stop-shift-btn");

      if (snap.shiftRunning) {
        dot.className = "dot live";
        label.textContent = "LIVE";
        startBtn.disabled = true;
        startBtn.textContent = "6-Hour Shift Running";
        resumeBtn.style.display = "none";
        stopBtn.style.display = "inline-block";
      } else {
        dot.className = "dot";
        label.textContent = snap.interrupted ? "INTERRUPTED" : snap.checkpoint ? "FINISHED" : "READY";
        startBtn.disabled = false;
        startBtn.textContent = "Start 6-Hour Shift";
        resumeBtn.disabled = false;
        resumeBtn.style.display = snap.interrupted ? "inline-block" : "none";
        stopBtn.style.display = "none";
      }

      document.getElementById("headline").textContent = snap.headline || "Welcome back";
      document.getElementById("story").textContent = snap.story || "";

      const tasks = snap.humanTasks || [];
      const fixedCount = tasks.filter((t) => t.statusKey === "completed").length;
      const waitingCount = tasks.filter((t) => t.statusKey === "waiting" || t.statusKey === "active").length;
      const attentionCount = tasks.filter((t) => t.statusKey === "attention").length;

      document.getElementById("stat-fixed").textContent = String(fixedCount);
      document.getElementById("stat-waiting").textContent = String(waitingCount);
      document.getElementById("stat-attention").textContent = String(attentionCount);
      document.getElementById("recent-label").textContent = "ACTIVE & RECENT WORK (" + tasks.length + ")";

      document.getElementById("home-preview").innerHTML = renderTaskCards(
        tasks.slice(0, 4),
        "No work started yet. Enter a GitHub repository above and click Start 6-Hour Shift."
      );
      document.getElementById("queue-list").innerHTML = renderTaskCards(
        tasks,
        "Your work queue is empty."
      );

      const activity = snap.humanActivity || [];
      document.getElementById("activity-list").innerHTML = activity.length > 0
        ? activity.map((a) =>
            '<div class="activity-row">' +
              '<span class="activity-time">' + esc(a.timeLabel) + '</span>' +
              '<span class="activity-msg ' + esc(a.tone) + '">' + esc(a.message) + '</span>' +
            '</div>'
          ).join("")
        : '<div class="empty">No activity recorded yet.</div>';

      document.getElementById("summary-box").textContent =
        snap.morningReportMarkdown || "No Morning Summary generated yet. Start a shift to create one.";
    }

    async function fetchSnapshot() {
      try {
        const res = await fetch("/api/snapshot");
        const snap = await res.json();
        renderSnapshot(snap);
      } catch {
        document.getElementById("status-label").textContent = "OFFLINE";
      }
    }

    fetchSnapshot();
    setInterval(fetchSnapshot, 2500);
  </script>
</body>
</html>`;
}
