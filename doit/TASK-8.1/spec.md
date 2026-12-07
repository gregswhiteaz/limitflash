# Spec: TASK-8.1 — View the chart grid for a chosen seat and situation

Status: READY (approved 2026-12-07)
Task: TASK-8.1 · Parent/epic: TASK-8 (Browse the chart) · Requirements: REQ-029.1, REQ-029.2, REQ-005.3, REQ-010.1, REQ-046.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds the Chart screen (`#/chart`, Home position 5). The learner picks a seat and one of that seat's drillable
situations and sees the spot's 13×13 grid. Each cell shows its hand class and an action letter (R, C, F, or K for
check in BB limpers) on the colour of its action, plus a mark when it is borderline. The grid is a real `<table>`
with rank headers, and each cell's accessible text names the action in words. The grid is a separate component
so E06 (TASK-6.4) can reuse it.

## 2. Scope
- In scope:
  - Pure module `src/core/chart/chart-grid.ts`: the grid model, seat→situations, the seat-switch rule and the
    default spot.
  - `ChartGrid` component (`src/ui/ChartGrid.tsx`) and `Chart` screen (`src/ui/Chart.tsx`): two pickers, a
    caption, a legend and the grid.
  - The `chart` entry in `ROUTES`, the three action colour tokens plus grid CSS in `src/ui/app.css`, and README.
  - Tests: 1 new acceptance file, 1 new unit file, 1 additive layout-sweep state, and the Home-list re-pins of
    7 existing tests (§10). Each re-pin only appends the Chart entry.
- Not doing (owner in brackets):
  - Tapping a cell for details [TASK-8.2], the justification text [TASK-8.3], the Tiers view [TASK-8.4], and
    highlighting a hand [TASK-6.4]. `ChartGrid` takes no click handler, so cells are not controls.
  - The full TLH palette or dark theme [TASK-2.15]. This task adds only the three action tokens, in `:root` of
    `app.css`, where TASK-2.15 can move them.
  - Remembering the last-picked spot across visits (A-2), URL parameters per spot, and non-drillable spots.
  - A new e2e spec (Lean CI). The real-browser checks run in the one additive layout-sweep state.
  - Any change to chart data, `chart.ts`, `answer.ts`, `advanced-deal.ts`, storage, dependencies, npm scripts or CI.
- Scope budget: files=16, lines=800

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The borderline mark shows when `chartAnswer(spot, cell).alternative !== null` (`src/core/answer/answer.ts:45`), i.e. the same rule as feedback's "(X also OK)". | yes | Grid and feedback agree. On the bundled data it gives the same result as `cell.borderline` for all 47 spots: BB limpers' only borderline cells are QJs and 88, R*/C, and these stay R/K. | Use `cell.borderline` directly. |
| A-2 | The picked spot is React state only. Every visit to Chart starts at the default spot (Q-1). | yes | Nothing new is stored. No persisted format. | Store it in the session or the URL. |
| A-3 | The situation picker lists only the seat's drillable situations. Non-drillable ones are left out, not shown disabled. | yes | AC#2 says the choices "offer … but not …". | Disabled options. |
| A-4 | Situations are listed in level order: `SITUATIONS` order (`src/core/chart/chart.ts:40`), which equals `LEVEL_SITUATIONS` flattened (`src/core/level/level.ts:10`). "First drillable situation in level order" means the first entry of that list. | yes | Both orders are the same. | n/a |

## 3. Current system
- React 19 + Vite + TypeScript, vitest (happy-dom per file via `// @vitest-environment happy-dom`), Playwright
  layout sweep. Coverage: `src/core/**` ≥ 90% lines, overall ≥ 70% (`vite.config.ts` coverage thresholds).
- Routing: `ROUTES` (`src/ui/routes.ts:17-21`) has learn/basic/advanced. `ACTIVITIES` puts `chart` at index 4, so
  `order: 5` and label `Chart` (`src/ui/routes.ts:46`). `routeTableErrors` enforces this (`src/ui/routes.ts:54`).
  `App` renders `Back to Home` above any route screen (`src/ui/App.tsx:28-37`). Chart is not in `ROUTES`, and
  there is no placeholder. It exists only in test stubs (`src/ui/stub-routes.tsx`, `src/ui/App.routing.test.tsx:11`).
