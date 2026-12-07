# Spec: TASK-6.13 — Keep my hand's label readable in the compact Basic tier grid

Status: READY (approved 2026-12-07)
Task: TASK-6.13 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-046.2, REQ-047.3 · Dream: limit-flash

## 1. Summary
Below 560 px the Basic feedback tier grid (`chart-grid-tiers-compact`) draws the dealt hand's 3 px inset
outline over its own 8 px text (doc-77, J-1-01). Measured: at 320 and 375 px the hand text's glyph box overlaps
the ring by 3.2–3.5 px vertically in every cell, and at 320 px the widest labels (Q4o, 16.7 px in a 20.5 px
cell) leave no room for a 3 px side ring either. This task changes the compact marker, below 560 px only, so the
text is clear of it. The marker stays a non-colour shape on the dealt cell only, and the tallest Basic feedback
still fits 375 × 667 with room to spare. The Advanced grid, the Chart screen and the ≥ 560 px compact look are
unchanged.

## 2. Scope
- In scope:
  - One compact-only CSS rule in `src/ui/app.css` for `td[data-highlight]` below 560 px (Q-1).
  - One additive `SWEEP_STATES` entry that proves AC#1 by geometry and AC#2 in greyscale and by the fit line.
  - The re-pin of the TASK-6.7 sweep entry's outline check (§10), which Q-1 option A needs.
  - The README sentence that says the Basic cell is "outlined" (`README.md:129`).
- Not doing:
  - Any change to the base rule `.chart-grid td[data-highlight]` (`src/ui/app.css:758-761`), to `ChartGrid`,
    to `.chart-grid-compact` (Advanced), to the Chart screen, or to `TierGrid.tsx`/`BasicDrill.tsx` markup.
  - The ≥ 560 px compact one-line layout. The ring overlaps its 12 px text too (see §11 scope note), but the
    task's AC are for 320 and 375 px.
  - Colour, contrast or token changes. The marker keeps `--ink-dark`.
  - A new e2e file, new dependencies, CI or scripts (Lean CI).
- Scope budget: files=3, lines=150

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The highlighted compact cell gets `padding: 5px 0` below 560 px (its row grows 10 px). | yes | 4 px leaves 0.5 px (Chromium) or 0.8 px (WebKit) between the glyph box and the bar. 5 px leaves 1.5 px or 1.8 px, which allows for Linux CI fonts. Cost: the tallest state is 636 instead of 626 at 375 × 667, still 23 px under 659. | 4 px (+8 px, thinner margin). |
| A-2 | The breakpoint is `@media (max-width: 559px)`. It mirrors the existing `@media (min-width: 560px)` (`src/ui/app.css:717`). | yes | The sweep checks the integer widths 559 and 560. | Base compact rule plus an override in the 560 px block. |
| A-3 | The new sweep entry checks every one of the 169 cells as the marked cell. It moves `data-highlight` in the page DOM, measures, and restores the original. | yes | The fixture's dealt hand (K8s) is not the widest label. Q4o is the worst case at 320 px. The CSS under test is the real rule. | Check only the dealt cell (weaker). |
| A-4 | The new entry's `open` calls the TASK-6.7 entry's `open`, looked up by name from `SWEEP_STATES`. | yes | The file stays additive and no 35-line fixture is copied (jscpd). | Copy the fixture. |

## 3. Current system
- The compact grid's CSS is at `src/ui/app.css:696-728`. The cells use 8 px font and `line-height: 8px`, with
  `padding: 0`, below 560 px. From 560 px they use 12 px font with 13 px lines. The highlight is
  `outline: 3px solid var(--ink-dark); outline-offset: -3px` (`src/ui/app.css:758-761`). It is shared with the
  Advanced `ChartGrid`. `--ink-dark: #14171c` (`src/ui/app.css:23`).
- `TierGrid` sets `data-highlight` on the dealt hand's `td` only (`src/ui/TierGrid.tsx:34`). The spans are
  `.chart-hand` and `.chart-tier`, both `display: block` below 560 px (`src/ui/app.css:627-631`).
