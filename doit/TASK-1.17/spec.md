# Spec: TASK-1.17 — Make the Advanced feedback chart grid fit on CI and stop the levels drill test timing out

Status: READY (approved 2026-12-07)
Task: TASK-1.17 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-047.3 (fix after TASK-6.4, doc-71) · Dream: limit-flash

## 1. Summary
Main CI run 47833144747 failed in two places after TASK-6.4 merged. (1) The layout sweep state "Advanced drill
feedback with chart grid, deck progress, End deck and level 6 unlocked, longest line" measures 673 > 667 at
375×667 in all 6 projects. (2) The 50-card loop in `src/ui/AdvancedDrill.levels.test.tsx` took 5,902 ms against
vitest's 5,000 ms default. The fix tightens three compact-grid CSS values so that the grid is exactly 20 px shorter,
adds a sweep assertion that measures the 8 px spare on CI, and adds a bare `}, 30_000);` closer to the slow test.

## 2. Scope
- In scope:
  - `src/ui/app.css`, compact grid only (Q-1 recommended): `.chart-grid-compact` `margin-top` 8px → 4px,
    caption `margin-bottom` 4px → 2px, `th`/`td` `line-height` 14px → 13px. Also fix the comment above it ("13 px rows").
  - `e2e/layout-sweep.spec.ts`: inside the TASK-6.4 state's `check` (the entry at `:1547-1631`), add a spare check
    before the final `expectInView` call at `:1629`. This is additive: no line is removed or changed.
  - `src/ui/AdvancedDrill.levels.test.tsx`: a comment above `:129` and the closer at `:151`, `});` → `}, 30_000);`.
    The file is LOCKED by **TASK-5.7** (`doit/TASK-5.7/state.json` `locked_tests`). The task text names TASK-5.6,
    but that task does not lock this file. Before the build, the orchestrator runs
    `python3 /Users/gregwhite/.claude/skills/doit/scripts/doit.py unlock TASK-5.7 src/ui/AdvancedDrill.levels.test.tsx --reason "TASK-1.17: add the 30_000 timeout to the 50-card loop test (5,902 ms on CI run 47833144747); no assertion changed"`.
    The builder does not unlock it.
  - `README.md:172`: "14 px rows" → "13 px rows".
- Not doing:
  - Hiding the caption, shrinking the level notice, or any change to `ChartGrid.tsx`, `AdvancedDrill.tsx`,
    `Feedback.tsx` or the non-compact `.chart-grid` rules (Chart screen unchanged).
  - Changing any existing assertion, the drill-card fit helper, fonts, CI, the Playwright image or vitest config.
  - Adding timeouts to other heavy tests (listed in §3; none failed).
  - Editing `src/ui/AdvancedDrill.chart.acceptance.test.tsx` (locked by TASK-6.4).
- Scope budget: files=4, lines=30

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The spare is measured as `#app-root`'s `getBoundingClientRect().bottom` at 375×667. That is the content bottom including the 16 px padding, the same measure TASK-6.4 §3 used (643 on macOS). Threshold: `≤ 659` (667 − 8). | yes | `scrollHeight` cannot show spare: it equals `clientHeight` whenever content fits. | A separate new sweep state (duplicates the page). |
| A-2 | The comment above the levels test reads `// 30_000 ms: took 5,902 ms under coverage on CI (run 47833144747), over the 5,000 ms default.` | yes | Precedent TASK-1.16 A-2. | No comment. |

## 3. Current system
- CI e2e runs `npm run e2e` (= `playwright test`, `package.json:19`) in the container
  `mcr.microsoft.com/playwright:v1.65.1-noble`, `--user 1001` (`.github/workflows/ci.yml:51-55`). Unit tests run
  `npm test` on `ubuntu-24.04` (`ci.yml:35-48`). Docker is not available locally.
- `expectDrillCardFits` (`e2e/support/layout.ts:94-119`) fails when `scrollHeight > clientHeight` at 375×667 and at
  the project viewport. All 6 projects therefore report the 375×667 failure. The 390×844 and 1280×800 project
  heights leave over 130 px of room.
- Compact grid CSS today: `src/ui/app.css:596-610`. A 1 px collapsed white border makes each of the 14 rows
  (header + 13) 1 px taller than its line height. No test reads these three values. The only CSS-parsing
  assertions are on `.chart-grid td[data-highlight]` (`src/ui/AdvancedDrill.chart.acceptance.test.tsx:159-166`) and
  the action backgrounds (`src/ui/Chart.acceptance.test.tsx:190-205`). Both are untouched.