- Chart data: `FULL_RING_CHART`/`readCell` (`src/core/chart/full-ring.ts:14,20`), `chartCell`
  (`src/core/chart/chart.ts:187`), `handClassAt`/`HAND_CLASSES` (`src/core/chart/hand-class.ts:8,15`; row<col
  suited, row>col offsuit, 0=A…12=2), `SEATS`/`SITUATIONS` (`chart.ts:38,40`).
- AC examples checked against `src/core/chart/full-ring.expected.tsv`. All match:
  CO limpers 22 call, AA raise, 72o fold, K9s fold*/call, ATo raise*/fold. BB limpers 72o call (151 call + 18 raise,
  no fold). **AC#2's starting state does not match**: UTG+1 raise-and-calls is excluded
  (`src/core/deal/advanced-deal.ts:15`), so it can never be shown. See Q-4.
- TLH reference `limitholdem/src/advice/chart-print.ts` (on disk at
  `/Users/gregwhite/Documents/claudeworkspaces/limitholdem/src/advice/chart-print.ts:42-54`) prints a text grid:
  rank header row A..2, row label, then a token per cell (`R`, `F*/R`). TLH has no UI grid or action colours
  (`limitholdem/src/ui/styles.css`, `theme.ts`), so the colours are a new decision (Q-2).
- No palette tokens exist yet (`src/ui/app.css:1`). Grade colours are literal hex and tested by parsing the CSS
  (`src/ui/Feedback.grades.test.tsx:131-141`).
- Layout sweep: `SWEEP_STATES` (`e2e/layout-sweep.spec.ts:527`) and the loop that runs axe, origin, touch-target
  and no-horizontal-scroll checks at 320–1440 (`e2e/layout-sweep.spec.ts:1466-1481`, `e2e/support/layout.ts:3`).
  `#app-root` is max 640 px with 16 px padding (`app.css:13-19`), so at 320 px the content is 288 px wide.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/deal/advanced-deal.ts:24` `DRILLABLE_SPOTS` → the pickable spots and the default spot.
  - `src/core/answer/answer.ts:40,45,55` `answerFor`/`chartAnswer`/`chartAnswerText` → K for BB limpers,
    the borderline rule (A-1) and each cell's spoken action ("Fold (Call also OK)", "Check").
  - `src/core/chart/full-ring.ts:14` `FULL_RING_CHART`; `src/core/chart/hand-class.ts:8` `handClassAt`.
  - `src/core/seat/seat-group.ts:34` `seatLabel` ("CO (Late)"); `src/core/deck/deck-summary.ts:61`
    `spotText` ("CO (Late) limpers") → seat option text and the grid caption (Q-3).
  - `.visually-hidden` (`app.css:112`) for the spoken action text.
  - `e2e/support/layout.ts` `expectInView`/`SWEEP_WIDTHS`; `Feedback.grades.test.tsx:131` CSS-parsing pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Picker UX: two native `<select>`s, labelled "Seat" and "Situation", and a default spot. See Q-1. | Radio/segmented buttons, default CO limpers, remembered spot | Open: see Q-1 in section 11 | yes | Q-1 auto-accepted (recommended) |
| D-2 | Three action colour tokens `--action-raise`, `--action-call`, `--action-fold` in `:root` of `app.css`, with their values. See Q-2. | Reuse grade colours, wait for TASK-2.15 | Open: see Q-2 in section 11 | yes | Q-2 auto-accepted (recommended) |
| D-3 | User-visible text: heading, caption, borderline mark, spoken cell text and legend. See Q-3. | see Q-3 | Open: see Q-3 in section 11 | yes | Q-3 auto-accepted (recommended) |
| D-4 | The grid is a native `<table>`: `<caption>`, a header row with an empty corner `<td>` and 13 `<th scope="col">` A..2, and per row `<th scope="row">` + 13 `<td>`. `table-layout: fixed; width: 100%`. Cells use `white-space: nowrap; overflow: hidden` and font-size `clamp(0.5625rem, 2.6vw, 0.875rem)`. | CSS grid with ARIA roles; horizontal scroll container | Native semantics pass axe `td-has-header`. A fixed layout at 100% width cannot widen the page at 320 px (288 px / 14 columns ≈ 20 px per cell, and "AKo" at 9 px ≈ 17 px). The sweep checks that nothing is clipped (SPEC-10). | no | n/a |
| D-5 | Pure logic goes in `src/core/chart/chart-grid.ts`, which imports `DRILLABLE_SPOTS` and the answer mapping. The UI only renders. | Logic inside the component | Gets the 90% core coverage, and E06 reuses it. | no | n/a |
| D-6 | No new e2e spec. Behaviour is tested in happy-dom. Real-browser colour and fit checks run in one additive sweep state. | Chart e2e journey | Lean CI rule. REQ-029's fit criterion (tap 22) belongs to TASK-8.2. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/chart/chart-grid.ts` — new, pure: `ANSWER_LETTERS`, `GridCell`, `chartGrid`, `situationsFor`, `switchSeat`, `FIRST_CHART_SPOT`
- `src/core/chart/chart-grid.test.ts` — new unit tests
- `src/ui/ChartGrid.tsx` — new shared 13×13 table for one spot
- `src/ui/Chart.tsx` — new screen: h1, the two pickers, the legend and `ChartGrid`
- `src/ui/Chart.acceptance.test.tsx` — new acceptance tests (happy-dom)
- `src/ui/routes.ts` — add `{ id: 'chart', label: 'Chart', path: '/chart', order: 5, Screen: Chart }`
- `src/ui/app.css` — the 3 tokens in `:root`, plus picker, legend and grid rules
- `e2e/layout-sweep.spec.ts` — additive: one `SWEEP_STATES` entry, "Chart CO limpers"
- `README.md` — Chart screen paragraph under "Screens and the layout sweep"
- Re-pins (each appends `Chart`/`#/chart`/`{ id: 'chart', path: '/chart', order: 5 }` or 3→4; nothing else):
  `e2e/smoke.spec.ts`, `src/ui/App.test.tsx`, `src/ui/AdvancedDrill.test.tsx`, `src/ui/BasicDrill.test.tsx`,
  `src/ui/Learn.test.tsx`, `src/ui/deck-drill.test.tsx`, `src/ui/deck-resume.acceptance.test.tsx`

