# Spec: TASK-8.4 — View all 169 hands coloured by tier

Status: READY (approved 2026-12-07)
Task: TASK-8.4 · Parent/epic: TASK-8 (Browse the chart) · Requirements: REQ-029.5, REQ-004.8, REQ-046.2, REQ-046.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Chart screen gets a Tiers view. It is a 13×13 grid of the 169 hands, each cell coloured by its Basic tier and
showing its tier number (1–5) under the hand, with a legend of the five tiers and their REQ-004.8 definitions.
Picking a seat or situation brings back the spot grid. The grid is a standalone `TierGrid` component so the Basic
feedback (TASK-6.7, REQ-021.5) can reuse it. ChartGrid also stops capturing Alt/Meta keys and Ctrl+Enter/Space
(the TASK-8.2 follow-up).

## 2. Scope
- In scope: pure `tierNumber`/`tierGrid` in `tier.ts`; a `TierGrid` component (with an optional `highlight` for
  TASK-6.7); the Tiers toggle (Q-1), the legend and the five tier colour tokens (Q-2) on the Chart screen; the
  ChartGrid modifier-key rule (AC#6); one appended layout-sweep state; README.
- Not doing: a `compact` TierGrid or any Basic feedback change (TASK-6.7); making tier cells selectable or
  focusable (A-1); keyboard shortcuts for the toggle; remembering the view across visits; Basic tier-button
  colours or shortcut labels; any change to tiers, `full-ring.json` or the golden TSV; new e2e spec files.
- Scope budget: files=10, lines=620

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The Tiers grid is not selectable: no `role="grid"`, tab stop or handlers. The Tiers view hides the action legend, the Cell details panel, ChartGrid and the justification. | yes | The details panel and justification are about the picked spot (`src/ui/Chart.tsx:12-31,89-92`), so they don't apply to an all-seats view. Each cell already shows its tier. | Selectable with a tier-only details panel |
| A-2 | The tier number sits on its own line under the hand class, with the same block layout as the action letter (`src/ui/app.css:565-572`). | yes | Measured at 320 px (Chromium and WebKit, `app.css` font clamp → 9 px): a cell is 20.5 px wide and the widest hand text is 18.56 px, so "AKs 1" on one line (about 25 px) would clip. Stacked, no cell clips and the cell is 27 px tall. | Same line at a smaller font |
| A-3 | The number is `aria-hidden`. A visually-hidden span gives the spoken text "`<hand> <Tier name>`", e.g. "AA Premium". | yes | This mirrors ChartGrid's hidden letter and spoken action (`src/ui/ChartGrid.tsx:120-126`). | Read "AA 1 Premium" |
| A-4 | Modifier rule in ChartGrid `onKeyDown`: Alt or Meta held → ignore every key. Ctrl held → handle only Home/End (Ctrl+Home/End stay, `src/ui/ChartGrid.tsx:22-25`). Every other Ctrl combo is ignored. Shift is unchanged. "Ignore" means no `preventDefault`, no move and no select. | yes | This covers AC#6 and keeps the locked Ctrl+Home/End behaviour (`src/ui/Chart.details.acceptance.test.tsx:164,176`). | Ignore Alt/Meta only and treat Ctrl+Enter specially |
| A-5 | The selected hand and the spot are kept while the Tiers view is open. Returning shows the same spot and selection. | yes | `Chart` stays mounted, so its state is kept. | Clear the selection |
| A-6 | Legend swatches are 16×16 px with a 1 px `#14171c` border, so the light Trash and Speculative swatches show on white. | yes | Speculative and Trash are 1.59:1 and 1.30:1 against white. | No border |

## 3. Current system
- **Data checks (all agree with the ACs, no ask needed).** `src/core/tier/full-ring.tiers.tsv` counts are premium 6,
  strong 14, playable 21, speculative 32, trash 96 (AC#2). AA=premium, 22=speculative, 72o=trash (AC#1, AC#4).
  `TIERS` order premium…trash, "index + 1 is the tier number" (`src/core/tier/tier.ts:7-8`). `TIER_NAMES`
  (`:10-16`). `TIER_DEFINITIONS` (`:19-25`) holds the five AC#3 strings exactly. `tierOf`/`computeTiers` (`:58-74`)
  already compute every tier.
- Chart screen `src/ui/Chart.tsx:39-95`: h1, `.chart-picker` (Seat, Situation), action legend, `CellDetailsPanel`,
  `<ChartGrid key=spot …/>`, justification. ChartGrid (`src/ui/ChartGrid.tsx`) has a private `RANKS` (`:8`), `moveTo`
  (`:12-29`), `onKeyDown` (`:60-80`: Enter/Space select with preventDefault, and keys are not checked for modifiers),
  and the table markup (`:83-132`).
- CSS `src/ui/app.css`: `:root` action tokens (`:9-13`), `.chart-grid` sizing (`:539-572`), `[data-highlight]`
  outline (`:591-594`), compact (`:639-652`). There are no tier colours anywhere. The Basic tier buttons are
  uncoloured (`src/ui/BasicDrill.tsx:233-245`). The grade colours (`app.css:186-196`) mean correct/acceptable/wrong,
  and the action colours mean raise/call/fold, so neither fits tiers (see Q-2).
- Sweep: `SWEEP_STATES` in `e2e/layout-sweep.spec.ts`. The Chart states are at `:1474`, `:1654` and `:1694`; the
  shared loop is at `:1715-1732`. `CHART_CELL_EXEMPTION = 'table.chart-grid > tbody > tr > td'`
  (`e2e/support/layout.ts:28`) exempts grid cells from the 44 px check. The 8.1 state's 320 px clip check
  (`layout-sweep.spec.ts:1504-1513`) is the pattern to copy.
- Tests: `npm test` (vitest + v8 coverage). UI tests use happy-dom with `createRoot`/`act`. Copy the helpers `mount`,
  `choose`, `pick`, `spokenText` and the CSS-rule reader from `src/ui/Chart.acceptance.test.tsx:30-96,188-211`,
  because test files don't import each other.
- Existing code to reuse:
  - `TIERS`, `TIER_NAMES`, `TIER_DEFINITIONS`, `tierOf` (`tier.ts`) → numbers, names, legend text, cell tiers
  - `handClassAt` (`src/core/chart/hand-class.ts`) → grid order
  - ChartGrid's `RANKS` and `<thead>` → exported as `GridHead` and shared (no copied markup)
  - `.chart-grid` / `.chart-hand` / `[data-highlight]` CSS and `CHART_CELL_EXEMPTION` → TierGrid uses the `chart-grid` class
  - `expectInView` and the 8.1 clip-check pattern → the new sweep state

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | `tier.ts` gains `tierNumber(tier: Tier): 1\|2\|3\|4\|5` (= `TIERS.indexOf + 1`) and `tierGrid(chart = FULL_RING_CHART): readonly (readonly TierCell[])[]` with `TierCell = { hand, tier, number }` and `rows[r][c].hand === handClassAt(r, c)`. | Compute in the component | Pure and testable at 90 % coverage. TASK-6.7 reuses it. | no | n/a |
| D-2 | New `src/ui/TierGrid.tsx`: `TierGrid({ highlight?: HandClass })` renders `<table class="chart-grid chart-grid-tiers">` with the Q-3 caption and the shared `GridHead`. Each `td` has `data-hand`, `data-tier`, `data-highlight`, `.chart-hand`, `<span class="chart-tier" aria-hidden="true">{n}</span>` and the hidden spoken text (`, your hand` appended when highlighted, as ChartGrid does). It takes no `onSelect`. ChartGrid exports `GridHead`, which replaces its inline `<thead>`; the markup stays byte-identical. | Add a `tiers` mode to ChartGrid | ChartGrid needs a spot, and its keyboard and selection code doesn't apply. A separate component leaves the locked ChartGrid behaviour alone and gives TASK-6.7 a drop-in grid. | no | n/a |
| D-3 | How the Tiers view opens: Approved by Q-1 (auto-accepted, recommended) | Tablist "Spot \| Tiers"; a "Tiers" option in the Situation select; a separate route | | yes | |
| D-4 | Tier colours: Approved by Q-2 (auto-accepted, recommended) | Single-hue blue ramp; reuse grade/action colours | | yes | |
| D-5 | User-visible text: Approved by Q-3 (auto-accepted, recommended) | Caption "Basic tiers (all seats)"; a `<dl>` legend | | yes | |
| D-6 | AC#6 rule per A-4, as an early return at the top of ChartGrid `onKeyDown`: `if (e.altKey \|\| e.metaKey \|\| (e.ctrlKey && e.key !== 'Home' && e.key !== 'End')) return;` | Only Alt/Meta | Also stops Ctrl+Enter/Space selecting, as AC#6 asks. | no | n/a |
| D-7 | Lean CI: no new e2e file. Behaviour is tested in happy-dom. One appended sweep state, "Chart Tiers view". | Check inside an existing Chart state | The existing states stay byte-identical. | no | n/a |
| D-8 | Locked tests: **no re-pins.** `src/ui/Chart.acceptance.test.tsx` (TASK-8.1), `src/ui/Chart.details.acceptance.test.tsx` (TASK-8.2), `src/ui/Chart.justification.acceptance.test.tsx` (TASK-8.3) and `src/ui/AdvancedDrill.chart.acceptance.test.tsx` (TASK-6.4) render the default spot view, which is unchanged apart from the new toggle button. No locked test counts buttons. The 8.1 `:root` regex reads only the `--action-*` tokens. Ctrl+Home/End still work. `e2e/layout-sweep.spec.ts` (owners TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5–3.8, 4.1, 5.8, 6.1–6.3, 6.5, 6.6, 8.1, 8.2, 8.3) gets one appended state and nothing else. The toggle in the existing Chart states is checked by the shared touch-target check without edits. | | If a locked test fails, the build is wrong. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/tier/tier.ts` — `TierCell`, `tierNumber`, `tierGrid`
- `src/core/tier/tier.test.ts` — unit (SPEC-07)
- `src/ui/ChartGrid.tsx` — export `RANKS`-based `GridHead`; modifier rule (D-6)
- `src/ui/TierGrid.tsx` — new component (D-2)
- `src/ui/TierGrid.test.tsx` — new unit (SPEC-08)
- `src/ui/Chart.tsx` — `view` state, toggle, legend, `<TierGrid/>`
- `src/ui/Chart.tiers.acceptance.test.tsx` — new: AC#1–6
- `src/ui/app.css` — tier tokens, `td[data-tier]` backgrounds and text colours, `.chart-tier`, `.tier-legend`, swatch, toggle (`min-height: 44px; min-width: 44px`)
- `e2e/layout-sweep.spec.ts` — one appended state (SPEC-09)
- `README.md` — Tiers view paragraph and the modifier-key sentence

### Components, interfaces and data
- `Chart`: `const [view, setView] = useState<'spot' | 'tiers'>('spot')`. The Seat and Situation `onChange` handlers
  also call `setView('spot')`. The toggle `onClick` flips `view` and has `aria-pressed={view === 'tiers'}`.
  - spot view: unchanged (legend, details, ChartGrid, justification).
  - tiers view: `<ul class="tier-legend">` (5 `li`, each `<span class="tier-swatch" data-tier=… aria-hidden="true">` + the Q-3 text), then `<TierGrid />`.
- CSS: `.chart-grid td[data-tier='<t>'] { background: var(--tier-<t>); color: <#ffffff | #14171c> }` and
  `.tier-swatch[data-tier='<t>'] { background: var(--tier-<t>) }` for each of the 5 tiers. `.chart-tier` shares
  `.chart-letter`'s `display: block; font-weight: bold`.

### Rules and algorithms
- `tierNumber`: premium 1, strong 2, playable 3, speculative 4, trash 5. Examples: AA → 1, 22 → 4, 72o → 5.
- The view switches to spot only on an actual select change. Re-selecting the current value fires no change, so
  the learner uses the toggle.

### Error handling and configuration
- None new. `tierGrid` relies on `tierOf`/`chartCell`, which throw `RangeError` only for an unknown hand, and
  `handClassAt` gives only valid hands.

## 6. Behaviour specification

### SPEC-01: Opening the Tiers view shows 169 cells coloured by tier
- Verifies: AC#1, DoD#1
- Behaviour: Given `<Chart />`, When the "Tiers" toggle is clicked, Then it has `aria-pressed="true"`, the table
  caption is "Tiers", there are 169 `tbody td`, AA has `data-tier="premium"`, 22 `speculative` and 72o `trash`, and
  there is no `[role="grid"]`, `.chart-details` or `.chart-justification`. `app.css` has exactly one rule per tier
  with selector `.chart-grid td[data-tier='<t>']` and `background: var(--tier-<t>)`, and the five `--tier-*` token
  values equal the Q-2 values and are distinct.
- Verification: acceptance `src/ui/Chart.tiers.acceptance.test.tsx::the Tiers view shows 169 cells coloured by tier, AA Premium, 22 Speculative, 72o Trash`

### SPEC-02: Tier counts match the golden tiers
- Verifies: AC#2
- Behaviour: Given the Tiers view, When `data-tier` is counted, Then premium 6, strong 14, playable 21,
  speculative 32 and trash 96. Every cell's `data-tier` equals its row in `src/core/tier/full-ring.tiers.tsv`, read
  with `readFileSync`.
- Verification: acceptance `src/ui/Chart.tiers.acceptance.test.tsx::the Tiers view counts 6 Premium, 14 Strong, 21 Playable, 32 Speculative and 96 Trash`

### SPEC-03: Legend lists number, name, colour and definition
- Verifies: AC#3
- Behaviour: Given the Tiers view, Then `.tier-legend li` texts equal, in order, "1 Premium: re-raises even an early
  raise", "2 Strong: opens from under the gun", "3 Playable: opens from the middle seats", "4 Speculative: plays only
  from late seats or behind limpers", "5 Trash: folds everywhere" (per Q-3, written as literals). Each `li`'s swatch
  has `data-tier` premium…trash in order, and `app.css` has `.tier-swatch[data-tier='<t>']` with
  `background: var(--tier-<t>)`.
- Verification: acceptance `src/ui/Chart.tiers.acceptance.test.tsx::the legend lists 1 Premium to 5 Trash with their colours and definitions`

### SPEC-04: Each cell shows its tier number and speaks its tier name
- Verifies: AC#4
- Behaviour: Given the Tiers view, Then `.chart-hand` and `.chart-tier` texts are AA/"1", 22/"4", 72o/"5". For
  all 169 cells, `.chart-tier` is `aria-hidden="true"` with text equal to the golden tier's position (1–5), and
  `spokenText(td)` equals `` `${hand} ${TierName}` `` (e.g. "72o Trash").
- Verification: acceptance `src/ui/Chart.tiers.acceptance.test.tsx::each tier cell shows its number beside the hand and names its tier`

### SPEC-05: Picking a seat or situation returns to the spot grid; Tiers reopens
- Verifies: AC#5
- Behaviour: Given the Tiers view, When Seat CO is chosen, Then there is a `[role="grid"]` with caption "CO (Late)
  unopened", no `td[data-tier]`, the toggle has `aria-pressed="false"`, and the justification is back. When Tiers is
  clicked again and then Situation limpers is chosen, Then the caption is "CO (Late) limpers" with no
  `td[data-tier]`. When Tiers is clicked and then clicked again, Then the spot grid "CO (Late) limpers" shows.
- Verification: acceptance `src/ui/Chart.tiers.acceptance.test.tsx::picking a seat or situation replaces the Tiers view and Tiers reopens it`

### SPEC-06: Modified keys pass through ChartGrid
- Verifies: AC#6
- Behaviour: Given `<Chart />` at CO limpers with AKs focused (made active by a plain ArrowRight from AA), When
  keydown Alt+ArrowLeft, Meta+ArrowRight, Ctrl+Enter, Ctrl+Space and Ctrl+ArrowDown are dispatched (`cancelable:
  true`), Then for each `defaultPrevented` is false, `document.activeElement` and the only `tabindex="0"` cell stay
  AKs, no `td[aria-selected="true"]` exists, and the panel reads "Tap a cell to see its details.". As a control, the
  plain ArrowRight was default-prevented, and Ctrl+End still moves focus to 22.
- Verification: acceptance `src/ui/Chart.tiers.acceptance.test.tsx::Alt, Cmd and Ctrl+Enter keys on a chart cell are not captured and neither move nor select`

### SPEC-07: tierNumber and tierGrid
- Verifies: AC#2, AC#4, DoD#3
- Behaviour: `TIERS.map(tierNumber)` is `[1,2,3,4,5]`. `tierGrid()` has 13 rows of 13. `rows[r][c].hand ===
  handClassAt(r, c)`, `tier === tierOf(hand)` and `number === tierNumber(tier)` for all 169 cells. `rows[0][0]` is
  `{AA, premium, 1}` and `rows[12][12]` is `{22, speculative, 4}`.
- Verification: unit `src/core/tier/tier.test.ts::tierGrid gives each hand its tier and number in grid order`

### SPEC-08: TierGrid is inert and highlights one hand for reuse
- Verifies: AC#4, DoD#1
- Behaviour: `<TierGrid highlight="AKo" />` has no `[tabindex]`, `[role]` or `[aria-selected]`, and clicking a cell
  changes nothing. Only AKo has `data-highlight`, and its spoken text is "AKo Premium, your hand". Without
  `highlight`, no cell has `data-highlight`.
- Verification: unit `src/ui/TierGrid.test.tsx::TierGrid is inert and outlines only the highlighted hand`

### SPEC-09: Shared sweep for the Tiers view
- Verifies: DoD#1, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: An appended `SWEEP_STATES` entry "Chart Tiers view" opens `/` → Chart (`press('Enter')`) → the
  "Tiers" button (`press('Enter')`), then expects the caption "Tiers". The shared loop passes axe (0 violations),
  origin, touch targets (the toggle is ≥ 44 × 44) and no horizontal scroll at 320–1440. `check` resolves the five
  `--tier-*` tokens as the 8.1 state does: the backgrounds of AA, AQs, KQo, 22 and 72o (one per tier, from the
  golden TSV) equal them, and there are 5 distinct values. At 320 px no `.chart-grid td` has
  `scrollWidth > clientWidth`. `expectInView(page, '.tier-legend')` passes. The clip check copies the 8.1 one, which already holds in CI
  with the same hand text (§9).
- Verification: acceptance `e2e/layout-sweep.spec.ts::Chart Tiers view passes the layout sweep`

### SPEC-10: Quality gates and docs
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: lint (`--max-warnings 0` + prettier), typecheck and the coverage thresholds pass. The README Chart
  section describes the Tiers toggle, the colours by tier with the number 1–5 and the spoken tier name, the legend,
  and how picking a seat or situation returns to the spot grid. It also says the grid ignores keys held with Alt,
  Cmd or Ctrl, except Ctrl+Home/End.
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- Re-picking the current select value in the Tiers view: no change event; the toggle returns (§5 rules).
- Selection kept across the view switch: A-5, covered by SPEC-05 (justification back, same spot).
- Narrowest width, 320: SPEC-09 clip and h-scroll. Modifier keys: SPEC-06. Storage, network, concurrency and
  invalid input: N/A (bundled static data, in-memory state).

## 8. Security considerations
N/A. All text comes from code constants and React text nodes. There is no input, storage, network or new
dependency. The security review can be skipped (UI + pure logic).

## 9. Non-functional
- Contrast: cell text against tier background is ≥ 4.5:1 for every tier (Q-2 values: 7.10, 6.70, 5.47, 11.32,
  13.82). It is measured by axe in SPEC-09.
- Fit at 320: there is no clipping in Chromium or WebKit (SPEC-09). Measured locally: cell 20.5 px, widest hand text
  18.56 px. The same hand text and font already pass the 8.1 clip check in CI (`layout-sweep.spec.ts:1504-1513`),
  and the tier number is narrower than "F*", so the CI-fonts risk is no greater than it is today.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Chart → Tiers → read the legend and cells → pick Seat CO
- New tests: `src/ui/Chart.tiers.acceptance.test.tsx` → SPEC-01–06; `src/core/tier/tier.test.ts` → SPEC-07;
  `src/ui/TierGrid.test.tsx` → SPEC-08; `e2e/layout-sweep.spec.ts` appended state → SPEC-09.
- Re-pins: none (D-8). Do not edit the three locked `Chart*.acceptance` files or
  `AdvancedDrill.chart.acceptance.test.tsx`. The existing sweep states stay byte-identical. Slow checks: none added.
- Judge end-to-end: Home → Chart → press Tiers: the legend shows "1 Premium: re-raises even an early raise" … "5
  Trash: folds everywhere". AA shows "1", 22 "4" and 72o "5", each on its tier colour. VoiceOver reads "72o
  Trash". Pick Seat CO: the spot grid "CO (Late) unopened" returns. Press Tiers again: the tiers return. At 320 px:
  no horizontal scroll and no clipped cell. On a focused spot cell, Cmd+ArrowLeft or Alt+ArrowLeft navigates the
  browser back, and Ctrl+Enter selects nothing.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-8.4/qa.md`.
