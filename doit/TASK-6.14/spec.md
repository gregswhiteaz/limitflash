# Spec: TASK-6.14 — Keep the dealt hand's label clear of the highlight ring on wide screens

Status: READY (approved 2026-12-07)
Task: TASK-6.14 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-046.2, REQ-047.3 (as TASK-6.13) · Dream: limit-flash

## 1. Summary
From 560 px the Basic feedback tier grid shows one-line 12 px text in 13 px rows. Its 3 px inset ring overlaps
the dealt hand's text by 3.5 px vertically in every cell. At 560 px, 145 of the 169 labels also run under the
ring's side bands. The Advanced compact chart grid has the same vertical overlap at every width, 375 px included
(measured, §3). This task moves the dealt cell's marker clear of its label in both grids. Both feedback screens
still fit 375 × 667, and the Advanced one gets 4 px shorter.

## 2. Scope
- In scope:
  - `src/ui/app.css`: the Basic compact highlight rule applies at every width, not only below 560 px. The
    Advanced compact highlight cell gets vertical padding, and the Advanced grid's top gaps are reclaimed (Q-1 B).
  - `e2e/layout-sweep.spec.ts`: one helper and two appended `SWEEP_STATES` entries, plus the Q-1 re-pins (§10).
  - `README.md`: the Basic marker sentences (`:129-130`, `:229`).
- Not doing:
  - Any change to the base rule `.chart-grid td[data-highlight]` (`src/ui/app.css:783-786`), to markup or TS,
    or to the Chart screen (no highlight there: `src/ui/Chart.tsx:107,116`).
  - The Basic grid below 560 px. It stays as TASK-6.13 left it, and the Basic fit at 375 × 667 stays 622.4.
  - Advanced at 320 px. AC#2 names 375, 560 and 1280. See §11 scope concern.
  - Colour or token changes, a new e2e file, new dependencies, CI or scripts (Lean CI).
- Scope budget: files=3, lines=170

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The marked cell gets `padding: 5px 0` in both grids, as TASK-6.13 A-1 did. | yes | Measured clear margin: 1.5 px in Chromium and 1.93 px in WebKit at every width. With 6 px it would be 2.5 and 2.93 px, at a cost of 2 more px. | 6 px |
| A-2 | The Advanced grid's space is reclaimed at every width with TASK-6.13 F-1's recipe. The `.feedback` gap before the grid goes from 8 to 6 px. The grid's `margin-top` goes from 4 to 0. The caption's `margin-bottom` goes from 2 to 0, with `line-height: 16px`. | yes | It saves 14 px against the 10 px the marked row adds. Measured `#app-root` bottom at 375 × 667: 623.4 today, 633.4 with padding only, 619.4 with the reclaim, in both engines. CI is about 31 px taller, so it lands near 650, under 659. | Reclaim below 560 px only (more CSS, same 375 result) |
| A-3 | The new entries reuse existing `open` fixtures by name lookup from `SWEEP_STATES`, like TASK-6.13 A-4. | yes | Keeps the file additive and avoids copying fixtures. | Copy the fixtures |

## 3. Current system
- Basic compact grid: `src/ui/app.css:696-727`. From 560 px it has 12 px font, `line-height: 13px` and
  `padding: 0`, and the spans are inline (`:713-727`). Below 560 px, TASK-6.13's block (`:729-752`) draws bars
  plus `padding: 5px 0` (`:745-751`) and reclaims space (`:732-743`).
- Advanced compact grid: `src/ui/app.css:830-844`. It has 12 px letters, `line-height: 13px` and `padding: 0`
  at every width. The hand text is visually hidden (`src/ui/app.css:170-180`), so the visible label is
  `.chart-letter` (`src/ui/ChartGrid.tsx:130-132`). The grid follows `Feedback` as a sibling
  (`src/ui/AdvancedDrill.tsx:116-128`).
- Base highlight rule: a 3 px inset `--ink-dark` ring (`src/ui/app.css:782-786`). Only the two compact grids
  set `data-highlight` (`src/ui/BasicDrill.tsx:223`, `src/ui/AdvancedDrill.tsx:127`).