- Pins on the highlight:
  - `src/ui/AdvancedDrill.chart.acceptance.test.tsx:148-170` (owners TASK-6.4, TASK-1.17, TASK-2.15). It needs
    exactly one rule whose selector list contains `.chart-grid td[data-highlight]`, with that outline and offset.
  - `src/ui/palette.acceptance.test.tsx:212-214` (owner TASK-2.15). It reads the same top-level rule.
  - The TASK-6.4/1.17 Advanced sweep entry, `e2e/layout-sweep.spec.ts:1720-1744`. It covers `ChartGrid`
    compact, which is not affected.
  - The TASK-6.7 Basic sweep entry, `e2e/layout-sweep.spec.ts:1889-2034`. Its outline loop at `:1967-1984`
    expects `solid`/`3px` on the marked cell at the project viewport (375, 390, 1280). That needs a re-pin
    under Q-1 A (§10).
  - None of these are affected while the base rule's text stays the same and the new selector differs.
- Measured in a scratch prototype: the real fixture of the TASK-6.7 tallest state, Chromium and WebKit on
  macOS, all 169 cells as the marked cell. The margin is the distance from the `.chart-hand` text Range rect to
  the marker; a negative margin means overlap.
  | Variant | 320: overlapping cells / worst margin | 375: overlapping / worst | `#app-root` bottom at 375 × 667 |
  |---|---|---|---|
  | Today: 3 px inset ring | 169 / −3.5 px (vertical) | 169 / −3.5 px | 626 |
  | Ring + `padding: 3px 0` | 169 / −1.1 px | 169 / −0.5 px | 632 |
  | Ring + `padding: 4px 0` | 128–129 / −1.1 px (sides, Q4o) | 0 / +0.5 px | 634 |
  | Ring + 5 px from 360 px, bars below 360 px | 0 | 0 / +0.9 px (Q4o sides) | 636 |
  | **Top and bottom 3 px bars + `padding: 5px 0` below 560 px (Q-1 A)** | **0 / +1.5 px** | **0 / +1.5 px** | **636** |
  The widest hand text at 8 px is 16.67 px (Q4o). The cell is 20.5 px at 320 and 24.4 px at 375. Computed
  `box-shadow` of the bars is `rgb(20, 23, 28) 0px 3px 0px 0px inset, rgb(20, 23, 28) 0px -3px 0px 0px inset`
  in both browsers. No cell clips (`scrollWidth ≤ clientWidth`) in any variant.
- Tests run with `npm test` (vitest), and the sweep with `npx playwright test e2e/layout-sweep.spec.ts`
  (6 projects; `playwright.config.ts:13-17`).
- Existing code to reuse:
  - The `open` of the TASK-6.7 sweep entry (`e2e/layout-sweep.spec.ts:1892-1931`). It is the tallest Basic
    feedback with the compact grid; reuse it by name lookup (A-4).
  - The 659 fit check and the `finally` viewport restore pattern (`e2e/layout-sweep.spec.ts:2015-2026`).
  - `html { filter: grayscale(1) }` together with the computed-style loop (`e2e/layout-sweep.spec.ts:1967-1984`).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Compact marker below 560 px: see Q-1. | See Q-1 | User-visible look; it decides whether a locked sweep check is re-pinned | yes | open (Q-1) |