### Components, interfaces and data
```ts
// src/core/chart/chart-grid.ts
export type ActionLetter = 'R' | 'C' | 'F' | 'K';
export const ANSWER_LETTERS: Readonly<Record<Answer, ActionLetter>>; // fold F, check K, call C, raise R
export interface GridCell {
  readonly hand: HandClass;
  readonly answer: Answer;        // answerFor(spot, cell.action)
  readonly letter: ActionLetter;  // ANSWER_LETTERS[answer]
  readonly borderline: boolean;   // chartAnswer(spot, cell).alternative !== null (A-1)
  readonly text: string;          // chartAnswerText(spot, cell), e.g. "Fold (Call also OK)"
}
/** 13 rows × 13 cells; rows[r][c].hand === handClassAt(r, c). Throws chartCell's RangeError for an absent spot. */
export function chartGrid(chart: Chart, spot: SpotId): readonly (readonly GridCell[])[];
/** The seat's drillable situations in SITUATIONS (level) order; UTG → ['unopened', 're-raise']. */
export function situationsFor(seat: Seat): readonly Situation[];
/** Keeps current.situation if (seat, situation) is drillable, else situationsFor(seat)[0]. */
export function switchSeat(current: SpotId, seat: Seat): SpotId;
export const FIRST_CHART_SPOT: SpotId; // per Q-1 (recommended DRILLABLE_SPOTS[0] = UTG unopened)
```
- `ChartGrid({ spot }: { spot: SpotId })` renders `chartGrid(FULL_RING_CHART, spot)` (D-4). Each body cell:
  `<td data-hand="K9s" data-action="fold" data-borderline="true"><span class="chart-hand">K9s</span>`
  `<span class="chart-letter" aria-hidden="true">F*</span><span class="visually-hidden">Fold (Call also OK)</span></td>`.
  The cell's accessible text, with aria-hidden parts skipped, is `"<hand> <text>"`, e.g. "K9s Fold (Call also OK)",
  "72o Check", "AA Raise". The visible letter is the letter plus `*` when borderline (Q-3).