- **Measurements.** I ran a scratch Playwright script that renders the exact page of the failing state at 375×667, in
  Chromium and WebKit (identical results). For the CI fonts I swapped `system-ui` for DejaVu Sans 2.37, which the
  Linux container uses. The emulation gives 670 against CI's real 673, so it reads 3 px low.
  The main CI growth comes from the longest reason wrapping to 3 lines (36 → 57 px).
  | Variant (content bottom, px of 667) | macOS fonts | DejaVu emulation | CI estimate |
  |---|---|---|---|
  | Today | 643 | 670 | **673** (measured) |
  | **Recommended (Q-1 A): rows 13px, margin-top 4px, caption margin 2px** | 623 | 650 | **653** (14 spare) |
  | Caption visually hidden (Q-1 B) | 621 | 647 | 650 |
  | Rows 12px (Q-1 C) | 615 | 642 | 645 |
  | Notice 0.75rem only (Q-1 D) | 622 | 660 | 663 (too little) |
  The recommended saving is exactly 20 px in any font: 14 rows × 1 px plus 4 + 2 px of margin. All three values are
  fixed px, so the CI estimate is 673 − 20 = 653, which does not depend on the emulation. At 390 wide, the emulated
  value is 631. At 1280 wide (640 px column), it is 612. At 320 wide (no fit check), it is 690 against today's 710.
  Horizontal clipping does not change, because only vertical values change.
- The five lesson-practice feedback sweep states use the same compact grid, so they only get shorter.
- The levels test (`src/ui/AdvancedDrill.levels.test.tsx:129-151`) mounts 100 drill screens: 2 loops of 50 at
  `:130` and `:144`. It measured 5,902 ms on CI. Precedent for the bare closer: `src/ui/AdvancedDrill.raise.test.tsx:101`,
  `src/ui/deck-drill.test.tsx:298`.
- Other tests that render 20 or more drill screens and have no timeout (CI run 47833144747 timings):
  `AdvancedDrill.blind-defence.test.tsx:42` (100 cards, 930 ms), `AdvancedDrill.reraise.test.tsx:69` (100, 893 ms),
  `AdvancedDrill.limpers.test.tsx:58` (50, 551 ms), `BasicDrill.test.tsx:63` (20+, 386 ms),
  `AdvancedDrill.test.tsx:186` (20, 168 ms), `AdvancedDrill.actions.test.tsx:210` (20, 145 ms), and
  `AdvancedDrill.levels.test.tsx:153` (20 gated deals, 1,829 ms). All are at least 2.7× under the limit. These are
  reported as scope concerns, not fixed here.
- Existing code to reuse:
  - The 320 px viewport save/restore pattern in the same `check` (`e2e/layout-sweep.spec.ts:1615-1627`) → the spare check.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | How to win back the space. See Q-1. | See Q-1 | User-visible layout | yes | open (Q-1) |
| D-2 | Prove the 8 px spare with an assertion that runs in CI's sweep, rather than by reading logs. | Manual log reading; a `console.log` | AC#1 says "measured on CI". An assertion keeps it measured on every future push. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/app.css` — the three compact values and their comment (Q-1)
- `e2e/layout-sweep.spec.ts` — additive spare check in the TASK-6.4 chart-grid state's `check`
- `src/ui/AdvancedDrill.levels.test.tsx` — comment above `:129` and the `}, 30_000);` closer at `:151`
- `README.md` — "14 px rows" → "13 px rows" at line 172

### Components, interfaces and data
- Spare check, inserted before `await expectInView(page, '.feedback-continue', name);` at `:1629`, following the 320 px pattern:
  ```ts
  // TASK-1.17: at least 8 px to spare at 375 x 667, so CI fonts (Linux container) fit too.
  const before = page.viewportSize();
  try {
    await page.setViewportSize({ width: 375, height: 667 });
    const bottom = await page.evaluate(() => document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity);
    expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
  } finally {
    if (before) await page.setViewportSize(before);
  }
  ```
  Formatting follows Prettier.

### Rules and algorithms
- New content bottom = old − 20 px at every width. Expected values: 623 on macOS and 653 on CI.

### Error handling and configuration
- None. A run longer than 30 s still fails with vitest's timeout error.

## 6. Behaviour specification

