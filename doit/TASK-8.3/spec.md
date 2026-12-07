# Spec: TASK-8.3 — Read the chart's justification for a spot

Status: READY (approved 2026-12-07)
Task: TASK-8.3 · Parent/epic: TASK-8 (Browse the chart) · Requirements: REQ-029.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Chart screen shows the chosen spot's justification text from the bundled `full-ring.json` under the grid.
The text changes when the seat or situation changes. The parser keeps each spot's `justification` on
`ChartSpot`, so the UI reads the text from the loaded chart.

## 2. Scope
- In scope: `justification` on `ChartSpot`, plus its parse and validation; a `spotJustification` lookup; the
  text section under the grid with its heading (Q-1); one additive layout-sweep state; README.
- Not doing: the chart-level (top-level) `justification` in the file; any edit to `full-ring.json` or its
  manifest; formatting or splitting the text; changes to the Cell details panel or the grid; the Tiers view
  (TASK-8.4); new e2e spec files.
- Scope budget: files=7, lines=260

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The text section has no `aria-live`. A spot change is announced by the select itself and the grid caption. | yes | The texts run 180–816 characters, and re-reading them on every picker change would be noisy. The Cell details panel is live because it is short (`src/ui/Chart.tsx:15`). | `aria-live="polite"` |
| A-2 | The text renders as one `<p>`, exactly as stored (a React text node, no HTML, no splitting). | yes | Every spot's text is one paragraph in the file. | Split by sentence |
| A-3 | Styling is a 16 px top margin and normal line height. The h2 follows the existing h2 look (`src/ui/Progress.tsx:17`). | yes | No fit claim on Chart. | — |

## 3. Current system
- Data (checked with a script over `src/core/chart/full-ring.json`): all 52 spots have keys `position, situation,
  justification, grid`. Every `justification` is a non-empty string (180 to 816 characters; the longest drillable
  one is BB blind-defence-early). CO limpers starts "In the cutoff, with only the button and blinds behind, we
  raise more o…". UTG unopened starts "Up to nine players act behind us…". **All three ACs agree with the data.**
- Loader: `parseChart` (`src/core/chart/chart.ts:141-169`) ignores `justification`. `ChartSpot` (`:28-30`) has only
  `seat, situation, cells`. `spotIndex` (`:171-180`) is the private per-chart lookup that `chartCell` uses (`:187-197`).
  `FULL_RING_CHART` = `parseChart(raw)` (`src/core/chart/full-ring.ts:14`).
- Synthetic test charts already carry `justification: 'synthetic'` per spot (`src/core/chart/chart.test.ts:23-39`,
  `src/core/tier/tier-rules.test.ts:37`, `src/core/grade/grade-rules.test.ts:26`). Every test that rebuilds a
  `Chart` spreads `...s` (e.g. `src/core/lesson/lesson.test.ts:41-47,179-186`), so a new required field breaks no
  test and no typecheck.
- Screen: `src/ui/Chart.tsx:38-90`. The order is h1, picker, legend, `CellDetailsPanel` (above the grid, TASK-8.2
  Q-3), then `<ChartGrid>`, which renders a bare `<table class="chart-grid">` (`src/ui/ChartGrid.tsx:83`) and is the
  last child.
- Sweep: `SWEEP_STATES` in `e2e/layout-sweep.spec.ts`, with Chart states at `:1465` and `:1646`. The shared loop
  (`:1686-1702`) runs axe, origin, touch targets and no-h-scroll. `expectInView` (`e2e/support/layout.ts:152`)
  checks horizontal containment at each width.
- Tests: `npm test` (vitest; UI tests are `// @vitest-environment happy-dom` with `createRoot`/`act`; helpers
  `mount`, `choose`, `pick` in `src/ui/Chart.acceptance.test.tsx:30-75`, to be copied because test files don't import
  each other).
