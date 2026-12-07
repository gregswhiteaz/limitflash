# Spec: TASK-6.4 — See the spot's chart grid with my hand highlighted after an Advanced answer

Status: READY (approved 2026-12-07)
Task: TASK-6.4 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.4, REQ-046.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
After an Advanced answer, the feedback shows the spot's 13×13 chart grid (the TASK-8.1 `ChartGrid`), with the
learner's hand cell outlined and named "your hand" for screen readers. A full-size grid cannot fit 375 × 667 with
the current feedback. The grid is therefore compact (letters only, 14 px rows), and the answered card hides its hole
cards and action line. Q-1 settles this layout. The fit was measured in Chromium and WebKit (§3).

Requirement text (doc-2, `backlog/docs/dreams/limit-flash/doc-2 - LimitFlash-—-Requirements-v1.6.md:395,400,745`):
- REQ-021: "When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart
  before the next card."
- REQ-021.4: "An Advanced card's feedback shows the spot's 13×13 grid with the hand's cell highlighted."
- REQ-047.3: "A drill card fits a 375 × 667 viewport without vertical scrolling."

The requirement says the grid is *shown*, so a closed-by-default "Show chart" toggle would not meet REQ-021.4.

## 2. Scope
- In scope:
  - `ChartGrid` gets two optional props: `highlight` (a hand class) and `compact`. The Chart screen calls it
    without them and is unchanged.
  - `AdvancedFeedback` renders `<ChartGrid spot highlight={hand} compact />` right after the Feedback section.
    This covers the Advanced drill, deck mode and lesson practice, because all three use `AdvancedFeedback`
    (`src/ui/LessonPractice.tsx:204`).
  - `AdvancedCardView` hides the hole cards and the action line once the card is answered. They stay in the DOM
    with the `hidden` attribute.
  - CSS, one additive layout-sweep state, a new acceptance file, a new unit file, and a README update.
- Not doing:
  - Basic tier grid [TASK-6.7]. Tapping a cell for details [TASK-8.2]. Time's-up feedback [TASK-6.8].
  - Any change to `Feedback.tsx`, the chart data, `chart-grid.ts`, storage, dependencies, scripts or CI.
  - A new e2e spec (Lean CI). The real-browser checks run in one additive sweep state.
  - Hiding the answer buttons. Locked tests read the picked button's `aria-pressed` through the accessibility
    tree after answering (`e2e/drills-without-lessons.spec.ts:66-68`, `e2e/layout-sweep.spec.ts:779-783`).
  - Adding the grid to Continue's `aria-describedby`. That would make Continue's description 169 cells long.
- Scope budget: files=7, lines=500

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The highlighted cell carries `data-highlight="true"`. The prop names are `highlight?: HandClass` and `compact?: boolean`. | yes | Follows the existing `data-hand`/`data-action`/`data-borderline` pattern (`src/ui/ChartGrid.tsx:31-34`). | `aria-current`, which a screen reader announces only as a vague "current". |
| A-2 | The compact grid's CSS: `margin-top: 8px`, `font-size: 0.75rem`, caption `margin-bottom: 4px`, `th`/`td` `padding: 0; line-height: 14px`, and `.chart-hand` visually hidden. The hand text stays in the DOM, so the spoken text is unchanged. | yes | Measured: 233 px tall at 375–1280 wide, and no letter clipped at 320 (§3). | 16 px rows, measured at 671 px of 667 in the tallest state, so they do not fit. |
| A-3 | Highlight style: `.chart-grid td[data-highlight] { outline: 3px solid #14171c; outline-offset: -3px; }`. The offset keeps the outline inside the cell, so the layout does not change and no neighbour is covered. | yes | `#14171c` is the existing fold text colour (`src/ui/app.css`, `.chart-grid td[data-action='fold']`). An outline is a shape, not a colour. | A box-shadow ring, or a thicker border, which changes the row height in a collapsed table. |
| A-4 | Hiding uses the `hidden` attribute plus `.hole-cards[hidden] { display: none; }`. That extra rule is needed: `.hole-cards { display: flex }` overrides the browser's `[hidden]` rule. In the prototype the page measured 757 px until the rule was added. | yes | The DOM is kept, so locked tests that read the line or the hole cards of an answered card still pass, e.g. the answered lesson sweep states' `toHaveText` on `[data-part="action-line"]` (`e2e/layout-sweep.spec.ts:923,941,986,1029`). | Unmount them, as TASK-6.3 did with the table diagram. Riskier for locked tests. |