### SPEC-01: Tallest chart-grid feedback fits CI's 375×667 with at least 8 px to spare
- Verifies: AC#1, AC#4
- Behaviour: Given the pushed branch, When CI's e2e job runs the sweep state "Advanced drill feedback with chart
  grid, deck progress, End deck and level 6 unlocked, longest line" in all 6 projects, Then `expectDrillCardFits` passes
  (no vertical scroll at 375×667 or at the project viewport), and the new check finds `#app-root` bottom ≤ 659 at
  375×667. The expected value is 653. Locally (macOS) the same test passes with about 623.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "chart grid"` locally, then CI-only proof: the e2e job of the pushed branch's CI run is green

### SPEC-02: Compact grid CSS is the Q-1 layout and nothing else moved
- Verifies: AC#1, AC#2
- Behaviour: Given `src/ui/app.css`, When diffed against main, Then the only changed declarations are in
  `.chart-grid-compact` (`margin-top: 4px`), `.chart-grid-compact caption` (`margin-bottom: 2px`), and
  `.chart-grid-compact th, .chart-grid-compact td` (`line-height: 13px`), plus the comment above them.
- Verification: command `git diff main -U0 -- src/ui/app.css | grep -E '^[-+][^-+]'` (expect 4 `-` and 4 `+` lines: comment, margin-top, margin-bottom, line-height)

### SPEC-03: TASK-6.4 grid behaviour unchanged
- Verifies: AC#2
- Behaviour: Given the fix, When the locked TASK-6.4 acceptance file and the `ChartGrid` unit file run, Then all pass
  unchanged: 169 cells, one cell with `data-highlight`, named "…, your hand", 3 px inset outline. Neither file
  appears in `git diff main`. The sweep's existing assertions for the state (caption, 169 cells, AKo highlight,
  outline styles, no clipping at 320, Continue in view) still pass.
- Verification: acceptance `src/ui/AdvancedDrill.chart.acceptance.test.tsx::the highlighted cell is named your hand and outlined` (whole file via `npx vitest run src/ui/AdvancedDrill.chart.acceptance.test.tsx src/ui/ChartGrid.test.tsx`)

### SPEC-04: The 50-card levels test has the bare 30_000 closer and nothing else changed
- Verifies: AC#3
- Behaviour: Given `src/ui/AdvancedDrill.levels.test.tsx`, When diffed against main, Then the removed lines are
  exactly one `});` (old `:151`), and the added lines are exactly the A-2 comment directly above the `it(` and
  `}, 30_000);`. No `expect`, loop bound, seed or test name changes. The TASK-5.7 unlock is in its state history.
- Verification: command `git diff main -U0 -- src/ui/AdvancedDrill.levels.test.tsx | grep -E '^[-+][^-+]'` (expect `-});`, the comment, and `+}, 30_000);`)

### SPEC-05: Quality gates and green CI
- Verifies: AC#3, AC#4
- Behaviour: Given the change, When the full suite, lint, typecheck and e2e run locally, Then all pass with 0
  warnings. When the branch is pushed, Then every CI job (Lint and typecheck, Unit tests with coverage, E2E) is green,
  and the levels test passes under 30,000 ms. After the merge, main's CI is green. The orchestrator proves this by
  watching the CI run.
- Verification: command `npm test && npm run lint && npm run typecheck && npx playwright test`, then CI-only proof: the pushed branch's CI run and main's post-merge run are green

### SPEC-06: README matches the CSS
- Verifies: AC#2
- Behaviour: Given README, When read, Then the feedback-grid paragraph says "13 px rows" and no longer says "14 px rows".
- Verification: command `grep -c "13 px rows" README.md && ! grep -q "14 px rows" README.md`

## 7. Edge cases
- Other fonts or runners: the 20 px saving does not depend on the font (§3). The spare check fails loudly if a later
  change eats the margin.
- 390×844 and 1280×800 projects: they measure 631 and 612 in the emulation, well inside their own viewports and 375×667.
- 320 px: the page is 690 px tall and there is no fit check, as in TASK-6.4. The horizontal check is unaffected.
- Outline in a 13 px row: the 3 px inset outline leaves a 7 px interior. The 12 px bold letter is unclipped
  horizontally (sweep check (c)).
- Empty input, invalid input, concurrency, storage, permissions: N/A (CSS and test-timing only).

## 8. Security considerations
N/A. CSS and tests only. No input, dependency, secret or randomness.

## 9. Non-functional
- Fit: 653 of 667 on CI (14 px spare, ≥ 8 required), 623 on macOS.
- The levels test limit rises to 30,000 ms, about 5× the 5,902 ms CI run.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Advanced drill → answer a card at 375×667
- New tests: the spare check in `e2e/layout-sweep.spec.ts` → SPEC-01. No new test files.
- Locked files: `src/ui/AdvancedDrill.levels.test.tsx` (TASK-5.7, orchestrator unlock, SPEC-04).
  `e2e/layout-sweep.spec.ts` gets an additive edit only (as TASK-6.4 did), and no assertion is removed.
- Judge scenario: run the gates and `npx playwright test e2e/layout-sweep.spec.ts -g "chart grid"`. Answer an
  Advanced card in `npm run dev` at 375×667: the grid has its caption, 13 visibly tighter rows and one outlined
  cell, with no scroll. Then confirm that the pushed branch's CI run is green in every job.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-1.17/qa.md`.