- Existing code to reuse:
  - `spotIndex`/`spotKey` in `chart.ts` → the `spotJustification` lookup (no second index)
  - `DRILLABLE_SPOTS` (`src/core/deal/advanced-deal.ts:24`) → the 47-spot loop
  - `Chart.acceptance.test.tsx` helpers → copied into the new test
  - `expectInView` → the new sweep state

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | `ChartSpot` gains `readonly justification: string`. `parseChart` records the problem `spot <seat> <situation> needs a justification text` when the field is missing, not a string, or blank after trim. New `spotJustification(chart, spot): string` in `chart.ts` throws `RangeError('Chart has no spot <seat> <situation>')` like `chartCell`. | Read the raw JSON in `full-ring.ts` beside the parsed chart | One validated source. A bad bundled file fails at load and in the tests, not as an empty paragraph. The file format is unchanged: only a field that is already present is now read. | no | n/a |
| D-2 | Placement: a `<section class="chart-justification">` as the element right after `table.chart-grid`, which makes it the last child of the screen. The Cell details panel stays above the grid. | Under the details panel | AC#1 and REQ-029.4 say "under the grid". It is settled by the AC, so no question is needed. | no | n/a |
| D-3 | Heading text: per Q-1. | | | yes | Q-1 auto-accepted (recommended) |
| D-4 | Lean CI: no new e2e file. Behaviour is tested in happy-dom. One additive sweep state shows the longest drillable text. | Check inside the existing Chart state | The existing states stay byte-identical, and the worst-case wrap is covered. | no | n/a |
| D-5 | Locked tests: **no re-pins.** `src/ui/Chart.acceptance.test.tsx` (TASK-8.1) asserts h1s only (`:301`), the grid and the pickers. `src/ui/Chart.details.acceptance.test.tsx` (TASK-8.2) reads only `section.chart-details`. The grid-top check in the "Chart CO limpers with 22 details" state is unaffected, because the text sits below the grid. `e2e/layout-sweep.spec.ts` (locked by TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5–3.8, 4.1, 5.8, 6.1–6.3, 6.5, 6.6, 8.2) gets one appended state and nothing else. | | If a locked test fails, the build is wrong. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/chart/chart.ts` — `justification` field, its validation, `spotJustification`
- `src/core/chart/chart.test.ts` — unit tests (SPEC-04)
- `src/ui/Chart.tsx` — the justification section under the grid
- `src/ui/Chart.justification.acceptance.test.tsx` — new: AC#1–3
- `src/ui/app.css` — `.chart-justification` margin
- `e2e/layout-sweep.spec.ts` — one appended state (SPEC-05)
- `README.md` — one sentence in the Chart paragraphs

### Components, interfaces and data
- `interface ChartSpot extends SpotId { cells; readonly justification: string }`
- `spotJustification(chart: Chart, spot: SpotId): string` uses `spotIndex(chart).get(spotKey(...))` and throws a
  RangeError for an absent spot.
- In `Chart.tsx`, after `<ChartGrid …/>`:
  `<section className="chart-justification" aria-labelledby="chart-justification-heading"><h2 id="chart-justification-heading">{Q-1 text}</h2><p>{spotJustification(FULL_RING_CHART, spot)}</p></section>`

### Rules and algorithms
- The text is `spot.justification` for the current `spot` state, so it changes on every Seat or Situation change
  (including the fallback in `switchSeat`). The selected cell does not affect it.

### Error handling and configuration
- A bad bundled file raises `ChartFormatError` at module load, as it does for grid errors today. No runtime path
  can reach an absent spot from the UI, because pickers list only drillable spots.

## 6. Behaviour specification

### SPEC-01: CO limpers text appears under the grid
- Verifies: AC#1, DoD#1
- Behaviour: Given `<Chart />`, When CO / limpers is picked, Then `section.chart-justification p` text equals the
  CO limpers `justification` read from `full-ring.json` (the test imports the raw JSON, not the loader), starts with
  "In the cutoff, with only the button and blinds behind", and the section is `table.chart-grid`'s
  `nextElementSibling`. The section has an h2 with the Q-1 text.
- Verification: acceptance `src/ui/Chart.justification.acceptance.test.tsx::CO limpers shows its justification under the grid`

### SPEC-02: Picking UTG unopened changes the text
- Verifies: AC#2
- Behaviour: Given CO limpers is shown, When Seat UTG and Situation unopened are picked, Then the text equals UTG
  unopened's raw `justification` and no longer equals CO limpers'. Exactly one `section.chart-justification` exists.
- Verification: acceptance `src/ui/Chart.justification.acceptance.test.tsx::picking UTG unopened changes the text to its justification`

### SPEC-03: All 47 drillable spots show their own non-empty text
- Verifies: AC#3, DoD#1
- Behaviour: Given `<Chart />`, When each of the 47 `DRILLABLE_SPOTS` is picked in turn, Then the text is non-blank
  (trimmed length > 0) and equals that spot's raw JSON `justification`, and 47 spots are visited. The test ends
  with `}, 30_000);`.
- Verification: acceptance `src/ui/Chart.justification.acceptance.test.tsx::every drillable spot shows its non-empty justification from the bundled chart`

### SPEC-04: Parser keeps and validates the justification
- Verifies: AC#3, DoD#3
- Behaviour: Given the synthetic chart, When one spot's `justification` is missing, `''`, `'  '` or `5`, Then
  `parseChart` throws ChartFormatError whose problems include `spot MP raise needs a justification text`
  (one case per value). Given a valid chart, `spotJustification` returns the spot's text. For `FULL_RING_CHART`, it
  equals the raw JSON text for all 52 spots. An absent spot (a chart with an empty `spots` array) throws
  RangeError `Chart has no spot UTG unopened`.
- Verification: unit `src/core/chart/chart.test.ts::parseChart keeps each spot's justification and rejects a missing or blank one`