## 3. Current system
- `ChartGrid({ spot })` (`src/ui/ChartGrid.tsx:10-49`) is a `<table class="chart-grid">` with caption
  `spotText(spot)`. Each body `td` has `data-hand`/`data-action`/`data-borderline`, a `.chart-hand` span, an
  aria-hidden `.chart-letter` (`R|C|F|K` plus `*`), and a `.visually-hidden` span holding `cell.text`. The spoken
  cell text is `"<hand> <text>"` (locked `src/ui/Chart.acceptance.test.tsx:250-277`). The model is `chartGrid`
  (`src/core/chart/chart-grid.ts:28-44`).
- `AdvancedCardView` (`src/ui/AdvancedDrill.tsx:45-89`) renders the h1, `ul.hole-cards`, the table diagram (only
  while unanswered), `p.action-line` and the answer group. `AdvancedFeedback` (`:101-121`) renders a single
  `Feedback` with layout `row`. `Feedback` (`src/ui/Feedback.tsx:63-163`) is `section[aria-label=Feedback]`. A
  click anywhere in it continues.
- The grid must sit outside the Feedback section. Locked `src/ui/AdvancedDrill.compare.test.tsx:98` asserts that
  the section text has no "also OK", and `:112` asserts that "Call also OK" occurs exactly once. The grid's
  spoken cell texts contain "also OK", so either assertion would fail if the grid were inside.
- The layout sweep (`e2e/layout-sweep.spec.ts:1549-1566`) runs at 375×667, 390×844 and 1280×800 in Chromium and
  WebKit (`playwright.config.ts:13-17`). It checks horizontal scroll at 320–1440 px. `drillCard` states must fit
  both 375×667 and the project viewport (`e2e/support/layout.ts:94-119`). Note that the 1280×800 project is
  checked too.
- Measurements, in Chromium and WebKit with identical results. Content bottom = last element's bottom + 16 px
  padding, out of 667:
  | Layout (tallest state: TASK-7.8 fixture, BB re-raise 3 limpers, longest chart text and reason, level-6 notice) | 375×667 | 390×844 | 1280×800 |
  |---|---|---|---|
  | Today, no grid | 613 | 613 | 595 |
  | Full viewer grid appended (393 px) | 1006 | 1033 | 1150 |
  | Full viewer grid in place of the whole card (hole cards, line and answers hidden) | 760 | 787 | 904 |
  | Two-line grid at 9 px / 10 px rows, hole cards and line hidden | 717 | 717 | 699 |
  | **Recommended: compact grid (A-2), hole cards and line hidden, answers kept** | **643** | **643** | **625** |
  | Compact grid in place of the whole card (answers hidden too) | 599 | 599 | 581 |
  The five lesson-practice feedback sweep states use the real `AdvancedFeedback`, so they get the grid
  automatically. With the recommended layout they measure 599–637 px; "Playing the blinds practice", whose h1
  wraps, is 637. All fit.
- Prototype check: I implemented the recommended layout in a scratch working tree and ran `npx vitest run src/ui`
  (53 files, 240 tests) and `npx playwright test` (all projects). Once the A-4 rule was in, everything passed.
  **No existing test needs a re-pin.** The prototype has been reverted.
- Existing code to reuse:
  - `src/ui/ChartGrid.tsx` → the grid; add the two props, with no second component
  - `src/core/deck/deck-summary.ts:61` `spotText` → the caption ("HJ (Middle) raise", "BB (Blinds) limpers")
  - `src/ui/advanced-fixtures.ts` `LAYOUT_FIXTURES`, `ACTION_FIXTURES['CO limpers']` → test cards
  - `e2e/layout-sweep.spec.ts:1344-1388` (the TASK-7.8 state) → the new state's page; `:289` `longestChartAnswerText`, `:247` `longestReason`
  - The `mount` and `spokenText` helpers in `src/ui/Chart.acceptance.test.tsx:29-95` → copy them (the file is locked)