| D-2 | The change is scoped to `.chart-grid.chart-grid-tiers-compact td[data-highlight]` inside `@media (max-width: 559px)`. | Change the shared base rule | Advanced and palette acceptance tests stay unchanged (brief). | no | n/a (codebase) |
| D-3 | AC#1's "text box" is the `Range` rect of the `.chart-hand` text node. It is not the span's box, which is `display: block` and as wide as the cell. | The span's `boundingBox()` | The span box always touches the sides, so it can't tell overlap from no overlap. | no | n/a |
| D-4 | No new e2e file. One `SWEEP_STATES` entry is appended. | New spec file | Lean CI. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/app.css` — one compact rule (below), placed after the existing `@media (min-width: 560px)` compact
  block (`:714-728`), with a comment citing TASK-6.13
- `e2e/layout-sweep.spec.ts` — one new `SWEEP_STATES` entry appended at the end, plus the Q-1 A re-pin of the
  TASK-6.7 entry's outline loop (§10)
- `README.md` — `:129`: below 560 px the hand's cell is marked by dark bars above and below its text; from
  560 px it is outlined

### Components, interfaces and data
- No TS or markup change. CSS (Q-1 A):
  ```css
  @media (max-width: 559px) {
    .chart-grid.chart-grid-tiers-compact td[data-highlight] {
      padding: 5px 0;
      outline: none;
      box-shadow:
        inset 0 3px 0 var(--ink-dark),
        inset 0 -3px 0 var(--ink-dark);
    }
  }
  ```
  The `.chart-grid.chart-grid-tiers-compact td[data-highlight]` selector (0,3,1) outranks the base rule (0,2,1)
  and the compact `td` padding rule (0,2,1).

### Rules and algorithms
- Below 560 px, the marked cell has outline `none` and the two inset bars. Its row is 27 px high, not 17 px.
  The text is centred as today.
- From 560 px nothing changes: the 3 px inset ring, `padding: 0`, 13 px lines.
- The marker's rects are, for a cell rect `c`: the top bar `[c.left, c.top, c.right, c.top + 3]` and the bottom
  bar `[c.left, c.bottom − 3, c.right, c.bottom]`. If the computed `outline-style` is not `none`, they also
  include the ring's side bands, each `outline-width` wide, inside `c`. Text rect `t` is clear when it does not
  intersect any of them (strict: `t.top ≥ c.top + 3`, `t.bottom ≤ c.bottom − 3`, and, with a ring,
  `t.left ≥ c.left + w`, `t.right ≤ c.right − w`). It is inside the cell when `c` contains it.

### Error handling and configuration
- None.

## 6. Behaviour specification

### SPEC-01: The dealt hand's text is clear of the marker at 320 and 375 px
- Verifies: AC#1
- Behaviour: Given the new sweep entry "Basic drill feedback tier grid, hand label clear of the marker" (`open`
  is the TASK-6.7 tallest-state `open`, `drillCard: true`). When the viewport is 320 × 667 and then 375 × 667
  (restored in `finally`), Then for the real marked cell (`data-hand` = the longest-reason hand), the `Range`
  rect of its `.chart-hand` text node and of its `.chart-tier` text node:
  - each lies inside the cell's `getBoundingClientRect()`;
  - each intersects neither marker rect (§5 rule, with bar or ring widths read from computed style).

  Then (A-3), for each of the 169 `tbody td` made the only `[data-highlight]` cell in turn, the same holds for
  `.chart-hand`. The failure message lists the offending hands and the expected list is `[]`. The original
  marked cell is restored afterwards.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "hand label clear of the marker"`

### SPEC-02: Only the dealt cell carries a non-colour marker in greyscale, and the feedback still fits
- Verifies: AC#2
- Behaviour: Given the same entry with `html { filter: grayscale(1) }` added, When it is read at the project
  viewport, Then exactly one `tbody td` has a computed `box-shadow` other than `none` or an `outline-style` other
  than `none`, and it is the dealt hand's cell. Below 560 px wide (375 and 390 projects), that cell's
  `box-shadow` equals `rgb(20, 23, 28) 0px 3px 0px 0px inset, rgb(20, 23, 28) 0px -3px 0px 0px inset` and its
  `outline-style` is `none`. At 1280 its outline is `solid` `3px`. At 375 × 667, `#app-root` bottom is ≤ 659.
  The shared checks also pass: axe, targets, no horizontal scroll 320–1440, and drill-card fit.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "hand label clear of the marker"`

### SPEC-03: Existing Basic and Advanced grid states and pins still pass
- Verifies: AC#2
- Behaviour: Given the change and the §10 re-pin, When the TASK-6.7 Basic grid state, the other Basic feedback
  states and the TASK-6.4/1.17 Advanced grid state run in all 6 projects, Then they pass. The TASK-6.7 entry
  checks the bars below 560 px and the ring at 1280. `AdvancedDrill.chart.acceptance` and `palette.acceptance`
  pass unchanged.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "tier grid|chart grid|Basic drill graded|Hand tiers practice feedback" && npx vitest run src/ui/AdvancedDrill.chart.acceptance.test.tsx src/ui/palette.acceptance.test.tsx`

