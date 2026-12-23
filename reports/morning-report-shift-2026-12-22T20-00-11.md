# NightWatch Morning Report — `shift-2026-12-22T20-00-11`

> **Good Morning!** Mixed shift — 25 fixed cleanly, 2 need your eyes this morning.

## The Short Version (Plain English)

We worked for 6h 0m. We safely fixed 25 issue(s), but 2 problem(s) failed our safety checks—so we rolled back those risky edits instead of leaving broken code behind.

- **Safety & Quality Checks:** Code checks haven't received a baseline upload yet (run `npm run sonar:scan` once to activate the green badge).
- **Reliability:** No crashes or interruptions happened during this shift.

## Shift Telemetry

| Metric | Value |
| :--- | :--- |
| **Target Project** | `rohanranjan0902__demo-buggy-shop` (`/Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop`) |
| **Started At** | 2026-12-22T20:00:11.957Z |
| **Generated At** | 2026-12-23T05:06:47.505Z |
| **Total Shift Duration** | 6h 0m |
| **Patrol Cycles Completed** | 169 |
| **Crash / Interrupt Recoveries** | 0 |
| **Fixed & Verified** | 25 / 27 |
| **Needs Human Attention** | 2 |
| **SonarQube Quality Gate** | **NONE** (Sonar project "rohanranjan0902_night_shift" tracks another repo (skipped for rohanranjan0902/demo-buggy-shop).) |

## What We Fixed Overnight