- Chart data for the ACs (`src/core/chart/full-ring.expected.tsv`): `HJ raise AKs raise false none`;
  `BB limpers 72o call false none` (shown as K/check, `answer.ts:40`); `CO limpers K9s fold true call` (F*).
  All three ACs are consistent with the data.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Feedback layout with the grid. See Q-1. | See Q-1 | User-visible layout | yes | open (Q-1) |
| D-2 | Spoken text of the highlighted cell. See Q-2. | See Q-2 | User-visible (screen reader) text | yes | open (Q-2) |
| D-3 | The grid is a sibling after `section[aria-label=Feedback]`, rendered by `AdvancedFeedback`. `Feedback.tsx` is unchanged. | Grid inside the section | Locked compare tests (§3). It also keeps the 169 cell texts out of the section's text. | no | n/a |
| D-4 | No new e2e journey. Real-browser checks go in one additive `SWEEP_STATES` entry. | A grid e2e spec | Lean CI. DoD#7. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/ChartGrid.tsx` — `highlight` and `compact` props
- `src/ui/AdvancedDrill.tsx` — `hidden={answered}` on the hole cards and action line; `AdvancedFeedback` returns `<>{Feedback}<ChartGrid … /></>`
- `src/ui/app.css` — compact grid rules (A-2), highlight (A-3), `.hole-cards[hidden]` (A-4)
- `src/ui/AdvancedDrill.chart.acceptance.test.tsx` — new acceptance tests (happy-dom)
- `src/ui/ChartGrid.test.tsx` — new unit tests
- `e2e/layout-sweep.spec.ts` — additive: one `SWEEP_STATES` entry, appended at the end of the array
- `README.md` — the Advanced feedback paragraph (lines 161-170) and the Chart paragraph

### Components, interfaces and data
```ts
export function ChartGrid(props: {
  spot: SpotId;
  /** The cell of this hand gets data-highlight="true" and ", your hand" (Q-2) appended to its spoken text. */
  highlight?: HandClass;
  /** Adds class "chart-grid-compact": letters only, 14 px rows (A-2). */
  compact?: boolean;
}): JSX.Element;
```
- Table class: `"chart-grid"`, or `"chart-grid chart-grid-compact"` when `compact`. The caption stays
  `spotText(spot)`.
- The highlighted `td` gets `data-highlight="true"`, and its `.visually-hidden` text becomes
  `` `${cell.text}, your hand` `` (Q-2). No other cell changes. The visible letter and `*` are unchanged.
- `AdvancedCardView`: `<ul className="hole-cards" aria-label="Hole cards" hidden={answered}>` and
  `<p className="action-line" data-part="action-line" hidden={answered}>`. The answer group is unchanged.
- `AdvancedFeedback`: `<><Feedback …unchanged /><ChartGrid spot={spot} highlight={hand} compact /></>`.

### Rules and algorithms
- Exactly one highlighted cell: the one whose `hand === card.hand` (every hand class is in the grid).
- Spoken text examples: "AKs Raise, your hand"; "72o Check, your hand"; "K9s Fold (Call also OK), your hand".
- Visual order once answered: back link / h1 / (deck progress) / answer row (picked one bold) / Feedback (badge +
  Continue, lines, reason, notices) / grid caption / grid. Before answering and after Continue, the card is as it
  is today.

### Error handling and configuration
- None new. `chartGrid` throws only for a spot that is absent from the chart. Dealt cards always come from the 47
  drillable spots.

## 6. Behaviour specification

### SPEC-01: HJ raise AKs grid with only AKs highlighted
- Verifies: AC#1, DoD#3
- Behaviour: Given `<AdvancedDrill seed={3} card={HJ raise AKs, cards As Ks} />`, When no answer has been given,
  Then there is no `table`. When Raise is clicked, Then there is exactly one `table.chart-grid`, it is the next
  element sibling of `section[aria-label="Feedback"]`, its caption is "HJ (Middle) raise", and it has 169
  `tbody td`. Exactly one td has `data-highlight="true"`, and that td has `data-hand="AKs"`.
- Verification: acceptance `src/ui/AdvancedDrill.chart.acceptance.test.tsx::an answered HJ raise AKs card shows the HJ raise grid with 169 cells and only AKs highlighted`