- `Chart()` holds `spot` state (init `FIRST_CHART_SPOT`). It renders `<h1>Chart</h1>` and two labelled
  `<select>`s. Seat lists all 9 `SEATS` with text `seatLabel(seat)` and value = seat. Situation lists
  `situationsFor(spot.seat)` with text = the situation id (Q-3). Then the legend paragraph, then
  `<ChartGrid spot={spot} />`. Seat change → `setSpot(switchSeat(spot, seat))`. Situation change →
  `setSpot({ seat, situation })`.
- CSS: `:root { --action-raise; --action-call; --action-fold }` (values Q-2). `.chart-grid td[data-action='raise']`
  uses `var(--action-raise)`; `call` and `check` use `var(--action-call)`; `fold` uses `var(--action-fold)`, each
  with its text colour from Q-2. `.chart-picker select { min-height: 44px; font: inherit; }`.

### Rules and algorithms
- Letters: raise→R, call→C, fold→F, check→K. In BB limpers `answerFor` maps fold and call to check
  (`answer.ts:40`), so every non-raise cell shows K.
- Seat switch examples: CO limpers → BTN keeps limpers. MP raise-and-calls → UTG falls back to unopened.
  SB unopened → BB falls back to limpers. BB blind-defence → SB keeps blind-defence. UTG re-raise → UTG+1 keeps
  re-raise.
- Pickable spots = ⋃ over SEATS of situationsFor(seat) = the 47 `DRILLABLE_SPOTS`. Every seat has ≥ 1.

### Error handling and configuration
- No user input reaches the core except option values that came from `SEATS`/`situationsFor`. The `<select>`
  handlers look the value up in those lists and ignore anything else. No new errors, settings or storage.

## 6. Behaviour specification

### SPEC-01: CO limpers grid layout
- Verifies: AC#1
- Behaviour: Given the Chart screen, When the learner selects Seat CO and Situation limpers, Then the caption is
  the CO limpers spot (Q-3), the table has 13 `th[scope=col]` A,K,Q,J,T,9..2, 13 `th[scope=row]` in the same
  order, and 169 body `td`s. The cell at row r, col c has `data-hand` = `handClassAt(r, c)`: a pair (e.g. AA, 22)
  when r = c, ending "s" when r < c (AKs at row 0 col 1) and ending "o" when r > c (AKo at row 1 col 0).
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::CO limpers shows 169 cells with pairs on the diagonal, suited above and offsuit below`

### SPEC-02: Switching to a seat that lacks the situation falls back
- Verifies: AC#2
- Behaviour: Given seat MP with situation raise-and-calls shown (pending Q-4, which replaces UTG+1; that spot is
  not drillable), When the learner selects Seat UTG, Then the Situation options are exactly
  [unopened, re-raise], the selected situation is unopened, and the grid is UTG unopened (e.g. AA R, 72o F).
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::switching to UTG offers only unopened and re-raise and falls back to UTG unopened`

### SPEC-03: Seat switch keeps a drillable situation; per-seat situation lists
- Verifies: AC#2, DoD#3
- Behaviour: Given every drillable spot s and every seat t, When `switchSeat(s, t)` is called, Then it returns
  (t, s.situation) if that spot is drillable, else (t, situationsFor(t)[0]). Examples: CO limpers→BTN limpers,
  SB unopened→BB limpers. `situationsFor('UTG')` = [unopened, re-raise] and `situationsFor('BB')` = [limpers,
  re-raise, re-raise-not-mine, blind-defence-early, blind-defence].
- Verification: unit `src/core/chart/chart-grid.test.ts::switchSeat keeps the situation when drillable and otherwise falls back to the first in level order`

### SPEC-04: Exactly the 47 drillable spots are pickable
- Verifies: AC#3
- Behaviour: Given the Chart screen, When the test selects each of the 9 seats and reads its Situation options,
  Then the set of (seat, situation) pairs has exactly 47 members and equals `DRILLABLE_SPOTS`. UTG raise, UTG
  raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine are absent. The Seat
  options are the 9 SEATS in acting order.
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::the pickable seat and situation pairs are exactly the 47 drillable spots`

### SPEC-05: Letters and action colours
- Verifies: AC#4
- Behaviour: Given the CO limpers grid, When the cells are read, Then 22 shows "22" and letter C with
  `data-action="call"`, AA shows R with `raise`, and 72o shows F with `fold`. Every cell's letter (without `*`)
  is `ANSWER_LETTERS[data-action]` and matches `readCell`. In `app.css` the raise, call and fold cell rules use
  `var(--action-raise)`, `var(--action-call)` and `var(--action-fold)`, check uses `var(--action-call)`, and the
  three `:root` token values are three distinct colours (the Q-2 values).
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::CO limpers cells show hand and letter and each action uses its own distinct colour token`