- **[CRITICAL] [Issue #11] formatUsd omits leading zero on single-digit cents** (`gh-issue:11`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/currency.ts` | Branch: `nightwatch/issue-11` | PR: [#14](https://github.com/rohanranjan0902/demo-buggy-shop/pull/14)
  - About this PR: I have successfully fixed the bug in src/currency.ts where formatUsd omitted the leading zero on single-digit cents. The solution formats the remainder with .padStart(2, "0"), ensu...
- **[CRITICAL] [Issue #10] slugifyTitle does not lowercase or replace spaces with hyphens** (`gh-issue:10`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/slugify.ts` | Branch: `nightwatch/issue-10` | PR: [#15](https://github.com/rohanranjan0902/demo-buggy-shop/pull/15)
  - About this PR: slugifyTitle does not lowercase or replace spaces with hyphens In src/slugify.ts, slugifyTitle keeps uppercase letters and spaces. Fix it so tests/slugify.test.ts passes.
- **[CRITICAL] [Issue #9] isRateLimited allows one extra request past maxRequests** (`gh-issue:9`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/rate-limiter.ts` | Branch: `nightwatch/issue-9` | PR: [#16](https://github.com/rohanranjan0902/demo-buggy-shop/pull/16)
  - About this PR: isRateLimited allows one extra request past maxRequests In src/rate-limiter.ts, isRateLimited(5, 5) returns false. Fix the boundary check so tests/rate-limiter.test.ts passes.
- **[CRITICAL] [Issue #8] isValidEmail rejects valid plus-tagged emails** (`gh-issue:8`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/validator.ts, tests/validator.test.ts` | Branch: `nightwatch/issue-8` | PR: [#17](https://github.com/rohanranjan0902/demo-buggy-shop/pull/17)
  - About this PR: I have resolved Issue #8 by updating src/validator.ts and tests/validator.test.ts: 1. Updated isValidEmail to support plus-tagging (+) and percent signs in the local part of email ...
- **[CRITICAL] [Issue #7] paginate skips page 1 items due to 0-index offset bug** (`gh-issue:7`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/pagination.ts` | Branch: `nightwatch/issue-7` | PR: [#18](https://github.com/rohanranjan0902/demo-buggy-shop/pull/18)
  - About this PR: paginate skips page 1 items due to 0-index offset bug In src/pagination.ts, paginate(items, 1, 2) starts at index 2 instead of 0. Fix the offset calculation so tests/pagination.tes...
- **[CRITICAL] [Issue #6] calculateTaxCents charges 10x too much tax** (`gh-issue:6`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/tax.ts` | Branch: `nightwatch/issue-6` | PR: [#19](https://github.com/rohanranjan0902/demo-buggy-shop/pull/19)
  - About this PR: calculateTaxCents charges 10x too much tax In src/tax.ts, ratePercent is divided by 10 instead of 100. Fix it so tests/tax.test.ts passes.
- **[CRITICAL] [Issue #5] calculateShippingCents charges shipping at exact free-shipping threshold** (`gh-issue:5`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/shipping.ts` | Branch: `nightwatch/issue-5` | PR: [#20](https://github.com/rohanranjan0902/demo-buggy-shop/pull/20)
  - About this PR: calculateShippingCents charges shipping at exact free-shipping threshold In src/shipping.ts, orders equal to freeThresholdCents still pay shipping (> instead of >=). Fix it so test...
- **[CRITICAL] [Issue #4] reserveStock permits negative stock instead of throwing** (`gh-issue:4`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/inventory.ts` | Branch: `nightwatch/issue-4` | PR: [#21](https://github.com/rohanranjan0902/demo-buggy-shop/pull/21)
  - About this PR: reserveStock permits negative stock instead of throwing In src/inventory.ts, reserveStock allows overselling when requested > available. Throw an Error mentioning insufficient stoc...
- **[CRITICAL] [Issue #3] isCouponExpired comparison is inverted** (`gh-issue:3`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/coupon.ts` | Branch: `nightwatch/issue-3` | PR: [#22](https://github.com/rohanranjan0902/demo-buggy-shop/pull/22)
  - About this PR: I have successfully resolved Issue #3: 1. Fixed the Bug: Updated isCouponExpired in src/coupon.ts from expiresAtMs > nowMs to expiresAtMs <= nowMs, correctly comparing the coupon's...
- **[CRITICAL] [Issue #2] calculateCartTotal ignores item quantity** (`gh-issue:2`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/cart.ts` | Branch: `nightwatch/issue-2` | PR: [#23](https://github.com/rohanranjan0902/demo-buggy-shop/pull/23)
  - About this PR: calculateCartTotal ignores item quantity In src/cart.ts, calculateCartTotal adds item.priceCents once instead of multiplying by item.quantity. Fix it so tests/cart.test.ts passes.
- **[CRITICAL] [Issue #1] applyDiscountPercent adds discount instead of subtracting it** (`gh-issue:1`)
  - What this was: Open GitHub issue waiting to be fixed | Attempts: 1 | Files: `src/pricing.ts` | Branch: `nightwatch/issue-1` | PR: [#24](https://github.com/rohanranjan0902/demo-buggy-shop/pull/24)
  - About this PR: I have fixed applyDiscountPercent in src/pricing.ts to correctly subtract the discount percentage instead of adding it, and removed the any parameter type (_audit?: any). Verificat...
- **[CRITICAL] Fix failing test in tests/cart.test.ts** (`test-failure:tests/cart.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/cart.ts` | Branch: `nightwatch/test-failure-tests-cart.test.ts` | PR: [#25](https://github.com/rohanranjan0902/demo-buggy-shop/pull/25)
  - About this PR: Test file tests/cart.test.ts failed with exit code 1. ✖ calculateCartTotal multiplies price by quantity for each item (0.539208ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelle...
- **[CRITICAL] Fix failing test in tests/coupon.test.ts** (`test-failure:tests/coupon.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/coupon.ts` | Branch: `nightwatch/test-failure-tests-coupon.test.ts` | PR: [#26](https://github.com/rohanranjan0902/demo-buggy-shop/pull/26)
  - About this PR: Test file tests/coupon.test.ts failed with exit code 1. ✖ isCouponExpired returns true only when current time is at or past expiration (0.528042ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ ...
- **[CRITICAL] Fix failing test in tests/currency.test.ts** (`test-failure:tests/currency.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/currency.ts` | Branch: `nightwatch/test-failure-tests-currency.test.ts` | PR: [#27](https://github.com/rohanranjan0902/demo-buggy-shop/pull/27)
  - About this PR: Test file tests/currency.test.ts failed with exit code 1. ✖ formatUsd pads single-digit cents with a leading zero (0.556667ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelled 0 ...
- **[CRITICAL] Fix failing test in tests/inventory.test.ts** (`test-failure:tests/inventory.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/inventory.ts` | Branch: `nightwatch/test-failure-tests-inventory.test.ts` | PR: [#28](https://github.com/rohanranjan0902/demo-buggy-shop/pull/28)
  - About this PR: Test file tests/inventory.test.ts failed with exit code 1. ✖ reserveStock throws when requested exceeds available inventory (0.479167ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ ca...
- **[CRITICAL] Fix failing test in tests/pagination.test.ts** (`test-failure:tests/pagination.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/pagination.ts` | Branch: `nightwatch/test-failure-tests-pagination.test.ts` | PR: [#29](https://github.com/rohanranjan0902/demo-buggy-shop/pull/29)
  - About this PR: Test file tests/pagination.test.ts failed with exit code 1. ✖ paginate returns 1-indexed slices properly (0.849125ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelled 0 ℹ skipped...
- **[CRITICAL] Fix failing test in tests/pricing.test.ts** (`test-failure:tests/pricing.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/pricing.ts` | Branch: `nightwatch/test-failure-tests-pricing.test.ts` | PR: [#30](https://github.com/rohanranjan0902/demo-buggy-shop/pull/30)
  - About this PR: Test file tests/pricing.test.ts failed with exit code 1. ✖ applyDiscountPercent subtracts discount percentage from subtotal (0.559417ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ ca...
- **[CRITICAL] Fix failing test in tests/rate-limiter.test.ts** (`test-failure:tests/rate-limiter.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/rate-limiter.ts` | Branch: `nightwatch/test-failure-tests-rate-limiter.test.ts` | PR: [#31](https://github.com/rohanranjan0902/demo-buggy-shop/pull/31)
  - About this PR: Test file tests/rate-limiter.test.ts failed with exit code 1. ✖ isRateLimited triggers once requestCount reaches maxRequests (0.532458ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ c...
- **[CRITICAL] Fix failing test in tests/retry.test.ts** (`test-failure:tests/retry.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/retry.ts` | Branch: `nightwatch/test-failure-tests-retry.test.ts` | PR: [#32](https://github.com/rohanranjan0902/demo-buggy-shop/pull/32)
  - About this PR: Test file tests/retry.test.ts failed with exit code 1. ✖ computeBackoffMs doubles delay on each subsequent attempt (0.539667ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelled 0...
- **[CRITICAL] Fix failing test in tests/shipping.test.ts** (`test-failure:tests/shipping.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/shipping.ts` | Branch: `nightwatch/test-failure-tests-shipping.test.ts` | PR: [#33](https://github.com/rohanranjan0902/demo-buggy-shop/pull/33)
  - About this PR: Test file tests/shipping.test.ts failed with exit code 1. ✖ calculateShippingCents grants free shipping at or above threshold (0.522708ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ ...
- **[CRITICAL] Fix failing test in tests/slugify.test.ts** (`test-failure:tests/slugify.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/slugify.ts` | Branch: `nightwatch/test-failure-tests-slugify.test.ts` | PR: [#34](https://github.com/rohanranjan0902/demo-buggy-shop/pull/34)
  - About this PR: I have fixed the issue in src/slugify.ts by updating slugifyTitle to convert titles to lowercase, replace non-alphanumeric characters/whitespace sequences with hyphens, and trim le...
- **[CRITICAL] Fix failing test in tests/tax.test.ts** (`test-failure:tests/tax.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/tax.ts` | Branch: `nightwatch/test-failure-tests-tax.test.ts` | PR: [#35](https://github.com/rohanranjan0902/demo-buggy-shop/pull/35)
  - About this PR: Test file tests/tax.test.ts failed with exit code 1. ✖ calculateTaxCents computes percentage tax accurately (0.580084ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelled 0 ℹ skip...
- **[CRITICAL] Fix failing test in tests/validator.test.ts** (`test-failure:tests/validator.test.ts`)
  - What this was: Automated test catching broken app behavior | Attempts: 1 | Files: `src/validator.ts` | Branch: `nightwatch/test-failure-tests-validator.test.ts` | PR: [#36](https://github.com/rohanranjan0902/demo-buggy-shop/pull/36)
  - About this PR: Test file tests/validator.test.ts failed with exit code 1. ✖ isValidEmail accepts standard and plus-tagged email addresses (0.598875ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ can...
- **[MINOR] Resolve TODO/FIXME in src/pricing.ts:1** (`hygiene:todo:src/pricing.ts:1`)
  - What this was: Code cleanliness / error-handling warning | Attempts: 1 | Files: `src/pricing.ts` | Branch: `nightwatch/hygiene-todo-src-pricing.ts-1` | PR: [#39](https://github.com/rohanranjan0902/demo-buggy-shop/pull/39)
  - About this PR: I have resolved the TODO in src/pricing.ts by replacing the unsafe any type on the optional _audit parameter with a well-typed AuditMetadata interface. I also verified the fix usin...
- **[MAJOR] Handle empty catch block in src/validator.ts:10** (`hygiene:empty-catch:src/validator.ts:10`)
  - What this was: Code cleanliness / error-handling warning | Attempts: 1 | Files: `src/validator.ts` | Branch: `nightwatch/hygiene-empty-catch-src-validator.ts-10` | PR: [#38](https://github.com/rohanranjan0902/demo-buggy-shop/pull/38)
  - About this PR: I have successfully resolved the empty catch block in src/validator.ts at line 10 by adding a comment explaining the swallowed error, and verified the fix along with isValidEmail u...

## Honest Failures & What Went Wrong (Needs Your Review)

- **[NEEDS_HUMAN] [Issue #12] computeBackoffMs shrinks instead of growing exponentially** (`gh-issue:12`) after 2 attempt(s) | Branch: `nightwatch/issue-12` | Needs-Review PR: [#13](https://github.com/rohanranjan0902/demo-buggy-shop/pull/13)
  - About this PR: computeBackoffMs shrinks instead of growing exponentially In src/retry.ts, computeBackoffMs divides by attempt instead of using baseMs * 2 (attempt - 1). Fix it so tests/retry.test...
  - Why it matters: Open GitHub issue waiting to be fixed
  - What went wrong: `Tests failed: ✖ computeBackoffMs doubles delay on each subsequent attempt (0.552583ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelled 0 ℹ skipped 0 ℹ todo 0 ℹ duration_ms 76.53825 ✖ failing tests: test at tests/retry.test.ts:5:1 ✖ computeBackoffMs doubles ...`
- **[NEEDS_HUMAN] Replace unsafe 'any' type in src/pricing.ts:2** (`hygiene:no-explicit-any:src/pricing.ts:2`) after 2 attempt(s) | Branch: `nightwatch/hygiene-no-explicit-any-src-pricing.ts-2` | Needs-Review PR: [#37](https://github.com/rohanranjan0902/demo-buggy-shop/pull/37)
  - About this PR: Found explicit 'any' usage on line 2: export function applyDiscountPercent(subtotalCents: number, percent: number, _audit?: any): number {
  - Why it matters: Code cleanliness / error-handling warning
  - What went wrong: `Tests failed: ✖ applyDiscountPercent subtracts discount percentage from subtotal (0.551375ms) ℹ tests 1 ℹ suites 0 ℹ pass 0 ℹ fail 1 ℹ cancelled 0 ℹ skipped 0 ℹ todo 0 ℹ duration_ms 77.720833 ✖ failing tests: test at tests/pricing.test.ts:5:1 ✖ applyDiscountPe...`

## Overnight Timeline & Recovery Notes

- Smooth run with no interruptions or anomalies recorded.

## Cumulative Shift Logs (Start to Now)

```text
[2026-12-22T20:00:11.968Z] [INFO] [cycle=0] [orchestrator] Started new NightWatch shift for 6h (target=/Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop, dryRun=false)
[2026-12-22T20:00:12.738Z] [INFO] [cycle=0] [orchestrator] Using existing git workspace at /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:00:12.744Z] [INFO] [cycle=1] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:00:16.046Z] [INFO] [cycle=1] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":27,"pendingTotal":27,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:00:16.047Z] [INFO] [cycle=1] [orchestrator] task=gh-issue:12 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:00:32.836Z] [INFO] [cycle=1] [reporter] task=gh-issue:12 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:00:32.846Z] [INFO] [cycle=1] [orchestrator] task=gh-issue:12 Cycle 1 finished with status=pending
[2026-12-22T20:02:33.119Z] [INFO] [cycle=2] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:02:36.444Z] [INFO] [cycle=2] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":27,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:02:36.445Z] [INFO] [cycle=2] [orchestrator] task=gh-issue:12 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:02:54.266Z] [INFO] [cycle=2] [reporter] task=gh-issue:12 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:02:54.277Z] [INFO] [cycle=2] [orchestrator] task=gh-issue:12 Cycle 2 finished with status=needs_human
[2026-12-22T20:04:54.534Z] [INFO] [cycle=3] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:04:57.742Z] [INFO] [cycle=3] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":26,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:04:57.742Z] [INFO] [cycle=3] [orchestrator] task=gh-issue:11 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:05:22.129Z] [INFO] [cycle=3] [reporter] task=gh-issue:11 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:05:22.142Z] [INFO] [cycle=3] [orchestrator] task=gh-issue:11 Cycle 3 finished with status=completed
[2026-12-22T20:07:22.399Z] [INFO] [cycle=4] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:07:25.742Z] [INFO] [cycle=4] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":25,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:07:25.742Z] [INFO] [cycle=4] [orchestrator] task=gh-issue:10 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:07:53.958Z] [INFO] [cycle=4] [reporter] task=gh-issue:10 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:07:53.971Z] [INFO] [cycle=4] [orchestrator] task=gh-issue:10 Cycle 4 finished with status=completed
[2026-12-22T20:09:54.225Z] [INFO] [cycle=5] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:09:57.542Z] [INFO] [cycle=5] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":24,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:09:57.542Z] [INFO] [cycle=5] [orchestrator] task=gh-issue:9 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:10:25.375Z] [INFO] [cycle=5] [reporter] task=gh-issue:9 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:10:25.386Z] [INFO] [cycle=5] [orchestrator] task=gh-issue:9 Cycle 5 finished with status=completed
[2026-12-22T20:12:25.641Z] [INFO] [cycle=6] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:12:28.968Z] [INFO] [cycle=6] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":23,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:12:28.969Z] [INFO] [cycle=6] [orchestrator] task=gh-issue:8 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:12:56.212Z] [INFO] [cycle=6] [reporter] task=gh-issue:8 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:12:56.225Z] [INFO] [cycle=6] [orchestrator] task=gh-issue:8 Cycle 6 finished with status=completed
[2026-12-22T20:14:56.489Z] [INFO] [cycle=7] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:14:59.788Z] [INFO] [cycle=7] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":22,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:14:59.788Z] [INFO] [cycle=7] [orchestrator] task=gh-issue:7 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:15:27.431Z] [INFO] [cycle=7] [reporter] task=gh-issue:7 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:15:27.442Z] [INFO] [cycle=7] [orchestrator] task=gh-issue:7 Cycle 7 finished with status=completed
[2026-12-22T20:17:27.697Z] [INFO] [cycle=8] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:17:31.139Z] [INFO] [cycle=8] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":21,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:17:31.140Z] [INFO] [cycle=8] [orchestrator] task=gh-issue:6 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:17:59.984Z] [INFO] [cycle=8] [reporter] task=gh-issue:6 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:17:59.999Z] [INFO] [cycle=8] [orchestrator] task=gh-issue:6 Cycle 8 finished with status=completed
[2026-12-22T20:20:00.245Z] [INFO] [cycle=9] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:20:04.098Z] [INFO] [cycle=9] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":20,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:20:04.098Z] [INFO] [cycle=9] [orchestrator] task=gh-issue:5 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:20:31.952Z] [INFO] [cycle=9] [reporter] task=gh-issue:5 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:20:31.968Z] [INFO] [cycle=9] [orchestrator] task=gh-issue:5 Cycle 9 finished with status=completed
[2026-12-22T20:22:32.212Z] [INFO] [cycle=10] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:22:35.603Z] [INFO] [cycle=10] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":19,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:22:35.604Z] [INFO] [cycle=10] [orchestrator] task=gh-issue:4 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:23:01.571Z] [INFO] [cycle=10] [reporter] task=gh-issue:4 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:23:01.584Z] [INFO] [cycle=10] [orchestrator] task=gh-issue:4 Cycle 10 finished with status=completed
[2026-12-22T20:25:01.854Z] [INFO] [cycle=11] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:25:05.058Z] [INFO] [cycle=11] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":18,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:25:05.058Z] [INFO] [cycle=11] [orchestrator] task=gh-issue:3 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:25:33.476Z] [INFO] [cycle=11] [reporter] task=gh-issue:3 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:25:33.488Z] [INFO] [cycle=11] [orchestrator] task=gh-issue:3 Cycle 11 finished with status=completed
[2026-12-22T20:27:33.745Z] [INFO] [cycle=12] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:27:36.945Z] [INFO] [cycle=12] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":17,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:27:36.945Z] [INFO] [cycle=12] [orchestrator] task=gh-issue:2 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:28:02.196Z] [INFO] [cycle=12] [reporter] task=gh-issue:2 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:28:02.208Z] [INFO] [cycle=12] [orchestrator] task=gh-issue:2 Cycle 12 finished with status=completed
[2026-12-22T20:30:02.466Z] [INFO] [cycle=13] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:30:05.878Z] [INFO] [cycle=13] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":16,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:30:05.878Z] [INFO] [cycle=13] [orchestrator] task=gh-issue:1 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:30:33.280Z] [INFO] [cycle=13] [reporter] task=gh-issue:1 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:30:33.292Z] [INFO] [cycle=13] [orchestrator] task=gh-issue:1 Cycle 13 finished with status=completed
[2026-12-22T20:32:33.555Z] [INFO] [cycle=14] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:32:36.843Z] [INFO] [cycle=14] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":15,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:32:36.843Z] [INFO] [cycle=14] [orchestrator] task=test-failure:tests/cart.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:33:03.530Z] [INFO] [cycle=14] [reporter] task=test-failure:tests/cart.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:33:03.543Z] [INFO] [cycle=14] [orchestrator] task=test-failure:tests/cart.test.ts Cycle 14 finished with status=completed
[2026-12-22T20:35:03.788Z] [INFO] [cycle=15] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:35:07.059Z] [INFO] [cycle=15] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":14,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:35:07.059Z] [INFO] [cycle=15] [orchestrator] task=test-failure:tests/coupon.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:35:32.379Z] [INFO] [cycle=15] [reporter] task=test-failure:tests/coupon.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:35:32.390Z] [INFO] [cycle=15] [orchestrator] task=test-failure:tests/coupon.test.ts Cycle 15 finished with status=completed
[2026-12-22T20:37:32.646Z] [INFO] [cycle=16] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:37:36.016Z] [INFO] [cycle=16] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":13,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:37:36.017Z] [INFO] [cycle=16] [orchestrator] task=test-failure:tests/currency.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:38:03.747Z] [INFO] [cycle=16] [reporter] task=test-failure:tests/currency.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:38:03.759Z] [INFO] [cycle=16] [orchestrator] task=test-failure:tests/currency.test.ts Cycle 16 finished with status=completed
[2026-12-22T20:40:04.013Z] [INFO] [cycle=17] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:40:07.322Z] [INFO] [cycle=17] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":12,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:40:07.323Z] [INFO] [cycle=17] [orchestrator] task=test-failure:tests/inventory.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:40:33.877Z] [INFO] [cycle=17] [reporter] task=test-failure:tests/inventory.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:40:33.889Z] [INFO] [cycle=17] [orchestrator] task=test-failure:tests/inventory.test.ts Cycle 17 finished with status=completed
[2026-12-22T20:42:34.144Z] [INFO] [cycle=18] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:42:37.326Z] [INFO] [cycle=18] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":11,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:42:37.327Z] [INFO] [cycle=18] [orchestrator] task=test-failure:tests/pagination.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:43:02.088Z] [INFO] [cycle=18] [reporter] task=test-failure:tests/pagination.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:43:02.099Z] [INFO] [cycle=18] [orchestrator] task=test-failure:tests/pagination.test.ts Cycle 18 finished with status=completed
[2026-12-22T20:45:02.360Z] [INFO] [cycle=19] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:45:05.693Z] [INFO] [cycle=19] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":10,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:45:05.693Z] [INFO] [cycle=19] [orchestrator] task=test-failure:tests/pricing.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:45:33.005Z] [INFO] [cycle=19] [reporter] task=test-failure:tests/pricing.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:45:33.018Z] [INFO] [cycle=19] [orchestrator] task=test-failure:tests/pricing.test.ts Cycle 19 finished with status=completed
[2026-12-22T20:47:33.278Z] [INFO] [cycle=20] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:47:36.606Z] [INFO] [cycle=20] [scanner] Workspace scan finished {"discoveredTotal":27,"newlyQueued":0,"pendingTotal":9,"githubNote":"Fetched 12 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:47:36.606Z] [INFO] [cycle=20] [orchestrator] task=test-failure:tests/rate-limiter.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:48:04.537Z] [INFO] [cycle=20] [reporter] task=test-failure:tests/rate-limiter.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:48:04.549Z] [INFO] [cycle=20] [orchestrator] task=test-failure:tests/rate-limiter.test.ts Cycle 20 finished with status=completed
[2026-12-22T20:50:04.800Z] [INFO] [cycle=21] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:50:08.261Z] [INFO] [cycle=21] [scanner] Workspace scan finished {"discoveredTotal":26,"newlyQueued":0,"pendingTotal":8,"githubNote":"Fetched 11 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:50:08.261Z] [INFO] [cycle=21] [orchestrator] task=test-failure:tests/retry.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:50:32.722Z] [INFO] [cycle=21] [reporter] task=test-failure:tests/retry.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:50:32.735Z] [INFO] [cycle=21] [orchestrator] task=test-failure:tests/retry.test.ts Cycle 21 finished with status=completed
[2026-12-22T20:52:33.149Z] [INFO] [cycle=22] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:52:36.424Z] [INFO] [cycle=22] [scanner] Workspace scan finished {"discoveredTotal":25,"newlyQueued":0,"pendingTotal":7,"githubNote":"Fetched 10 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:52:36.424Z] [INFO] [cycle=22] [orchestrator] task=test-failure:tests/shipping.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:53:02.993Z] [INFO] [cycle=22] [reporter] task=test-failure:tests/shipping.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:53:03.004Z] [INFO] [cycle=22] [orchestrator] task=test-failure:tests/shipping.test.ts Cycle 22 finished with status=completed
[2026-12-22T20:55:03.459Z] [INFO] [cycle=23] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:55:06.851Z] [INFO] [cycle=23] [scanner] Workspace scan finished {"discoveredTotal":24,"newlyQueued":0,"pendingTotal":6,"githubNote":"Fetched 9 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:55:06.851Z] [INFO] [cycle=23] [orchestrator] task=test-failure:tests/slugify.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:55:28.212Z] [INFO] [cycle=23] [reporter] task=test-failure:tests/slugify.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:55:28.224Z] [INFO] [cycle=23] [orchestrator] task=test-failure:tests/slugify.test.ts Cycle 23 finished with status=completed
[2026-12-22T20:57:28.694Z] [INFO] [cycle=24] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T20:57:31.945Z] [INFO] [cycle=24] [scanner] Workspace scan finished {"discoveredTotal":23,"newlyQueued":0,"pendingTotal":5,"githubNote":"Fetched 8 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T20:57:31.945Z] [INFO] [cycle=24] [orchestrator] task=test-failure:tests/tax.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T20:57:56.510Z] [INFO] [cycle=24] [reporter] task=test-failure:tests/tax.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T20:57:56.523Z] [INFO] [cycle=24] [orchestrator] task=test-failure:tests/tax.test.ts Cycle 24 finished with status=completed
[2026-12-22T20:59:56.979Z] [INFO] [cycle=25] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:00:00.185Z] [INFO] [cycle=25] [scanner] Workspace scan finished {"discoveredTotal":22,"newlyQueued":0,"pendingTotal":4,"githubNote":"Fetched 7 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:00:00.185Z] [INFO] [cycle=25] [orchestrator] task=test-failure:tests/validator.test.ts Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T21:00:28.679Z] [INFO] [cycle=25] [reporter] task=test-failure:tests/validator.test.ts Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T21:00:28.689Z] [INFO] [cycle=25] [orchestrator] task=test-failure:tests/validator.test.ts Cycle 25 finished with status=completed
[2026-12-22T21:02:29.159Z] [INFO] [cycle=26] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:02:32.525Z] [INFO] [cycle=26] [scanner] Workspace scan finished {"discoveredTotal":21,"newlyQueued":0,"pendingTotal":3,"githubNote":"Fetched 6 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:02:32.525Z] [INFO] [cycle=26] [orchestrator] task=hygiene:no-explicit-any:src/pricing.ts:2 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T21:03:06.709Z] [INFO] [cycle=26] [reporter] task=hygiene:no-explicit-any:src/pricing.ts:2 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T21:03:06.720Z] [INFO] [cycle=26] [orchestrator] task=hygiene:no-explicit-any:src/pricing.ts:2 Cycle 26 finished with status=needs_human
[2026-12-22T21:05:07.185Z] [INFO] [cycle=27] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:05:10.496Z] [INFO] [cycle=27] [scanner] Workspace scan finished {"discoveredTotal":20,"newlyQueued":0,"pendingTotal":2,"githubNote":"Fetched 5 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:05:10.496Z] [INFO] [cycle=27] [orchestrator] task=hygiene:empty-catch:src/validator.ts:10 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T21:05:38.264Z] [INFO] [cycle=27] [reporter] task=hygiene:empty-catch:src/validator.ts:10 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T21:05:38.275Z] [INFO] [cycle=27] [orchestrator] task=hygiene:empty-catch:src/validator.ts:10 Cycle 27 finished with status=completed
[2026-12-22T21:07:38.747Z] [INFO] [cycle=28] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:07:42.068Z] [INFO] [cycle=28] [scanner] Workspace scan finished {"discoveredTotal":19,"newlyQueued":0,"pendingTotal":1,"githubNote":"Fetched 4 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:07:42.069Z] [INFO] [cycle=28] [orchestrator] task=hygiene:todo:src/pricing.ts:1 Dispatching Omega team workflow with model gemini:gemini-2.5-flash
[2026-12-22T21:08:12.707Z] [INFO] [cycle=28] [reporter] task=hygiene:todo:src/pricing.ts:1 Omega workflow cycle completed {"workflowStatus":"succeeded"}
[2026-12-22T21:08:12.717Z] [INFO] [cycle=28] [orchestrator] task=hygiene:todo:src/pricing.ts:1 Cycle 28 finished with status=completed
[2026-12-22T21:10:13.187Z] [INFO] [cycle=29] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:10:16.464Z] [INFO] [cycle=29] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:10:16.474Z] [INFO] [cycle=29] [orchestrator] Cycle 29 finished with status=idle
[2026-12-22T21:12:16.935Z] [INFO] [cycle=30] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:12:20.283Z] [INFO] [cycle=30] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:12:20.292Z] [INFO] [cycle=30] [orchestrator] Cycle 30 finished with status=idle
[2026-12-22T21:14:20.764Z] [INFO] [cycle=31] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:14:24.194Z] [INFO] [cycle=31] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:14:24.202Z] [INFO] [cycle=31] [orchestrator] Cycle 31 finished with status=idle
[2026-12-22T21:16:24.658Z] [INFO] [cycle=32] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:16:27.984Z] [INFO] [cycle=32] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:16:27.995Z] [INFO] [cycle=32] [orchestrator] Cycle 32 finished with status=idle
[2026-12-22T21:18:28.467Z] [INFO] [cycle=33] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:18:31.799Z] [INFO] [cycle=33] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:18:31.809Z] [INFO] [cycle=33] [orchestrator] Cycle 33 finished with status=idle
[2026-12-22T21:20:32.270Z] [INFO] [cycle=34] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:20:35.600Z] [INFO] [cycle=34] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:20:35.612Z] [INFO] [cycle=34] [orchestrator] Cycle 34 finished with status=idle
[2026-12-22T21:22:36.079Z] [INFO] [cycle=35] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:22:39.297Z] [INFO] [cycle=35] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:22:39.308Z] [INFO] [cycle=35] [orchestrator] Cycle 35 finished with status=idle
[2026-12-22T21:24:39.768Z] [INFO] [cycle=36] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:24:43.229Z] [INFO] [cycle=36] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:24:43.239Z] [INFO] [cycle=36] [orchestrator] Cycle 36 finished with status=idle
[2026-12-22T21:26:43.700Z] [INFO] [cycle=37] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:26:46.952Z] [INFO] [cycle=37] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:26:46.964Z] [INFO] [cycle=37] [orchestrator] Cycle 37 finished with status=idle
[2026-12-22T21:28:47.412Z] [INFO] [cycle=38] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:28:50.716Z] [INFO] [cycle=38] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:28:50.725Z] [INFO] [cycle=38] [orchestrator] Cycle 38 finished with status=idle
[2026-12-22T21:30:51.178Z] [INFO] [cycle=39] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:30:54.326Z] [INFO] [cycle=39] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:30:54.337Z] [INFO] [cycle=39] [orchestrator] Cycle 39 finished with status=idle
[2026-12-22T21:32:54.776Z] [INFO] [cycle=40] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:32:57.996Z] [INFO] [cycle=40] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:32:58.010Z] [INFO] [cycle=40] [orchestrator] Cycle 40 finished with status=idle
[2026-12-22T21:34:58.459Z] [INFO] [cycle=41] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:35:01.941Z] [INFO] [cycle=41] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:35:01.953Z] [INFO] [cycle=41] [orchestrator] Cycle 41 finished with status=idle
[2026-12-22T21:37:02.413Z] [INFO] [cycle=42] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:37:05.727Z] [INFO] [cycle=42] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:37:05.740Z] [INFO] [cycle=42] [orchestrator] Cycle 42 finished with status=idle
[2026-12-22T21:39:06.191Z] [INFO] [cycle=43] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:39:09.601Z] [INFO] [cycle=43] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:39:09.610Z] [INFO] [cycle=43] [orchestrator] Cycle 43 finished with status=idle
[2026-12-22T21:41:10.085Z] [INFO] [cycle=44] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:41:13.529Z] [INFO] [cycle=44] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:41:13.542Z] [INFO] [cycle=44] [orchestrator] Cycle 44 finished with status=idle
[2026-12-22T21:43:14.004Z] [INFO] [cycle=45] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:43:17.352Z] [INFO] [cycle=45] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:43:17.361Z] [INFO] [cycle=45] [orchestrator] Cycle 45 finished with status=idle
[2026-12-22T21:45:17.826Z] [INFO] [cycle=46] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:45:21.155Z] [INFO] [cycle=46] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:45:21.166Z] [INFO] [cycle=46] [orchestrator] Cycle 46 finished with status=idle
[2026-12-22T21:47:21.631Z] [INFO] [cycle=47] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:47:24.948Z] [INFO] [cycle=47] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:47:24.959Z] [INFO] [cycle=47] [orchestrator] Cycle 47 finished with status=idle
[2026-12-22T21:49:25.423Z] [INFO] [cycle=48] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:49:28.760Z] [INFO] [cycle=48] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:49:28.769Z] [INFO] [cycle=48] [orchestrator] Cycle 48 finished with status=idle
[2026-12-22T21:51:29.200Z] [INFO] [cycle=49] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:51:32.451Z] [INFO] [cycle=49] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:51:32.461Z] [INFO] [cycle=49] [orchestrator] Cycle 49 finished with status=idle
[2026-12-22T21:53:32.925Z] [INFO] [cycle=50] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:53:36.206Z] [INFO] [cycle=50] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:53:36.216Z] [INFO] [cycle=50] [orchestrator] Cycle 50 finished with status=idle
[2026-12-22T21:55:36.666Z] [INFO] [cycle=51] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:55:39.935Z] [INFO] [cycle=51] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:55:39.944Z] [INFO] [cycle=51] [orchestrator] Cycle 51 finished with status=idle
[2026-12-22T21:57:40.404Z] [INFO] [cycle=52] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:57:43.669Z] [INFO] [cycle=52] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:57:43.679Z] [INFO] [cycle=52] [orchestrator] Cycle 52 finished with status=idle
[2026-12-22T21:59:44.138Z] [INFO] [cycle=53] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T21:59:47.441Z] [INFO] [cycle=53] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T21:59:47.454Z] [INFO] [cycle=53] [orchestrator] Cycle 53 finished with status=idle
[2026-12-22T22:01:47.903Z] [INFO] [cycle=54] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:01:51.145Z] [INFO] [cycle=54] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:01:51.157Z] [INFO] [cycle=54] [orchestrator] Cycle 54 finished with status=idle
[2026-12-22T22:03:51.625Z] [INFO] [cycle=55] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:03:55.004Z] [INFO] [cycle=55] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:03:55.014Z] [INFO] [cycle=55] [orchestrator] Cycle 55 finished with status=idle
[2026-12-22T22:05:55.476Z] [INFO] [cycle=56] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:05:58.875Z] [INFO] [cycle=56] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:05:58.884Z] [INFO] [cycle=56] [orchestrator] Cycle 56 finished with status=idle
[2026-12-22T22:07:59.363Z] [INFO] [cycle=57] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:08:02.596Z] [INFO] [cycle=57] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:08:02.605Z] [INFO] [cycle=57] [orchestrator] Cycle 57 finished with status=idle
[2026-12-22T22:10:03.067Z] [INFO] [cycle=58] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:10:06.346Z] [INFO] [cycle=58] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:10:06.357Z] [INFO] [cycle=58] [orchestrator] Cycle 58 finished with status=idle
[2026-12-22T22:12:06.819Z] [INFO] [cycle=59] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:12:10.157Z] [INFO] [cycle=59] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:12:10.166Z] [INFO] [cycle=59] [orchestrator] Cycle 59 finished with status=idle
[2026-12-22T22:14:10.626Z] [INFO] [cycle=60] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:14:13.835Z] [INFO] [cycle=60] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:14:13.844Z] [INFO] [cycle=60] [orchestrator] Cycle 60 finished with status=idle
[2026-12-22T22:16:14.306Z] [INFO] [cycle=61] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:16:17.551Z] [INFO] [cycle=61] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:16:17.561Z] [INFO] [cycle=61] [orchestrator] Cycle 61 finished with status=idle
[2026-12-22T22:18:18.015Z] [INFO] [cycle=62] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:18:21.246Z] [INFO] [cycle=62] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:18:21.257Z] [INFO] [cycle=62] [orchestrator] Cycle 62 finished with status=idle
[2026-12-22T22:20:21.724Z] [INFO] [cycle=63] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:20:25.000Z] [INFO] [cycle=63] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:20:25.010Z] [INFO] [cycle=63] [orchestrator] Cycle 63 finished with status=idle
[2026-12-22T22:22:25.455Z] [INFO] [cycle=64] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:22:28.753Z] [INFO] [cycle=64] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:22:28.763Z] [INFO] [cycle=64] [orchestrator] Cycle 64 finished with status=idle
[2026-12-22T22:24:29.233Z] [INFO] [cycle=65] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:24:32.552Z] [INFO] [cycle=65] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:24:32.560Z] [INFO] [cycle=65] [orchestrator] Cycle 65 finished with status=idle
[2026-12-22T22:26:33.014Z] [INFO] [cycle=66] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:26:36.238Z] [INFO] [cycle=66] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:26:36.248Z] [INFO] [cycle=66] [orchestrator] Cycle 66 finished with status=idle
[2026-12-22T22:28:36.712Z] [INFO] [cycle=67] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:28:39.933Z] [INFO] [cycle=67] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:28:39.942Z] [INFO] [cycle=67] [orchestrator] Cycle 67 finished with status=idle
[2026-12-22T22:30:40.382Z] [INFO] [cycle=68] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:30:43.767Z] [INFO] [cycle=68] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:30:43.784Z] [INFO] [cycle=68] [orchestrator] Cycle 68 finished with status=idle
[2026-12-22T22:32:44.249Z] [INFO] [cycle=69] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:32:47.541Z] [INFO] [cycle=69] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:32:47.552Z] [INFO] [cycle=69] [orchestrator] Cycle 69 finished with status=idle
[2026-12-22T22:34:48.011Z] [INFO] [cycle=70] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:34:51.390Z] [INFO] [cycle=70] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:34:51.401Z] [INFO] [cycle=70] [orchestrator] Cycle 70 finished with status=idle
[2026-12-22T22:36:51.867Z] [INFO] [cycle=71] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:36:55.168Z] [INFO] [cycle=71] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:36:55.180Z] [INFO] [cycle=71] [orchestrator] Cycle 71 finished with status=idle
[2026-12-22T22:38:55.629Z] [INFO] [cycle=72] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:38:58.812Z] [INFO] [cycle=72] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:38:58.824Z] [INFO] [cycle=72] [orchestrator] Cycle 72 finished with status=idle
[2026-12-22T22:40:59.275Z] [INFO] [cycle=73] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:41:02.614Z] [INFO] [cycle=73] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:41:02.626Z] [INFO] [cycle=73] [orchestrator] Cycle 73 finished with status=idle
[2026-12-22T22:43:03.100Z] [INFO] [cycle=74] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:43:06.401Z] [INFO] [cycle=74] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:43:06.413Z] [INFO] [cycle=74] [orchestrator] Cycle 74 finished with status=idle
[2026-12-22T22:45:06.868Z] [INFO] [cycle=75] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:45:10.151Z] [INFO] [cycle=75] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:45:10.163Z] [INFO] [cycle=75] [orchestrator] Cycle 75 finished with status=idle
[2026-12-22T22:47:10.616Z] [INFO] [cycle=76] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:47:13.771Z] [INFO] [cycle=76] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:47:13.782Z] [INFO] [cycle=76] [orchestrator] Cycle 76 finished with status=idle
[2026-12-22T22:49:14.239Z] [INFO] [cycle=77] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:49:17.568Z] [INFO] [cycle=77] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:49:17.578Z] [INFO] [cycle=77] [orchestrator] Cycle 77 finished with status=idle
[2026-12-22T22:51:18.032Z] [INFO] [cycle=78] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:51:21.389Z] [INFO] [cycle=78] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:51:21.399Z] [INFO] [cycle=78] [orchestrator] Cycle 78 finished with status=idle
[2026-12-22T22:53:21.854Z] [INFO] [cycle=79] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:53:25.167Z] [INFO] [cycle=79] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:53:25.177Z] [INFO] [cycle=79] [orchestrator] Cycle 79 finished with status=idle
[2026-12-22T22:55:25.635Z] [INFO] [cycle=80] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:55:29.004Z] [INFO] [cycle=80] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:55:29.013Z] [INFO] [cycle=80] [orchestrator] Cycle 80 finished with status=idle
[2026-12-22T22:57:29.492Z] [INFO] [cycle=81] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:57:32.715Z] [INFO] [cycle=81] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:57:32.723Z] [INFO] [cycle=81] [orchestrator] Cycle 81 finished with status=idle
[2026-12-22T22:59:33.192Z] [INFO] [cycle=82] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T22:59:36.506Z] [INFO] [cycle=82] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T22:59:36.517Z] [INFO] [cycle=82] [orchestrator] Cycle 82 finished with status=idle
[2026-12-22T23:01:36.962Z] [INFO] [cycle=83] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:01:40.193Z] [INFO] [cycle=83] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:01:40.204Z] [INFO] [cycle=83] [orchestrator] Cycle 83 finished with status=idle
[2026-12-22T23:03:40.681Z] [INFO] [cycle=84] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:03:44.032Z] [INFO] [cycle=84] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:03:44.045Z] [INFO] [cycle=84] [orchestrator] Cycle 84 finished with status=idle
[2026-12-22T23:05:44.508Z] [INFO] [cycle=85] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:05:47.788Z] [INFO] [cycle=85] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:05:47.797Z] [INFO] [cycle=85] [orchestrator] Cycle 85 finished with status=idle
[2026-12-22T23:07:48.263Z] [INFO] [cycle=86] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:07:51.501Z] [INFO] [cycle=86] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:07:51.511Z] [INFO] [cycle=86] [orchestrator] Cycle 86 finished with status=idle
[2026-12-22T23:09:51.962Z] [INFO] [cycle=87] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:09:55.302Z] [INFO] [cycle=87] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:09:55.313Z] [INFO] [cycle=87] [orchestrator] Cycle 87 finished with status=idle
[2026-12-22T23:11:55.783Z] [INFO] [cycle=88] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:11:59.119Z] [INFO] [cycle=88] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:11:59.132Z] [INFO] [cycle=88] [orchestrator] Cycle 88 finished with status=idle
[2026-12-22T23:13:59.579Z] [INFO] [cycle=89] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:14:02.935Z] [INFO] [cycle=89] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:14:02.946Z] [INFO] [cycle=89] [orchestrator] Cycle 89 finished with status=idle
[2026-12-22T23:16:03.412Z] [INFO] [cycle=90] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:16:06.661Z] [INFO] [cycle=90] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:16:06.671Z] [INFO] [cycle=90] [orchestrator] Cycle 90 finished with status=idle
[2026-12-22T23:18:07.126Z] [INFO] [cycle=91] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:18:10.413Z] [INFO] [cycle=91] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:18:10.424Z] [INFO] [cycle=91] [orchestrator] Cycle 91 finished with status=idle
[2026-12-22T23:20:10.875Z] [INFO] [cycle=92] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:20:14.214Z] [INFO] [cycle=92] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:20:14.223Z] [INFO] [cycle=92] [orchestrator] Cycle 92 finished with status=idle
[2026-12-22T23:22:14.682Z] [INFO] [cycle=93] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:22:17.923Z] [INFO] [cycle=93] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:22:17.933Z] [INFO] [cycle=93] [orchestrator] Cycle 93 finished with status=idle
[2026-12-22T23:24:18.404Z] [INFO] [cycle=94] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:24:21.676Z] [INFO] [cycle=94] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:24:21.687Z] [INFO] [cycle=94] [orchestrator] Cycle 94 finished with status=idle
[2026-12-22T23:26:22.136Z] [INFO] [cycle=95] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:26:25.527Z] [INFO] [cycle=95] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:26:25.538Z] [INFO] [cycle=95] [orchestrator] Cycle 95 finished with status=idle
[2026-12-22T23:28:25.980Z] [INFO] [cycle=96] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:28:29.217Z] [INFO] [cycle=96] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:28:29.225Z] [INFO] [cycle=96] [orchestrator] Cycle 96 finished with status=idle
[2026-12-22T23:30:29.693Z] [INFO] [cycle=97] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:30:32.900Z] [INFO] [cycle=97] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:30:32.910Z] [INFO] [cycle=97] [orchestrator] Cycle 97 finished with status=idle
[2026-12-22T23:32:33.374Z] [INFO] [cycle=98] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:32:36.684Z] [INFO] [cycle=98] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:32:36.694Z] [INFO] [cycle=98] [orchestrator] Cycle 98 finished with status=idle
[2026-12-22T23:34:37.144Z] [INFO] [cycle=99] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:34:40.330Z] [INFO] [cycle=99] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:34:40.340Z] [INFO] [cycle=99] [orchestrator] Cycle 99 finished with status=idle
[2026-12-22T23:36:40.793Z] [INFO] [cycle=100] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:36:44.127Z] [INFO] [cycle=100] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:36:44.138Z] [INFO] [cycle=100] [orchestrator] Cycle 100 finished with status=idle
[2026-12-22T23:38:44.585Z] [INFO] [cycle=101] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:38:47.883Z] [INFO] [cycle=101] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:38:47.893Z] [INFO] [cycle=101] [orchestrator] Cycle 101 finished with status=idle
[2026-12-22T23:40:48.362Z] [INFO] [cycle=102] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:40:51.545Z] [INFO] [cycle=102] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:40:51.556Z] [INFO] [cycle=102] [orchestrator] Cycle 102 finished with status=idle
[2026-12-22T23:42:52.019Z] [INFO] [cycle=103] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:42:56.033Z] [INFO] [cycle=103] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:42:56.046Z] [INFO] [cycle=103] [orchestrator] Cycle 103 finished with status=idle
[2026-12-22T23:44:56.499Z] [INFO] [cycle=104] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:44:59.838Z] [INFO] [cycle=104] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:44:59.849Z] [INFO] [cycle=104] [orchestrator] Cycle 104 finished with status=idle
[2026-12-22T23:47:00.326Z] [INFO] [cycle=105] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:47:03.750Z] [INFO] [cycle=105] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:47:03.763Z] [INFO] [cycle=105] [orchestrator] Cycle 105 finished with status=idle
[2026-12-22T23:49:04.229Z] [INFO] [cycle=106] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:49:07.447Z] [INFO] [cycle=106] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:49:07.457Z] [INFO] [cycle=106] [orchestrator] Cycle 106 finished with status=idle
[2026-12-22T23:51:07.909Z] [INFO] [cycle=107] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:51:11.380Z] [INFO] [cycle=107] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:51:11.390Z] [INFO] [cycle=107] [orchestrator] Cycle 107 finished with status=idle
[2026-12-22T23:53:11.842Z] [INFO] [cycle=108] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:53:15.137Z] [INFO] [cycle=108] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:53:15.148Z] [INFO] [cycle=108] [orchestrator] Cycle 108 finished with status=idle
[2026-12-22T23:55:15.602Z] [INFO] [cycle=109] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:55:18.802Z] [INFO] [cycle=109] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:55:18.812Z] [INFO] [cycle=109] [orchestrator] Cycle 109 finished with status=idle
[2026-12-22T23:57:19.271Z] [INFO] [cycle=110] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:57:22.655Z] [INFO] [cycle=110] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:57:22.665Z] [INFO] [cycle=110] [orchestrator] Cycle 110 finished with status=idle
[2026-12-22T23:59:23.120Z] [INFO] [cycle=111] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-22T23:59:26.469Z] [INFO] [cycle=111] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-22T23:59:26.482Z] [INFO] [cycle=111] [orchestrator] Cycle 111 finished with status=idle
[2026-12-23T00:01:26.938Z] [INFO] [cycle=112] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:01:30.292Z] [INFO] [cycle=112] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:01:30.302Z] [INFO] [cycle=112] [orchestrator] Cycle 112 finished with status=idle
[2026-12-23T00:03:30.752Z] [INFO] [cycle=113] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:03:34.066Z] [INFO] [cycle=113] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:03:34.074Z] [INFO] [cycle=113] [orchestrator] Cycle 113 finished with status=idle
[2026-12-23T00:05:34.516Z] [INFO] [cycle=114] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:05:37.755Z] [INFO] [cycle=114] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:05:37.766Z] [INFO] [cycle=114] [orchestrator] Cycle 114 finished with status=idle
[2026-12-23T00:07:38.207Z] [INFO] [cycle=115] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:07:41.448Z] [INFO] [cycle=115] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:07:41.458Z] [INFO] [cycle=115] [orchestrator] Cycle 115 finished with status=idle
[2026-12-23T00:09:41.916Z] [INFO] [cycle=116] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:09:45.267Z] [INFO] [cycle=116] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:09:45.278Z] [INFO] [cycle=116] [orchestrator] Cycle 116 finished with status=idle
[2026-12-23T00:11:45.735Z] [INFO] [cycle=117] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:11:48.959Z] [INFO] [cycle=117] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:11:48.970Z] [INFO] [cycle=117] [orchestrator] Cycle 117 finished with status=idle
[2026-12-23T00:13:49.426Z] [INFO] [cycle=118] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:13:52.764Z] [INFO] [cycle=118] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:13:52.776Z] [INFO] [cycle=118] [orchestrator] Cycle 118 finished with status=idle
[2026-12-23T00:15:53.237Z] [INFO] [cycle=119] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:15:56.544Z] [INFO] [cycle=119] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:15:56.555Z] [INFO] [cycle=119] [orchestrator] Cycle 119 finished with status=idle
[2026-12-23T00:17:57.026Z] [INFO] [cycle=120] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:18:00.260Z] [INFO] [cycle=120] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:18:00.272Z] [INFO] [cycle=120] [orchestrator] Cycle 120 finished with status=idle
[2026-12-23T00:20:00.712Z] [INFO] [cycle=121] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:20:04.549Z] [INFO] [cycle=121] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:20:04.561Z] [INFO] [cycle=121] [orchestrator] Cycle 121 finished with status=idle
[2026-12-23T00:22:05.021Z] [INFO] [cycle=122] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:22:08.281Z] [INFO] [cycle=122] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:22:08.292Z] [INFO] [cycle=122] [orchestrator] Cycle 122 finished with status=idle
[2026-12-23T00:24:08.749Z] [INFO] [cycle=123] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:24:12.098Z] [INFO] [cycle=123] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:24:12.108Z] [INFO] [cycle=123] [orchestrator] Cycle 123 finished with status=idle
[2026-12-23T00:26:12.569Z] [INFO] [cycle=124] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:26:15.790Z] [INFO] [cycle=124] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:26:15.802Z] [INFO] [cycle=124] [orchestrator] Cycle 124 finished with status=idle
[2026-12-23T00:28:16.264Z] [INFO] [cycle=125] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:28:19.478Z] [INFO] [cycle=125] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:28:19.488Z] [INFO] [cycle=125] [orchestrator] Cycle 125 finished with status=idle
[2026-12-23T00:30:19.947Z] [INFO] [cycle=126] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:30:23.176Z] [INFO] [cycle=126] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:30:23.189Z] [INFO] [cycle=126] [orchestrator] Cycle 126 finished with status=idle
[2026-12-23T00:32:23.656Z] [INFO] [cycle=127] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:32:26.879Z] [INFO] [cycle=127] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:32:26.889Z] [INFO] [cycle=127] [orchestrator] Cycle 127 finished with status=idle
[2026-12-23T00:34:27.340Z] [INFO] [cycle=128] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:34:30.696Z] [INFO] [cycle=128] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:34:30.706Z] [INFO] [cycle=128] [orchestrator] Cycle 128 finished with status=idle
[2026-12-23T00:36:31.184Z] [INFO] [cycle=129] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:36:34.494Z] [INFO] [cycle=129] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:36:34.502Z] [INFO] [cycle=129] [orchestrator] Cycle 129 finished with status=idle
[2026-12-23T00:38:34.959Z] [INFO] [cycle=130] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:38:38.175Z] [INFO] [cycle=130] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:38:38.186Z] [INFO] [cycle=130] [orchestrator] Cycle 130 finished with status=idle
[2026-12-23T00:40:38.646Z] [INFO] [cycle=131] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:40:41.886Z] [INFO] [cycle=131] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:40:41.895Z] [INFO] [cycle=131] [orchestrator] Cycle 131 finished with status=idle
[2026-12-23T00:42:42.349Z] [INFO] [cycle=132] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:42:45.577Z] [INFO] [cycle=132] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:42:45.587Z] [INFO] [cycle=132] [orchestrator] Cycle 132 finished with status=idle
[2026-12-23T00:44:46.035Z] [INFO] [cycle=133] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:44:49.366Z] [INFO] [cycle=133] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:44:49.376Z] [INFO] [cycle=133] [orchestrator] Cycle 133 finished with status=idle
[2026-12-23T00:46:49.823Z] [INFO] [cycle=134] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:46:53.193Z] [INFO] [cycle=134] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:46:53.204Z] [INFO] [cycle=134] [orchestrator] Cycle 134 finished with status=idle
[2026-12-23T00:48:53.662Z] [INFO] [cycle=135] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:48:57.010Z] [INFO] [cycle=135] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:48:57.020Z] [INFO] [cycle=135] [orchestrator] Cycle 135 finished with status=idle
[2026-12-23T00:50:57.481Z] [INFO] [cycle=136] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:51:00.867Z] [INFO] [cycle=136] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:51:00.879Z] [INFO] [cycle=136] [orchestrator] Cycle 136 finished with status=idle
[2026-12-23T00:53:01.342Z] [INFO] [cycle=137] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:53:04.708Z] [INFO] [cycle=137] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:53:04.719Z] [INFO] [cycle=137] [orchestrator] Cycle 137 finished with status=idle
[2026-12-23T00:55:05.195Z] [INFO] [cycle=138] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:55:08.511Z] [INFO] [cycle=138] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:55:08.518Z] [INFO] [cycle=138] [orchestrator] Cycle 138 finished with status=idle
[2026-12-23T00:57:08.979Z] [INFO] [cycle=139] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:57:12.314Z] [INFO] [cycle=139] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:57:12.325Z] [INFO] [cycle=139] [orchestrator] Cycle 139 finished with status=idle
[2026-12-23T00:59:12.768Z] [INFO] [cycle=140] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T00:59:16.018Z] [INFO] [cycle=140] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T00:59:16.028Z] [INFO] [cycle=140] [orchestrator] Cycle 140 finished with status=idle
[2026-12-23T01:01:16.489Z] [INFO] [cycle=141] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:01:19.808Z] [INFO] [cycle=141] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:01:19.819Z] [INFO] [cycle=141] [orchestrator] Cycle 141 finished with status=idle
[2026-12-23T01:03:20.277Z] [INFO] [cycle=142] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:03:23.527Z] [INFO] [cycle=142] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:03:23.539Z] [INFO] [cycle=142] [orchestrator] Cycle 142 finished with status=idle
[2026-12-23T01:05:23.996Z] [INFO] [cycle=143] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:05:27.211Z] [INFO] [cycle=143] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:05:27.222Z] [INFO] [cycle=143] [orchestrator] Cycle 143 finished with status=idle
[2026-12-23T01:07:27.676Z] [INFO] [cycle=144] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:07:31.024Z] [INFO] [cycle=144] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:07:31.032Z] [INFO] [cycle=144] [orchestrator] Cycle 144 finished with status=idle
[2026-12-23T01:09:31.476Z] [INFO] [cycle=145] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:09:34.931Z] [INFO] [cycle=145] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:09:34.941Z] [INFO] [cycle=145] [orchestrator] Cycle 145 finished with status=idle
[2026-12-23T01:11:35.393Z] [INFO] [cycle=146] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:11:38.831Z] [INFO] [cycle=146] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:11:38.843Z] [INFO] [cycle=146] [orchestrator] Cycle 146 finished with status=idle
[2026-12-23T01:13:39.302Z] [INFO] [cycle=147] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:13:42.533Z] [INFO] [cycle=147] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:13:42.544Z] [INFO] [cycle=147] [orchestrator] Cycle 147 finished with status=idle
[2026-12-23T01:15:43.002Z] [INFO] [cycle=148] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:15:46.324Z] [INFO] [cycle=148] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:15:46.335Z] [INFO] [cycle=148] [orchestrator] Cycle 148 finished with status=idle
[2026-12-23T01:17:46.798Z] [INFO] [cycle=149] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:17:50.236Z] [INFO] [cycle=149] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:17:50.247Z] [INFO] [cycle=149] [orchestrator] Cycle 149 finished with status=idle
[2026-12-23T01:19:50.709Z] [INFO] [cycle=150] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:19:54.002Z] [INFO] [cycle=150] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:19:54.013Z] [INFO] [cycle=150] [orchestrator] Cycle 150 finished with status=idle
[2026-12-23T01:21:54.476Z] [INFO] [cycle=151] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:21:57.957Z] [INFO] [cycle=151] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:21:57.965Z] [INFO] [cycle=151] [orchestrator] Cycle 151 finished with status=idle
[2026-12-23T01:23:58.413Z] [INFO] [cycle=152] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:24:01.665Z] [INFO] [cycle=152] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:24:01.676Z] [INFO] [cycle=152] [orchestrator] Cycle 152 finished with status=idle
[2026-12-23T01:26:02.136Z] [INFO] [cycle=153] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:26:05.301Z] [INFO] [cycle=153] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:26:05.311Z] [INFO] [cycle=153] [orchestrator] Cycle 153 finished with status=idle
[2026-12-23T01:28:05.744Z] [INFO] [cycle=154] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:28:09.044Z] [INFO] [cycle=154] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:28:09.055Z] [INFO] [cycle=154] [orchestrator] Cycle 154 finished with status=idle
[2026-12-23T01:30:09.522Z] [INFO] [cycle=155] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:30:12.737Z] [INFO] [cycle=155] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:30:12.748Z] [INFO] [cycle=155] [orchestrator] Cycle 155 finished with status=idle
[2026-12-23T01:32:13.192Z] [INFO] [cycle=156] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:32:17.997Z] [INFO] [cycle=156] [scanner] Workspace scan finished {"discoveredTotal":15,"newlyQueued":0,"pendingTotal":0,"githubNote":"GitHub issues fetch failed: GitHub issues API failed (503 )","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:32:18.008Z] [INFO] [cycle=156] [orchestrator] Cycle 156 finished with status=idle
[2026-12-23T01:34:18.461Z] [INFO] [cycle=157] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:34:21.793Z] [INFO] [cycle=157] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:34:21.802Z] [INFO] [cycle=157] [orchestrator] Cycle 157 finished with status=idle
[2026-12-23T01:36:22.258Z] [INFO] [cycle=158] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:36:25.395Z] [INFO] [cycle=158] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:36:25.404Z] [INFO] [cycle=158] [orchestrator] Cycle 158 finished with status=idle
[2026-12-23T01:38:25.860Z] [INFO] [cycle=159] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:38:29.084Z] [INFO] [cycle=159] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:38:29.095Z] [INFO] [cycle=159] [orchestrator] Cycle 159 finished with status=idle
[2026-12-23T01:40:29.535Z] [INFO] [cycle=160] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:40:32.765Z] [INFO] [cycle=160] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:40:32.776Z] [INFO] [cycle=160] [orchestrator] Cycle 160 finished with status=idle
[2026-12-23T01:42:33.221Z] [INFO] [cycle=161] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:42:36.529Z] [INFO] [cycle=161] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:42:36.540Z] [INFO] [cycle=161] [orchestrator] Cycle 161 finished with status=idle
[2026-12-23T01:44:37.004Z] [INFO] [cycle=162] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:44:40.328Z] [INFO] [cycle=162] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:44:40.338Z] [INFO] [cycle=162] [orchestrator] Cycle 162 finished with status=idle
[2026-12-23T01:46:40.788Z] [INFO] [cycle=163] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:46:44.089Z] [INFO] [cycle=163] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:46:44.099Z] [INFO] [cycle=163] [orchestrator] Cycle 163 finished with status=idle
[2026-12-23T01:48:44.566Z] [INFO] [cycle=164] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:48:47.755Z] [INFO] [cycle=164] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:48:47.767Z] [INFO] [cycle=164] [orchestrator] Cycle 164 finished with status=idle
[2026-12-23T01:50:48.224Z] [INFO] [cycle=165] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:50:51.615Z] [INFO] [cycle=165] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:50:51.626Z] [INFO] [cycle=165] [orchestrator] Cycle 165 finished with status=idle
[2026-12-23T01:52:52.094Z] [INFO] [cycle=166] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:52:55.285Z] [INFO] [cycle=166] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:52:55.295Z] [INFO] [cycle=166] [orchestrator] Cycle 166 finished with status=idle
[2026-12-23T01:54:55.763Z] [INFO] [cycle=167] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:54:58.999Z] [INFO] [cycle=167] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:54:59.010Z] [INFO] [cycle=167] [orchestrator] Cycle 167 finished with status=idle
[2026-12-23T01:56:59.473Z] [INFO] [cycle=168] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:57:02.816Z] [INFO] [cycle=168] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:57:02.827Z] [INFO] [cycle=168] [orchestrator] Cycle 168 finished with status=idle
[2026-12-23T01:59:03.285Z] [INFO] [cycle=169] [scanner] Scanning target workspace /Users/rohanranjanprasad/Desktop/night_shift/workspaces/rohanranjan0902__demo-buggy-shop
[2026-12-23T01:59:06.603Z] [INFO] [cycle=169] [scanner] Workspace scan finished {"discoveredTotal":18,"newlyQueued":0,"pendingTotal":0,"githubNote":"Fetched 3 open GitHub issue(s).","sonarNote":"Skipped SonarQube project \"rohanranjan0902_night_shift\" (tracks a different repo than https://github.com/rohanranjan0902/demo-buggy-shop)."}
[2026-12-23T01:59:06.612Z] [INFO] [cycle=169] [orchestrator] Cycle 169 finished with status=idle
[2026-12-23T02:00:12.207Z] [INFO] [cycle=169] [orchestrator] Reached 6h shift duration; wrapping up shift.
[2026-12-23T02:00:12.230Z] [INFO] [cycle=169] [reporter] Morning Report generated at /Users/rohanranjanprasad/Desktop/night_shift/reports/morning-report-shift-2026-12-22T20-00-11.md (latest: /Users/rohanranjanprasad/Desktop/night_shift/reports/latest-morning-report.md)
[2026-12-23T02:00:12.778Z] [WARN] [cycle=169] [reporter] Notification [discord] failed: Discord HTTP 400: {"embeds": ["Embed size exceeds maximum size of 6000"]}
```

## Your 2-Minute Morning Checklist

1. Open the project and review the overnight changes before merging.
2. Confirm SonarQube Cloud Quality Gate is **OK** on `main`.
3. Check the 2 item(s) under *What Went Wrong* above—we left the code untouched where fixes didn't pass tests.