### SPEC-02: BB limpers 72o shows K and is highlighted
- Verifies: AC#2, DoD#3
- Behaviour: Given a BB limpers 72o card, When Raise is clicked, Then the grid caption is "BB (Blinds) limpers".
  The 72o td has `.chart-letter` "K", `data-action="check"` and `data-highlight="true"`, and it is the only
  highlighted td.
- Verification: acceptance `src/ui/AdvancedDrill.chart.acceptance.test.tsx::an answered BB limpers 72o card shows the BB limpers grid with 72o showing K and highlighted`

### SPEC-03: CO limpers feedback grid matches the chart viewer
- Verifies: AC#3, DoD#3
- Behaviour: Given `ACTION_FIXTURES['CO limpers']` (AKo) answered Fold, and `<Chart />` set to CO / limpers,
  When both grids are read, Then for each of the 169 hands the feedback cell's `.chart-letter` text,
  `data-action` and `data-borderline` equal the viewer cell's. K9s reads "F*" with `data-borderline="true"`,
  ATo reads "R*", and every letter matches `/^[RCFK]\*?$/`.
- Verification: acceptance `src/ui/AdvancedDrill.chart.acceptance.test.tsx::the CO limpers feedback grid shows each cell's letter and borderline mark as the chart viewer does`

### SPEC-04: Highlight has an accessible name and a non-colour marker
- Verifies: AC#4, DoD#3
- Behaviour: Given the answered HJ raise AKs card, When the grid is read as assistive tech reads it (aria-hidden
  skipped, spaces collapsed), Then the AKs td reads "AKs Raise, your hand". No other td's text contains "your
  hand", and the Feedback section's text does not contain "your hand". `src/ui/app.css` has exactly one rule
  whose selector list contains `.chart-grid td[data-highlight]`, and that rule declares `outline: 3px solid
  #14171c` and `outline-offset: -3px`.
- Verification: acceptance `src/ui/AdvancedDrill.chart.acceptance.test.tsx::the highlighted cell is named your hand and outlined`

### SPEC-05: Answered card gives way to the grid and comes back on Continue
- Verifies: AC#1, DoD#2, DoD#3
- Behaviour: Given an unanswered card, Then `ul[aria-label="Hole cards"]` and `[data-part="action-line"]` have no
  `hidden` attribute. When it is answered, Then both have `hidden`, their content is unchanged (2 `[data-card]`,
  same line text), and the answer group has no `hidden` (the pick keeps `aria-pressed="true"`). When Continue is
  clicked, Then the next card has no `hidden` on either and no `table`.
- Verification: acceptance `src/ui/AdvancedDrill.chart.acceptance.test.tsx::answering hides the hole cards and action line until Continue`

### SPEC-06: ChartGrid props leave the viewer unchanged
- Verifies: AC#3, AC#4, DoD#5
- Behaviour: Given `<ChartGrid spot={CO limpers} />`, Then the class is exactly "chart-grid", no td has
  `data-highlight`, and no spoken text contains "your hand". Given `highlight="K9s" compact`, Then the class is
  "chart-grid chart-grid-compact", only K9s is highlighted, and it reads "K9s Fold (Call also OK), your hand".
  Given `highlight="22"`, the 22 cell reads "22 Call, your hand".
- Verification: unit `src/ui/ChartGrid.test.tsx::highlight and compact change only the named cell and the table class`