### SPEC-06: Borderline mark
- Verifies: AC#5
- Behaviour: Given the CO limpers grid, When the cells are read, Then K9s (fold, also call) and ATo (raise, also
  fold) have `data-borderline="true"` and the visible mark ("F*", "R*"), 22 has neither, and exactly 2 CO
  limpers cells carry the mark.
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::CO limpers marks K9s and ATo as borderline and not 22`

### SPEC-07: BB limpers shows K for the chart's call
- Verifies: AC#6
- Behaviour: Given the BB limpers grid, When the cells are read, Then 72o shows K with `data-action="check"`
  and spoken text "Check". 151 cells show K and 18 show R. No cell's letter is C or F.
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::BB limpers shows K for call and no C or F`

### SPEC-08: Action conveyed by text, not colour
- Verifies: AC#7, AC#3
- Behaviour: Given each of the 47 pickable spots, When its grid is rendered and read with no CSS, Then every one
  of the 169 cells has a non-empty visible letter in R/C/F/K. Its accessible text (text content without
  `aria-hidden` subtrees, spaces collapsed) equals `"<hand> <chartAnswerText(spot, cell)>"`, e.g.
  "K9s Fold (Call also OK)". The visible letter's first character matches the spoken action's first answer
  (Raise→R, Call→C, Fold→F, Check→K). The test loop ends with `}, 30_000);`.
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::every cell of every pickable spot names its action in its letter and accessible text`

### SPEC-09: Chart route and Home entry
- Verifies: AC#8
- Behaviour: Given `ROUTES`, When it is read, Then it contains `{ id: 'chart', label: 'Chart', path: '/chart',
  order: 5 }` and `routeTableErrors(ROUTES)` is `[]`. Given Home (`<App />` with the real routes), When the
  learner clicks "Chart", Then `location.hash` is `#/chart`, the h1 is "Chart", the grid shows the default spot,
  and clicking "Back to Home" returns to Home with entries Learn, Basic drill, Advanced drill, Chart.
- Verification: acceptance `src/ui/Chart.acceptance.test.tsx::Home lists Chart fifth in REQ-010.1 order, Chart opens the chart screen and Back to Home returns`

### SPEC-10: Chart screen passes the layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the built app, When the sweep state "Chart CO limpers" opens Home, clicks Chart, and selects
  CO then limpers, Then axe reports 0 violations, only the app origin is requested, the selects and Back to Home
  are at least 44×44, and nothing scrolls horizontally at 320–1440. The state's `check` also verifies three
  things. (a) The computed backgrounds of the AA, 22 and 72o cells equal the computed `--action-raise`,
  `--action-call` and `--action-fold`, and these are three distinct values. (b) At 320 px every `td` has
  `scrollWidth <= clientWidth` (the hand class is not clipped), with the viewport restored afterwards.
  (c) `expectInView(page, '.chart-picker select', name)`. Registration is additive. Interactions use
  `selectOption`/`press('Enter')`.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Chart CO limpers"`

### SPEC-11: Grid model is exact for all spots
- Verifies: AC#4, AC#6, DoD#3
- Behaviour: Given `FULL_RING_CHART` and each of the 47 drillable spots, When `chartGrid` runs, Then it returns
  13×13 cells with `hand = handClassAt(r, c)` and `answer`/`letter`/`borderline`/`text` as in §5. BB limpers 88
  gives letter R, borderline true, text "Raise (Check also OK)". A spot that is not in the chart,
  `{ seat: 'UTG', situation: 'limpers' }`, throws `RangeError('Chart has no spot UTG limpers')`.
- Verification: unit `src/core/chart/chart-grid.test.ts::chartGrid maps every cell of every drillable spot to its letter, borderline mark and text`

### SPEC-12: Re-pinned Home lists and quality gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the 7 re-pinned tests (§10), When the full suite, lint, typecheck and coverage run, Then all
  pass with 0 warnings, `src/core/**` ≥ 90% lines and overall ≥ 70%.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-13: README documents the Chart screen