- Pins:
  - `src/ui/AdvancedDrill.chart.acceptance.test.tsx:148-170` (TASK-6.4, TASK-1.17, TASK-2.15) requires exactly
    one rule whose selector list contains `.chart-grid td[data-highlight]`.
    `src/ui/palette.acceptance.test.tsx:41-45,212-214` (TASK-2.15) reads the same rule. New selectors that
    differ leave both valid.
  - The Advanced sweep entry (`e2e/layout-sweep.spec.ts:1680-1774`) pins a `solid`/`3px` outline on the marked
    cell at every project viewport (`:1736-1742`). It also checks the 659 limit at 375 × 667 (`:1760-1770`).
  - The TASK-6.7 Basic entry pins the ring from 560 px (`:1979-1992`). The TASK-6.13 entry does the same
    (`:2376-2387`).
- Measured with a scratch harness: the real sweep fixtures in Chromium and WebKit on macOS, each of the 169
  cells marked in turn, using TASK-6.13's §5 clearance rule (text `Range` rect against the bars or ring bands).
  Margins are Chromium / WebKit, and a negative margin means overlap.
  | Variant | Basic 560 | Basic 1280 | Adv 320 | Adv 375 / 560 / 1280 | Basic bottom 375×667 · 1280×800 | Adv bottom 375×667 · 1280×800 |
  |---|---|---|---|---|---|---|
  | Today (ring) | 169 overlap (vert −3.5/−3.07; sides: 145 hands, to −2.0) | 169 (vert −3.5) | 169 (vert); 66 sides −0.11 | 169 each (vert −3.5/−3.07) | 622.4 · 574.4 | 623.4 · 605.4 |
  | Ring + `padding: 5px 0` | 145 overlap (sides) | 0, sides +0.86 | 66 overlap (sides −0.11) | 0 (+1.5/+1.93) | 622.4 · 584.4 | 633.4 · 615.4 |
  | Bars + `padding: 5px 0` | 0 (+1.5/+1.93; inside cell by ≥ 1.0) | 0 | 0 | 0 | 622.4 · 584.4 | 633.4 · 615.4 |
  | Advanced reclaim (A-2) added | — | — | — | — | — | 619.4 · 601.4 (bars or ring) |
  At 560 px the cell is 37.6 px wide. With a 3 px ring on each side, Basic's one-line "Q4o 4"-type labels can't
  clear it, so any ring variant fails AC#1 at 560. The 375 × 667 Basic fit is unaffected by every variant,
  because it is governed by the rules below 560 px.
- Tests: `npm test` (vitest). The sweep is `npx playwright test e2e/layout-sweep.spec.ts`, run in 6 projects:
  375 × 667, 390 × 844 and 1280 × 800, each in Chromium and WebKit (`playwright.config.ts:13-17`). Every entry
  also gets axe, the touch-target check, the horizontal-scroll check from 320 to 1440, and, with
  `drillCard: true`, the fit check (`e2e/layout-sweep.spec.ts:2463-2481`).
- Existing code to reuse:
  - `e2e/layout-sweep.spec.ts:2393-2423` → the TASK-6.13 clearance rule (`unclear`). Copy its logic into the new
    helper; the locked entry itself stays as it is.
  - The `open` of the TASK-6.7 entry (`:1891`) and of the Advanced entry (`:1680`) → looked up by name (A-3).
  - The `finally` viewport restore pattern (`:1760-1770`).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The marker shape: see Q-1. | See Q-1 | User-visible look, and it decides which locked sweep checks are re-pinned. | yes | open (Q-1) |