### SPEC-07: Tallest feedback with the grid fits, has no scroll and passes axe
- Verifies: DoD#1, DoD#2, DoD#6, DoD#7, DoD#8, DoD#10
- Behaviour: A new `SWEEP_STATES` entry, "Advanced drill feedback with chart grid, deck progress, End deck and level
  6 unlocked, longest line", with `drillCard: true`. Its page is the TASK-7.8 state's page
  (`e2e/layout-sweep.spec.ts:1349-1374`), with `createElement(ChartGrid, { spot, highlight: card.hand, compact:
  true })` appended after the `Feedback`, where `card = LAYOUT_FIXTURES['BB re-raise, three limpers']`. The
  `AdvancedCardView` gets `pick: 'fold'`, so the hole cards and line are hidden. The shared checks run: axe,
  44 px targets, no horizontal scroll at 320–1440, fit at 375×667 and at the project viewport, and same origin.
  `check`:
  (a) caption "BB (Blinds) re-raise", 169 `tbody td`, and exactly one `td[data-highlight]`, which is `data-hand="AKo"`.
  (b) After `html { filter: grayscale(1) }`: the highlighted td has computed `outline-style` "solid" and
  `outline-width` "3px", and every other td has `outline-style` "none". Compare the style, not the width:
  `outline-width` reads "3px" even when the style is none.
  (c) At 320 px, no `.chart-grid td` has `scrollWidth > clientWidth`.
  (d) `expectInView(page, '.feedback-continue', name)`.
  Interactions, if any, use `press('Enter')`.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "chart grid"`

### SPEC-08: Quality gates
- Verifies: DoD#3, DoD#4, DoD#5
- Behaviour: Given the change, When the full suite, lint, typecheck and coverage run, Then all pass with 0
  warnings, `src/core/**` ≥ 90% lines and overall ≥ 70%, and the whole existing e2e suite passes unchanged (§3).
- Verification: command `npm test && npm run lint && npm run typecheck && npx playwright test`

### SPEC-09: README describes the feedback grid
- Verifies: DoD#9
- Behaviour: Given README, When it is read, Then the Advanced feedback paragraph no longer says that the hole
  cards and action line stay on screen. It says that, once answered, they are hidden and the spot's compact grid
  shows under the feedback, letters only, with the hand's cell outlined and read as "…, your hand". The Chart
  paragraph mentions that `ChartGrid` is shared with the feedback.
- Verification: command `grep -n "your hand" README.md`

## 7. Edge cases
- Highlighted cell is borderline: "K9s Fold (Call also OK), your hand" (SPEC-06). Highlighted cell in BB limpers
  shows K (SPEC-02).
- Lesson practice: it uses `AdvancedFeedback`, so it gets the grid. The 5 existing lesson feedback sweep states
  cover the fit (§3, measured 599–637 px).
- Double tap on an answer: the second tap lands where the hole cards were. That spot is now the answer row
  (aria-disabled, no handler) or the guarded section. Unchanged locked tests cover this
  (`src/ui/Feedback.double-tap.test.tsx`, `e2e/feedback-double-tap.spec.ts`). The prototype passed them.
- 320 px: the page is 700 px tall in the tallest state. The fit check does not run at 320 (§3, as in TASK-7.8),
  and the horizontal check passes (SPEC-07).
- Empty input, invalid input, storage, concurrency, permissions: N/A. The grid reads only bundled, validated data.

## 8. Security considerations
N/A in substance. There is no new input, request, storage, dependency or randomness. React escapes all text. The
sweep's origin check covers DoD#8.

## 9. Non-functional
- Fit at 375 × 667 in the tallest state: 643 px (24 px spare). At 390 × 844: 643. At 1280 × 800: 625.
- Cells in the compact grid: 24.4 × 15 px at 375, 20.5 × 15 at 320, 12 px bold letters, no clipping.
  Text contrast is unchanged from TASK-8.1 (≥ 6.5:1).
- Rendering 169 cells per answer adds no measurable cost.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Advanced drill → answer a card
- New tests: `src/ui/AdvancedDrill.chart.acceptance.test.tsx` → SPEC-01..05; `src/ui/ChartGrid.test.tsx` → SPEC-06;
  additive sweep state in `e2e/layout-sweep.spec.ts` → SPEC-07. Any loop over all 169 cells or both grids ends with
  a bare `}, 30_000);`.
- Locked tests: no re-pins (prototype run, §3). The one edit to a locked file is additive: a new entry at the end of
  `SWEEP_STATES` in `e2e/layout-sweep.spec.ts`. Its lock owners are TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6,
  3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5 and 6.6, as TASK-7.3/7.7/7.8/8.1/9.1 already did. No assertion is changed
  or dropped.
- End-to-end scenario for the Judge: `npm run dev` at 375 × 667. Open Advanced drill and answer: the hole cards and
  action line disappear, and the answer row, feedback and a compact grid captioned with the spot appear with one
  outlined cell. With no scroll, check that the cell's row and column ranks match the dealt hand. Continue: the
  next card shows hole cards and the action line, with no grid. Open Chart at the same spot: the letters match.

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-6.4/qa.md`.