### SPEC-05: Shared sweep with the longest text
- Verifies: DoD#1, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: A new appended `SWEEP_STATES` entry "Chart justification longest text" opens `/` → Chart
  (`press('Enter')`) → the drillable spot with the longest justification, computed in the spec file from
  `FULL_RING_CHART` over `DRILLABLE_SPOTS` (today BB / blind-defence-early). The shared loop passes axe (0
  violations), origin, touch targets (no new controls) and no horizontal scroll at 320–1440. `check` asserts
  `.chart-justification p` has the computed text and `expectInView(page, '.chart-justification')`. There is no
  fit claim, so no font dependency.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Chart justification longest text passes the layout sweep`

### SPEC-06: Quality gates and docs
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: lint (`--max-warnings 0` + prettier), typecheck and the coverage thresholds pass. The README Chart
  paragraph says the spot's justification from the bundled chart shows under the grid, under the Q-1 heading,
  and changes with the spot.
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- Seat change that falls back to another situation: the text follows the new `spot` (SPEC-03 covers every spot).
  Missing or blank text in the file: SPEC-04. Very long text: SPEC-05. A selected cell is kept across spot
  changes (TASK-8.2) and does not affect the text. Storage, network, concurrency and invalid input: N/A (bundled
  static data, in-memory state).

## 8. Security considerations
N/A. The text comes from the bundled file and renders as a React text node (no `dangerouslySetInnerHTML`). There
is no network, storage or new dependency. The security review can be skipped (UI + pure logic).

## 9. Non-functional
No horizontal scroll at 320–1440 with the longest text, and axe shows 0 violations (SPEC-05). There are no timing
targets.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Chart → CO / limpers → read the text under the grid → UTG / unopened
- New tests: `src/ui/Chart.justification.acceptance.test.tsx` → SPEC-01–03; `src/core/chart/chart.test.ts` →
  SPEC-04; `e2e/layout-sweep.spec.ts` appended state → SPEC-05.
- Re-pins: none (D-5). Do not edit `src/ui/Chart.acceptance.test.tsx` or `src/ui/Chart.details.acceptance.test.tsx`.
  The existing sweep states stay byte-identical.
- Judge end-to-end: Home → Chart → CO / limpers: the text under the grid starts "In the cutoff, with only the
  button and blinds behind". Pick UTG / unopened: the text changes to "Up to nine players act behind us…". Pick
  BB / blind-defence-early at 320 px: no horizontal scroll.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-8.3/qa.md`.