### SPEC-04: Quality gates
- Verifies: AC#1, AC#2
- Behaviour: Given the change, When the suite, lint and typecheck run, Then all pass with 0 warnings, and the
  whole e2e suite passes.
- Verification: command `npm test && npm run lint && npm run typecheck && npx playwright test`

## 7. Edge cases
- Widest labels (Q4o and other offsuit hands at 320 px): covered by the all-cells loop (SPEC-01, A-3).
- Pairs (2-character labels) and the first/last rows and columns: covered by the same loop.
- The 559/560 boundary: the TASK-6.7 entry's 559/560 clip and font-size checks still run. SPEC-02 checks the
  ring at 1280.
- Lesson 1 practice and deck retries render the same `BasicCardView` grid, and the existing "Hand tiers practice
  feedback" state covers their fit (SPEC-03).
- Invalid input, storage, concurrency: N/A, because this is CSS only.

## 8. Security considerations
N/A: CSS and test-only change. No input, storage, network, dependency or randomness.

## 9. Non-functional
- Fit at 375 × 667 for the tallest Basic state (macOS fonts): 636 px, 23 px under the 659 line and 31 px under
  667. At 320 wide it is 654 (only horizontal scroll is checked there). At 1280 × 800 it is unchanged at 574.
- Glyph-to-marker margin ≥ 1.5 px (Chromium) and ≥ 1.79 px (WebKit) at 320 and 375 for all 169 cells.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Basic drill → answer a card at 375 × 667 and 320 × 568
- New tests: one appended `SWEEP_STATES` entry in `e2e/layout-sweep.spec.ts` → SPEC-01, SPEC-02.
- Locked-test re-pins (the orchestrator unlocks; no assertion is dropped):
  - `e2e/layout-sweep.spec.ts`, TASK-6.7 entry "Basic drill feedback with tier grid, storage notice, deck progress
    and End deck, longest reason", outline loop `:1967-1984` (owner TASK-6.7; file owners as listed in
    `doit/TASK-6.7/spec.md` §10). This is needed only under Q-1 A. The loop also reads `boxShadow`. For the
    marked cell: if `page.viewportSize().width < 560`, expect `{ style: 'none', shadow: BARS }`; else expect
    `{ style: 'solid', width: '3px' }` (unchanged). For every other cell it keeps `style` `none` and adds
    `shadow` `none`.
  - No other locked file changes. `src/ui/AdvancedDrill.chart.acceptance.test.tsx` (TASK-6.4, TASK-1.17),
    `src/ui/palette.acceptance.test.tsx` (TASK-2.15), `src/ui/BasicDrill.tiers.acceptance.test.tsx` and
    `src/ui/TierGrid.test.tsx` (TASK-6.7) are untouched.
- End-to-end scenario for the Judge: Chromium and WebKit, `npm run dev`. At 375 × 667 and 320 × 568, answer a
  Basic card. Check that the dealt cell shows two dark bars above and below its fully visible "<hand>" and
  number. In greyscale only that cell is marked. There is no vertical scroll at 375 × 667. At 1280 the dealt
  cell keeps its outline. Advanced feedback grid unchanged.

## 11. Open questions
None — Q-1 auto-accepted (recommended, option A), see qa.md.

## 12. Clarifications log
See `doit/TASK-6.13/qa.md`.