| D-2 | New selectors are `.chart-grid.chart-grid-tiers-compact td[data-highlight]` and `.chart-grid.chart-grid-compact td[data-highlight]`, both specificity (0,3,1). The base rule is untouched. | Edit the base rule | The acceptance pins stay valid (brief). | no | n/a (codebase) |
| D-3 | Advanced's "label" is the `.chart-letter` text node, because `.chart-hand` is visually hidden (`src/ui/app.css:170-180`). | Hidden hand text | It is the only visible label. | no | n/a (codebase) |
| D-4 | The Basic "hand-class text box" is the `Range` rect of the `.chart-hand` text node (TASK-6.13 D-3). | Span box | Inline spans at 560 px and up. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/app.css` — (1) move the Basic highlight rule (`:745-751`) out of `@media (max-width: 559px)` to top
  level, unchanged, after that block. Update the `:729-730` comment and add a TASK-6.14 note. (2) Under Q-1 B,
  add `.chart-grid.chart-grid-compact td[data-highlight] { padding: 5px 0; }` and the A-2 reclaim: add
  `.feedback:has(+ .chart-grid-compact) { gap: 6px; }`, change `.chart-grid-compact` `margin-top` to `0`, and
  set `.chart-grid-compact caption` to `margin-bottom: 0; line-height: 16px;`. Comment the TASK-6.14 reason.
- `e2e/layout-sweep.spec.ts` — the helper `markerAt`, two appended entries, and the re-pins (§10).
- `README.md` — `:129-130`: "the hand's cell is marked by dark bars above and below its text" (drop "below
  560 px … from 560 px it is outlined"). `:229`: "with the learner's hand marked by bars". The Advanced
  sentences (`:187-188`, `:201`) stay "outlined" under Q-1 B.

### Components, interfaces and data
- Test helper, module-level, above `SWEEP_STATES`:
  `async function markerAt(page: Page, width: number, parts: readonly string[]): Promise<{ marked: (string | null)[]; dealt: string[]; hands: (string | null)[]; bottom: number }>`
  - It sets the viewport to `width` × 667. The caller restores the viewport in `finally`.
  - `marked` is the `data-hand` of every `tbody td` whose computed `box-shadow` or `outline-style` is not
    `none`.
  - `dealt` lists the `parts` of the real `[data-highlight]` cell that are not clear.
  - `hands` lists every hand whose `parts[0]` text is not clear when it is the only marked cell. The original
    cell is restored in `finally`, as at `:2414-2423`.
  - `bottom` is the `#app-root` rect bottom.

### Rules and algorithms
- "Clear" is TASK-6.13's §5 rule. With cell rect `c`, text rect `t`, ring width `r` (0 if the outline style is
  `none`), and `v = max(r, bar offsets)`, the text is clear when `t` lies inside `c`, `v > 0`,
  `t.top ≥ c.top + v`, `t.bottom ≤ c.bottom − v`, `t.left ≥ c.left + r` and `t.right ≤ c.right − r`.
- Basic marked cell at every width: `outline-style: none` and box-shadow `BARS` =
  `rgb(20, 23, 28) 0px 3px 0px 0px inset, rgb(20, 23, 28) 0px -3px 0px 0px inset`. Its row is 23 px high from
  560 px (13 + 10).
- Advanced marked cell (Q-1 B): a `solid` `3px` outline, `box-shadow: none`, and `padding: 5px 0`. Its row is
  23 px high.

### Error handling and configuration
- None.

## 6. Behaviour specification

### SPEC-01: Basic dealt hand's text clear of the marker at 560 and 1280 px
- Verifies: AC#1
- Behaviour: Given the new entry "Basic drill feedback tier grid at 560 px and wider, hand label clear of the
  marker" (`open` is the TASK-6.7 entry's, `drillCard: true`), with `html { filter: grayscale(1) }` added. When
  `markerAt(page, w, ['.chart-hand', '.chart-tier'])` runs for w = 560 and then 1280, Then at each width:
  `dealt` equals `[]`, `hands` equals `[]` (all 169 cells), and `marked` equals `[<dealt hand>]`. Also, at the
  project viewport the marked cell's computed style is `{ outlineStyle: 'none', boxShadow: BARS }`.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Basic drill feedback tier grid at 560 px and wider, hand label clear of the marker passes the layout sweep`

