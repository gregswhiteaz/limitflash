# Spec: TASK-8.2 — See a chart cell's details

Status: READY (approved 2026-12-07)
Task: TASK-8.2 · Parent/epic: TASK-8 (Browse the chart) · Requirements: REQ-029.3, REQ-005.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
On the Chart screen, a tap or a keyboard Enter on a grid cell selects that hand. A details panel then shows the
hand, the action in words, the alternative answer (if any) and the hand's Basic tier. The values come from the
existing chart answer rules (`chartAnswer`) and tier rules (`tierOf`), so the panel always matches the grid letter
and the drills. The compact grid in the Advanced feedback stays non-interactive.

## 2. Scope
- In scope: making Chart-screen cells selectable (pointer and keyboard), the details panel, a pure
  `cellDetails` function, a selected-cell mark, one additive layout-sweep state (the REQ-029 fit criterion "open
  CO limpers, tap 22"), the touch-target decision for chart cells (Q-1), and README.
- Not doing: the justification text (TASK-8.3), the Tiers view (TASK-8.4), tier definitions in the panel,
  remembering the selection across visits (Chart opens at UTG unopened with nothing selected every visit),
  any change to the compact feedback grid or its tests, new e2e spec files, and URL or hash state.
- Scope budget: files=10, lines=520

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Moving focus inside the grid never selects. Only Enter, Space or a click selects. | yes | AC#4 separates "moves focus to 22" from "presses Enter". | Select on focus. |
| A-2 | The selected cell gets an inset 3 px dark ring (`box-shadow: inset 0 0 0 3px #14171c`). The focused cell gets a 3 px `outline` (`:focus-visible`, `#1a5fb4`, offset -3px), so the two marks can show at the same time. The selected cell also has `aria-selected="true"`. | yes | Shape, not colour alone (REQ-046.2). This mirrors the TASK-6.4 highlight outline (`src/ui/app.css:591-594`). | Reuse `data-highlight`. |
| A-3 | The panel reserves 4 text lines (`line-height: 1.5rem; min-height: 6rem`), so the grid does not move when the first cell is selected. The sweep proves this in CI (SPEC-08). | yes | A tap shifting the grid under the finger is a mis-tap risk. | Accept a one-time shift. |
| A-4 | The grid's tab stop (active cell) starts at AA on every spot. A selected cell becomes the active cell. | yes | First cell in reading order (WAI-ARIA grid pattern). | Last selected. |

## 3. Current system
- `src/ui/Chart.tsx:8-52`: the screen. It holds `spot` state and the Seat and Situation selects (`switchSeat`,
  `situationsFor`), then the legend `<p>` and `<ChartGrid spot={spot} />`.
- `src/ui/ChartGrid.tsx:11-67`: the native `<table>`. Each body `<td data-hand data-action data-borderline
  data-highlight>` holds `.chart-hand`, the aria-hidden `.chart-letter` and `.visually-hidden` with the action
  text. `compact` and `highlight` are used only by `AdvancedDrill.tsx:127`, and the sweep renders them too
  (`e2e/layout-sweep.spec.ts:1578`).
- `src/core/chart/chart-grid.ts:28-44`: `chartGrid` builds `GridCell` (answer, letter, borderline, text).
- `src/core/answer/answer.ts:52-57`: `chartAnswer(spot, cell)` gives `{answer, alternative|null}`. It maps BB-limpers
  fold/call to `check` and collapses an alternative that equals the answer. `ANSWER_NAMES` is at `:10`.
- `src/core/tier/tier.ts:58-70`: `tierOf(hand)`. `TIER_NAMES` is at `:10`. Tier does not depend on the spot.
- AC values checked against the data. `src/core/chart/full-ring.expected.tsv`: CO limpers 22 call/none, K9s
  fold/borderline/call, AA raise/none; BB limpers 72o call/none, which shows as Check. `src/core/tier/full-ring.tiers.tsv`:
  22 speculative, K9s playable, 72o trash, AA premium. All five ACs agree with the data.
- Layout sweep: `SWEEP_STATES` at `e2e/layout-sweep.spec.ts:528`. The shared loop is at `:1647-1663`. It runs
  axe, origin, `expectTouchTargets`, no-horizontal-scroll at 320–1440 and the state's `check`. The existing state
  "Chart CO limpers" is at `:1465-1512`.
- `expectTouchTargets` (`e2e/support/layout.ts:61-89`) measures `INTERACTIVE_SELECTOR` (`:7-22`). That selector
  includes `button` and `[tabindex]:not([tabindex="-1"])`.
- Cell width: `#app-root` has `max-width: 640px; padding: 16px` (`src/ui/app.css:19-25`). The grid is 14 columns
  at `width:100%` (`:539-545`). So a cell is about 20.6 px wide at 320 and at most about 43.4 px at ≥ 672. **No
  chart cell can reach 44 px wide at any sweep width.** Q-1 covers this.
- Tests: `npm test` (vitest, happy-dom per file). UI tests mount with `createRoot` and `act` (pattern in
  `src/ui/Chart.acceptance.test.tsx:20-66`). Heavy loops end with `}, 30_000);`.
- Existing code to reuse:
  - `chartCell` + `chartAnswer` + `ANSWER_NAMES` → action and alternative words (do not re-derive the BB rule)
  - `tierOf` + `TIER_NAMES` → tier word
  - `Chart.acceptance.test.tsx` helpers (`mount`, `choose`, `pick`, `cellOf`) → copy them into the new test file
    (test files don't import each other in this repo)
  - `expectInView` (`e2e/support/layout.ts`) → the panel at 320–1440

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Interaction is opt-in through new `ChartGrid` props `onSelect`/`selected`. Without `onSelect` the markup is byte-identical to today (no role, no tabindex, no handlers). | A separate interactive grid component | The compact feedback grid must stay non-interactive. One component keeps the cell markup in one place. | no | n/a |
| D-2 | Keyboard and ARIA pattern. Approved by Q-2 (auto-accepted, recommended) | | | yes | user (Q-2) |
| D-3 | Touch targets for chart cells. Approved by Q-1 (auto-accepted, recommended) | | | yes | user (Q-1) |
| D-4 | Panel placement and text. Approved by Q-3 (auto-accepted, recommended) | | | yes | user (Q-3, Q-4) |
| D-5 | Seat or situation change. Approved by Q-5 (auto-accepted, recommended) | | | yes | user (Q-5) |
| D-6 | No new e2e spec. The REQ-029 fit criterion runs as one additive sweep state that presses Enter on 22 (`press('Enter')`, as other sweep states do). Behaviour detail is tested in happy-dom. | A chart e2e journey | Lean CI rule. The sweep state already opens the real app in Chromium and WebKit. | no | n/a |
| D-7 | No existing locked assertion changes. The cell content (`.chart-hand`, aria-hidden letter, `.visually-hidden`) stays inside the same `<td>`, so `spokenText(td)`, `cellOf`, `letterOf`, the `tbody td` counts and `.visually-hidden` text in the TASK-8.1 locked `Chart.acceptance.test.tsx` all hold. The compact path is unchanged, so `AdvancedDrill.chart.acceptance.test.tsx` (locked TASK-6.4 / TASK-1.17) holds. Re-pins: **none**. | | The builder must not edit either locked file. If one fails, that is a bug in the build, not a reason to re-pin. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/chart/chart-grid.ts` — `cellDetails`
- `src/core/chart/chart-grid.test.ts` — unit tests for `cellDetails`
- `src/ui/ChartGrid.tsx` — opt-in selectable mode
- `src/ui/ChartGrid.test.tsx` — compact stays inert; keyboard movement rules
- `src/ui/Chart.tsx` — selection state and details panel
- `src/ui/Chart.details.acceptance.test.tsx` — new: AC#1–5 and seat change
- `src/ui/app.css` — panel, focus and selected styles
- `e2e/support/layout.ts` — chart-cell touch-target rule per Q-1
- `e2e/layout-sweep.spec.ts` — additive state "Chart CO limpers with 22 details", plus one additive probe for the Q-1 rule
- `README.md` — Chart paragraph

### Components, interfaces and data
- `cellDetails(chart: Chart, spot: SpotId, hand: HandClass): CellDetails` in `chart-grid.ts`, where
  `CellDetails = { hand; answer: Answer; alternative: Answer | null; tier: Tier }`. It is
  `chartAnswer(spot, chartCell(...))` plus `tierOf(hand, chart)`. It throws chartCell's RangeError for an unknown
  hand. `chart-grid.ts` → `tier.ts` creates no import cycle, because `tier.ts` imports only `chart.ts` and `full-ring.ts`.
- `ChartGrid` new props: `selected?: HandClass` and `onSelect?: (hand: HandClass) => void`. When `onSelect` is
  set, the grid becomes selectable (rules below). `compact` and `highlight` are unchanged.
- `Chart`: adds `selected: HandClass | null` state (initially `null`) and renders the panel (Q-3 placement, Q-4
  text) as `<section className="chart-details" aria-label="Cell details" aria-live="polite">`.

### Rules and algorithms
- Selecting: a click on a body cell, or Enter or Space on the focused cell, calls `onSelect(hand)`. Space does not
  scroll the page (`preventDefault`).
- Keyboard (if Q-2 = roving grid): `<table role="grid">`. Exactly one body `<td>` has `tabIndex=0` (the active cell). The other 168 have `-1`.
  Arrow keys move the active cell one step, stop at the edges and move focus to it. Home and End go to the start
  and end of the row. Ctrl+Home goes to AA and Ctrl+End goes to 22. A click or focus on a cell makes it active. Example:
  active AA, Ctrl+End → focus on 22, still not selected (A-1); Enter → details for 22.
- Details for CO limpers: 22 → 22 / Call / none / Speculative. K9s → K9s / Fold / Call / Playable. AA → AA / Raise
  / none / Premium. BB limpers 72o → 72o / Check / none / Trash.

### Error handling and configuration
- None. Hands come from the grid itself, so an unknown hand can't reach `cellDetails` from the UI.

## 6. Behaviour specification

### SPEC-01: cellDetails gives action, alternative and tier from the chart
- Verifies: AC#1, AC#2, AC#3, AC#5, DoD#3
- Behaviour: Given the full-ring chart, When `cellDetails` is called, Then CO limpers 22 → `{hand:'22', answer:'call',
  alternative:null, tier:'speculative'}`; K9s → `{'K9s','fold','call','playable'}`; AA → `{'AA','raise',null,'premium'}`;
  BB limpers 72o → `{'72o','check',null,'trash'}`. Over all 47 drillable spots × 169 hands, `answer` equals the
  grid cell's `answer`, and `alternative !== null` exactly when the grid cell is `borderline`. An unknown hand throws RangeError.
- Verification: unit `src/core/chart/chart-grid.test.ts::cellDetails gives action, alternative and tier from the chart`

### SPEC-02: Tapping 22 in CO limpers shows its details
- Verifies: AC#1, DoD#1
- Behaviour: Given `<Chart />` at CO limpers with nothing selected (the panel shows the Q-4 placeholder), When
  the 22 cell is clicked, Then the panel shows hand `22`, action `Call`, no alternative (Q-4 wording) and tier
  `Speculative`, and the 22 cell has `aria-selected="true"`.
- Verification: acceptance `src/ui/Chart.details.acceptance.test.tsx::tapping 22 in CO limpers shows Call, no alternative and Speculative`

### SPEC-03: Tapping K9s shows the alternative
- Verifies: AC#2
- Behaviour: Given CO limpers, When K9s is clicked, Then the panel shows `K9s`, `Fold`, alternative `Call` and `Playable`.
- Verification: acceptance `src/ui/Chart.details.acceptance.test.tsx::tapping K9s in CO limpers shows Fold with Call as the alternative and Playable`

### SPEC-04: BB limpers shows Check
- Verifies: AC#3
- Behaviour: Given BB limpers, When 72o is clicked, Then the panel shows `72o`, `Check`, no alternative and
  `Trash`, and no panel text contains `Call` or `Fold`.
- Verification: acceptance `src/ui/Chart.details.acceptance.test.tsx::tapping 72o in BB limpers shows Check, no alternative and Trash`

### SPEC-05: Keyboard focus and Enter give the same details as a tap
- Verifies: AC#4
- Behaviour: Given CO limpers with nothing selected, When focus moves to 22 by keyboard (Q-2 pattern; roving: focus the
  grid's tab stop, then keydown Ctrl+End) and Enter is pressed, Then `document.activeElement` is the 22 cell, the
  panel did not change before Enter, and after Enter the panel's text equals the text after a click on 22
  (SPEC-02). Space on AA then gives AA's details. Under the roving pattern, exactly one body cell has `tabIndex 0`.
- Verification: acceptance `src/ui/Chart.details.acceptance.test.tsx::moving focus to 22 and pressing Enter shows the same details as a tap`

### SPEC-06: A new tap replaces the details
- Verifies: AC#5
- Behaviour: Given details for 22, When AA is clicked, Then the panel shows `AA`, `Raise`, no alternative,
  `Premium`. Exactly one cell has `aria-selected="true"` (AA), and 22 no longer has it.
- Verification: acceptance `src/ui/Chart.details.acceptance.test.tsx::tapping AA after 22 changes the details to Raise and Premium`

### SPEC-07: Seat or situation change
- Verifies: AC#5
- Behaviour: per Q-5 (recommended: keep the hand). Given details for 22 at CO limpers, When the Situation changes
  to unopened, Then the panel shows 22 with CO unopened's action and 22's tier (the tier is unchanged). The same
  holds for a Seat change. A test computes the expected values with `cellDetails`.
- Verification: acceptance `src/ui/Chart.details.acceptance.test.tsx::changing the spot keeps the selected hand and updates its details`

### SPEC-08: Fit criterion and shared sweep in a real browser
- Verifies: AC#1, DoD#1, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the app at `/` → Chart (`press('Enter')`) → CO / limpers, When the 22 cell gets `press('Enter')`,
  Then the panel shows the SPEC-02 values. The shared loop then passes axe (0 violations), the origin check, touch
  targets (with the Q-1 rule) and no horizontal scroll at 320–1440. `check` asserts `expectInView(page,
  '.chart-details')` at every sweep width, and that `table.chart-grid`'s top is the same before and after the
  press (±1 px, A-3). These are CI-proven claims (Linux fonts). The branch is pushed so CI runs them. One additive
  probe proves the Q-1 rule: under the recommended option, a 20 × 20 `td[tabindex="0"]` inside `table.chart-grid`
  passes, and the same `td` outside a chart grid fails.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Chart CO limpers with 22 details passes the layout sweep`

### SPEC-09: The compact feedback grid stays non-interactive; keyboard movement rules
- Verifies: DoD#1, DoD#3
- Behaviour: Given `<ChartGrid compact highlight="K9s">` without `onSelect`, Then no element in it has `tabindex`,
  `role` or `aria-selected`, and clicking a cell throws nothing and changes nothing. Given the selectable grid
  (roving), arrows stop at edges (ArrowUp on AA keeps AA, ArrowRight on A2s keeps A2s). Home and End go to the row ends,
  and Ctrl+Home/Ctrl+End go to AA/22. Moving does not call `onSelect`.
- Verification: unit `src/ui/ChartGrid.test.tsx::compact grid stays inert and the selectable grid moves focus by the grid keys`

### SPEC-10: Quality gates and docs
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: lint (eslint `--max-warnings 0` + prettier), typecheck and the coverage thresholds pass. The README
  Chart paragraph describes tapping or Enter on a cell, the four details and the keyboard keys.
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- No selection: placeholder (SPEC-02). Same cell tapped twice: stays selected, details unchanged (no toggle).
  Spot change: SPEC-07. Borderline whose alternative collapses (BB limpers fold/call → check): `chartAnswer`
  already returns `null` (SPEC-01, all-spots sweep). Edge keys: SPEC-09. Double tap: idempotent. Invalid input, concurrency,
  storage, network: N/A (pure in-memory UI state).

## 8. Security considerations
N/A. There is no untrusted input (hands and spots come from the bundled chart), no storage, no network, no HTML
strings and no new dependency. The security review can be skipped (UI + pure logic).

## 9. Non-functional
- No horizontal scroll at 320–1440 and the panel is in view at every width (SPEC-08, CI-proven). axe: 0
  violations. The grid does not move on the first selection (A-3, CI-proven). There are no timing targets.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Chart → CO / limpers → tap 22
- New tests: `src/core/chart/chart-grid.test.ts` → SPEC-01. `src/ui/Chart.details.acceptance.test.tsx` →
  SPEC-02–07. `src/ui/ChartGrid.test.tsx` → SPEC-09. `e2e/layout-sweep.spec.ts` additive state + probe → SPEC-08.
- Re-pins: none (D-7). Do not edit `src/ui/Chart.acceptance.test.tsx` (locked TASK-8.1) or
  `src/ui/AdvancedDrill.chart.acceptance.test.tsx` (locked TASK-6.4, TASK-1.17). The existing sweep states stay
  byte-identical. `e2e/layout-sweep.spec.ts` (locked by TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5–3.8, 4.1, 5.8, 6.1–6.3,
  6.5, 6.6) gets additions only.
- Judge end-to-end: Home → Chart → CO / limpers → tap 22 (Call, no alternative, Speculative) → K9s (Fold, Call,
  Playable) → AA (Raise, Premium). Tab into the grid, Ctrl+End, Enter → 22. BB limpers → 72o (Check, Trash).
  Narrow to 320 px: no horizontal scroll, and the panel is visible. Advanced drill feedback grid: a tap does nothing, and Tab
  skips it.

## 11. Open questions
None — Q-1..Q-5 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-8.2/qa.md`.