- Verifies: DoD#7
- Behaviour: Given README "Screens and the layout sweep", When it is read, Then a paragraph describes Home's
  "Chart" entry (`#/chart`): the Seat and Situation pickers (drillable spots only, the seat-switch fallback),
  the letters R/C/F/K, the borderline mark and the colour tokens.
- Verification: command `grep -n "#/chart" README.md`

## 7. Edge cases
- Seat with no situation in common with the current one → fallback (SPEC-02, SPEC-03). Same seat reselected →
  `switchSeat` returns the same spot (SPEC-03).
- BB limpers borderline R*/C → shows "R*" with spoken text "Raise (Check also OK)" (SPEC-11). A fold*/call cell
  in BB limpers would collapse to no mark (A-1). This cannot happen with the bundled data.
- Narrowest width 320 px (SPEC-10). Unknown select values cannot occur (option-sourced), but they are ignored
  (§5).
- Empty, concurrency, storage, permissions: N/A. The screen reads only bundled, already-validated data.

## 8. Security considerations
- Trust boundary: none new. The chart is bundled and validated by `parseChart`. Select values come from fixed
  lists. React escapes all text. No new dependency, request (SPEC-10 origin check), storage or randomness.

## 9. Non-functional
- No horizontal scroll at 320–1440 px. Cell text is not clipped at 320 (SPEC-10). Touch targets ≥ 44 px.
- Axe: 0 violations. Action is never colour-only (SPEC-08). Cell text contrast ≥ 4.5:1 on each token (Q-2 values:
  white on raise 6.57, white on call 6.53, #14171c on fold 13.82).
- Grid render: 169 cells, no measurable cost. The 47-spot acceptance loop has a 30 s timeout.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open Home, pick Chart, choose CO / limpers
- New tests: `src/ui/Chart.acceptance.test.tsx` → SPEC-01, 02, 04–09. `src/core/chart/chart-grid.test.ts` →
  SPEC-03, 11. `e2e/layout-sweep.spec.ts` additive state → SPEC-10.
- Re-pins (lock owner from `doit/*/state.json` `locked_tests`). Each only adds the Chart entry. I confirmed the
  list by adding a Chart route in a scratch copy and running `vitest run src/ui`: 6 failures, all listed here.
  - `e2e/smoke.spec.ts:44,46,47` [locked TASK-5.8]: `toHaveCount(3)`→`4` (twice); the texts list appends `'Chart'`.
  - `src/ui/AdvancedDrill.test.tsx:76-80` [locked TASK-5.8]: append `['Chart', '#/chart']`. `:88-90`: drop
    `'chart'` from the stub filter (otherwise Chart is listed twice).
  - `src/ui/deck-resume.acceptance.test.tsx:192` [locked TASK-7.6]: append `'Chart'`.
  - `src/ui/Learn.test.tsx:67-71,86-90` [locked TASK-3.1; the lock sha is already stale]: append `['Chart', '#/chart']`.
  - `src/ui/BasicDrill.test.tsx:155-164` [locked TASK-4.1/TASK-6.1; the lock sha is already stale]: append
    `['Chart', '#/chart']` and `{ id: 'chart', path: '/chart', order: 5 }`.
  - `src/ui/App.test.tsx:7` [unlocked]: append `<li><a href="#/chart">Chart</a></li>` to the markup and add
    "and Chart" to the title.
  - `src/ui/deck-drill.test.tsx:924` [unlocked]: `toHaveLength(3)`→`4`.
  - Unchanged and still passing: `App.routing.test.tsx`, `Home.activities.test.tsx`, `route-table.test.ts`,
    `e2e/offline.spec.ts`. They read `ROUTES` generically, or use stubs.
- End-to-end scenario for the Judge: `npm run dev` → Home shows Learn, Basic drill, Advanced drill, Chart → Chart
  → UTG unopened grid. Select CO, then limpers: 22 C (call colour), AA R, 72o F, K9s F*, ATo R*. Select UTG: the
  situations are unopened and re-raise, and the grid shows UTG unopened. Select BB: limpers, and only K and R. Narrow
  the window to 320 px: no horizontal scroll. Back to Home.

## 11. Open questions
None — Q-1..Q-4 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-8.1/qa.md`.