### SPEC-02: Advanced dealt cell's letter clear of the marker at 375, 560 and 1280 px
- Verifies: AC#2
- Behaviour: Given the new entry "Advanced drill feedback chart grid, letter clear of the marker" (`open` is the
  `:1680` entry's, `drillCard: true`, dealt hand AKo), in greyscale. When `markerAt(page, w, ['.chart-letter'])`
  runs for w = 375, 560 and 1280, Then `dealt` is `[]`, `hands` is `[]`, and `marked` is `['AKo']`. Today all
  169 cells fail at each width (measured, §3), which records the bug for AC#2.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill feedback chart grid, letter clear of the marker passes the layout sweep`

### SPEC-03: Both feedback screens still fit 375 × 667, with one marker each
- Verifies: AC#3
- Behaviour: Given SPEC-01's and SPEC-02's entries, When `markerAt(page, 375, …)` runs, Then `bottom` ≤ 659 and
  `marked` equals `[<dealt hand>]` for both. The entries are `drillCard: true`, so the shared fit check also
  passes at 375 × 667, 390 × 844 and 1280 × 800. Measured locally: Basic 622.4, Advanced 619.4.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill feedback chart grid, letter clear of the marker passes the layout sweep`

### SPEC-04: Existing states, re-pins and acceptance pins still pass
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given the change and the §10 re-pins, When all sweep entries run in the 6 projects and the two
  acceptance files run, Then all pass. `AdvancedDrill.chart.acceptance` and `palette.acceptance` are unchanged.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts && npx vitest run src/ui/AdvancedDrill.chart.acceptance.test.tsx src/ui/palette.acceptance.test.tsx`

### SPEC-05: Quality gates
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given the change, When the suite, lint, typecheck and the whole e2e suite run, Then all pass with 0
  warnings, including on branch CI (Linux fonts).
- Verification: command `npm test && npm run lint && npm run typecheck && npx playwright test`

## 7. Edge cases
- Widest Basic labels at 560 px: the all-cells loop covers them (SPEC-01).
- The 559/560 boundary: the TASK-6.7 entry's clip and font-size checks at 559 and 560 still run, and the bars
  now apply on both sides.
- Borderline Advanced letters ("R*", "F*") are the widest. They are covered by the all-cells loop (SPEC-02).
- Lesson practice renders the same `AdvancedFeedback` and `BasicCardView` grids, so the same CSS applies.
- Input, storage and concurrency: N/A (CSS and tests only).

## 8. Security considerations
N/A: CSS and test-only change. No input, storage, network, dependency or randomness.

## 9. Non-functional
- Fit (macOS fonts). At 375 × 667: Basic 622.4 (unchanged) and Advanced 619.4 (was 623.4). At 1280 × 800:
  Basic 584.4 and Advanced 601.4. CI adds about 31 px, which leaves at least 5 px under 659.
- Clear margin of at least 1.5 px (Chromium) and 1.93 px (WebKit) for all 169 cells at every checked width.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then answer a Basic card and an Advanced card at 375 × 667, 560 and 1280 wide
- New tests: `markerAt`, plus two appended `SWEEP_STATES` entries → SPEC-01, SPEC-02, SPEC-03. The checks run
  inside `page.evaluate` and take milliseconds, so no `30_000` timeout is needed (no vitest loop is added).
- Locked-test re-pins in `e2e/layout-sweep.spec.ts`. The file is locked by many stories. The orchestrator
  unlocks it, and no assertion is dropped. Each ring expectation becomes the bars expectation.
  - TASK-6.7 entry (owner TASK-6.7), `:1979-1992`: the marked cell expects
    `{ style: 'none', shadow: BARS }` at every width, not just below 560 (the ring branch is re-pinned). Other
    cells are unchanged.
  - TASK-6.13 entry (owner TASK-6.13), `:2376-2387`: the expected marker is the `BARS` object at every width.
  - Under Q-1 A only, also the Advanced entry (owners TASK-6.4, TASK-1.17), `:1736-1742`: the marked cell
    expects `{ style: 'none', shadow: BARS }`.
  - Untouched: `src/ui/AdvancedDrill.chart.acceptance.test.tsx`, `src/ui/palette.acceptance.test.tsx`,
    `src/ui/BasicDrill.tiers.acceptance.test.tsx`, `src/ui/TierGrid.test.tsx`, `src/ui/ChartGrid.test.tsx`.
- End-to-end scenario for the Judge (Chromium and WebKit, `npm run dev`):
  - At 1280 and 560 wide, answer a Basic card. The dealt cell shows dark bars above and below its fully visible
    "<hand> <n>", and nothing covers it.
  - Answer an Advanced card at 375, 560 and 1280. The dealt cell's letter sits inside the ring, with a gap.
  - In greyscale, only the dealt cell is marked.
  - Neither screen scrolls at 375 × 667.

## 11. Open questions
None — Q-1 auto-accepted (recommended, option B), see qa.md.
- Scope concern (not in this task): under B, at 320 px the Advanced ring's side bands overlap 66 letters by
  0.1 px (measured; this is the same today). It is sub-pixel, outside AC#2's widths, and not
  checked here.

## 12. Clarifications log
See `doit/TASK-6.14/qa.md`.
