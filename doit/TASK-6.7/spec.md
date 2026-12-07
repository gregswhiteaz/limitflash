# Spec: TASK-6.7 — See the tier grid with my hand highlighted after a Basic answer

Status: READY (approved 2026-12-07)
Task: TASK-6.7 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.5, REQ-046.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
After a Basic answer, the feedback shows the TASK-8.4 `TierGrid` (169 cells, each coloured by tier and showing
"<hand> <number>"), with the learner's hand class outlined and read as "…, your hand". The Basic feedback is a
drill card, so it must fit 375 × 667 (REQ-047.3). The full-size tier grid (394 px) does not fit, so this task adds
a compact TierGrid variant and hides the hole cards once answered, as TASK-6.4 did for Advanced. Q-1 settles the
layout. The fit was measured in Chromium and WebKit on a prototype (§3).

## 2. Scope
- In scope:
  - `TierGrid` gets an optional `compact` prop (class `chart-grid-tiers-compact`). The Chart screen passes none
    and is unchanged.
  - `BasicCardView` hides the hole cards once answered (`hidden`, still in the DOM) and renders
    `<TierGrid highlight={card.hand} compact />` right after the Feedback section. This covers the Basic stream,
    Basic decks (incl. retries) and lesson 1 practice, which all render `BasicCardView`
    (`src/ui/BasicDrill.tsx:138`, `:168`, `src/ui/LessonPractice.tsx:146`).
  - Compact CSS, one new acceptance file, a TierGrid unit test, one re-pin, one additive sweep state, README.
- Not doing:
  - Any change to `Feedback.tsx`, `ChartGrid.tsx`, `.chart-grid-compact` (Advanced), tier data, storage,
    dependencies, scripts or CI.
  - A new e2e spec file (Lean CI). Real-browser checks go in one additive `SWEEP_STATES` entry.
  - Adding the grid to Continue's `aria-describedby` (169 cells long; TASK-6.4 precedent).
  - Making the grid cells tappable or focusable (it stays inert, TASK-8.4 A-1).
  - Time's-up feedback [TASK-6.8]; legibility follow-up on 8 px text (see §11 Q-1 alternatives).
- Scope budget: files=8, lines=450

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Prop name `compact?: boolean`; class list `"chart-grid chart-grid-tiers chart-grid-tiers-compact"`. A new class, not `chart-grid-compact`, because `.chart-grid-compact .chart-hand` is visually hidden (`src/ui/app.css:133-134`) and AC#2 needs the hand class visible. | yes | Mirrors `ChartGrid`'s `compact` prop (TASK-6.4 A-1) without inheriting its hand-hiding rule. | Reuse `chart-grid-compact` and override the hiding rule. |
| A-2 | The hole cards are hidden with `hidden={pick !== undefined}`; the existing `.hole-cards[hidden] { display: none; }` (`src/ui/app.css:118-121`) already applies. | yes | Same as TASK-6.4 A-4; locked tests that read answered cards' `[data-card]` codes keep working (prototype: all pass). | Unmount the hole cards. |
| A-3 | The new sweep fixture prepends the real "Progress won't be saved on this device" header before `#app-root`, so the sweep proves the tallest real Basic state (storage notice + deck progress + End deck + longest reason). | yes | That combination is reachable in the real app (`e2e/layout-sweep.spec.ts:637-646` state, random reason). | Leave the notice out (26 px less, weaker proof). |

## 3. Current system
- Fit claim exists: the Basic feedback sweep states are `drillCard: true` — "Basic drill graded"
  (`e2e/layout-sweep.spec.ts:575-584`), "Basic drill graded, progress won't be saved" (`:637-646`), "Hand tiers
  practice feedback, longest reason" (`:728-731`, renders the real `BasicCardView`) and "Basic drill feedback with
  reason, longest" (`:855-858`, hand-built, no `BasicCardView`, so it is unaffected). `expectDrillCardFits` checks
  375 × 667 and the project viewport (390 × 844, 1280 × 800) (`e2e/support/layout.ts:106-132`,
  `playwright.config.ts:13-17`); 320 px is checked for horizontal scroll only (`e2e/support/layout.ts:3,38-63`).
- `TierGrid({ highlight })` (`src/ui/TierGrid.tsx:12-43`): `table.chart-grid.chart-grid-tiers`, caption "Tiers",
  `GridHead`, each `td` has `data-hand`, `data-tier`, `data-highlight` (only the highlight), a `.chart-hand` span,
  an aria-hidden `.chart-tier` number and a `.visually-hidden` "<Tier name>[, your hand]". Spoken text "AKo
  Premium, your hand" (`src/ui/TierGrid.test.tsx`). `.chart-hand`/`.chart-tier` are `display: block` (two lines,
  `src/ui/app.css:574-583`); `.chart-grid-tiers` font is `clamp(0.5rem, 2.4vw, 0.875rem)` (`:634-636`); the
  highlight is `outline: 3px solid #14171c; outline-offset: -3px` (`:666-670`).
- `BasicCardView` (`src/ui/BasicDrill.tsx:184-222`) renders `ul.hole-cards`, then the tier answers or `Feedback`
  (lines "Your pick", "Hand's tier", reason). `Feedback` is `section[aria-label=Feedback]`; a click in it continues.
- Precedent for placement (TASK-6.4 D-3): the Advanced grid is the next sibling after the Feedback section, i.e.
  below Continue, and a tap on it does not continue (`src/ui/AdvancedDrill.tsx:127`, `README.md:171-173`).
- Measurements (prototype, macOS fonts, Chromium = WebKit ±1 px). Tallest Basic state = storage notice, h1, deck
  progress 20/20, End deck, longest Basic reason (K8s, "Speculative: plays only from late seats or behind
  limpers.", 2 lines). `#app-root` bottom, of 667:
  | Layout | 375×667 | 320 wide | 560–1440 wide |
  |---|---|---|---|
  | Today, no grid (hole cards shown) | 530 | 548 | 512 |
  | Full Tiers grid appended (394 px), hole cards kept | 923 | 914 | 1067 |
  | Two-line grid 10 px lines, hole cards hidden | 680 | 698 | 662 |
  | Two-line grid 9 px lines, caption hidden, hole cards hidden | 634 | 652 | 616 |
  | **Recommended (Q-1 A): two-line 8 px below 560 px, one-line 12 px/13 px rows from 560 px, caption kept, hole cards hidden** | **626** | **644** | **574** |
  | Q-1 B: numbers only (hand visually hidden), 13 px rows | 592 | 610 | 574 |
  | Q-1 C: as A with the caption visually hidden | 606 | 624 | 588 |
  One-line "Q4o 5" at 12 px clips at 375 (168 cells) but not at ≥ 560 px; two-line 8 px clips nowhere (320–559).
  Recommended leaves 41 px to 667 and 33 px to the TASK-1.17 spare line (659), i.e. ≥ 30 px for Linux fonts
  (doc-72 lesson).
- Prototype check (scratch copy, recommended layout): `npx vitest run` → 675/676 pass; the one failure is the
  re-pin below. `npx playwright test` (all 6 projects) → 428 passed, 26 skipped, incl. every Basic sweep state
  with the grid, axe included. The prototype is not in the repo.
- Existing code to reuse:
  - `src/ui/TierGrid.tsx` → the grid and its highlight/spoken text; add `compact` only, no second component
  - `src/core/tier/tier.ts:77-96` `tierNumber`, `tierGrid` → expected numbers/tiers in tests
  - `src/ui/TierGrid.test.tsx` `mount`, `spokenText` → copy into the new acceptance file
  - `e2e/layout-sweep.spec.ts:1556-1631` (TASK-6.4/1.17 grid state) → shape of the new state, grayscale outline
    check, 320 clip check, ≤ 659 spare check; `:1713-1764` (Chart Tiers view) → tier colour-token check;
    `:345-349` longest-reason loop
  - `DeckProgress`, `EndDeck`, `BasicCardView`, `dealBasicCard`, `basicReason`, `HAND_CLASSES`, `tierOf` —
    already imported by the sweep (`e2e/layout-sweep.spec.ts:10-28`)

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Basic feedback layout with the tier grid. See Q-1. | See Q-1 | User-visible layout, legibility vs AC#2 | yes | open (Q-1) |
| D-2 | The grid is the next sibling after `section[aria-label=Feedback]` (below Continue); a tap on it does not continue. | Inside the section | TASK-6.4 D-3 precedent; keeps 169 tier names out of the section text and out of Continue's description. | no | n/a (codebase) |
| D-3 | No new visible or spoken text: caption "Tiers" and "<hand> <Tier>, your hand" come from `TierGrid` (TASK-8.4 Q-3, TASK-6.4 Q-2). | New caption such as "Your hand among all 169" | Already approved strings; AC#3 matches them. | no | n/a (codebase) |
| D-4 | No new e2e file; one additive `SWEEP_STATES` entry appended at the end of the array. | A tier-grid e2e spec | Lean CI, DoD#7. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/TierGrid.tsx` — `compact?: boolean` prop → extra class `chart-grid-tiers-compact`
- `src/ui/BasicDrill.tsx` — `BasicCardView`: `hidden={pick !== undefined}` on `ul.hole-cards`; `<TierGrid highlight={card.hand} compact />` after `Feedback` when answered
- `src/ui/app.css` — compact tier-grid rules (below), placed after `.chart-grid-tiers` (`:634`)
- `src/ui/BasicDrill.tiers.acceptance.test.tsx` — new acceptance tests (happy-dom)
- `src/ui/TierGrid.test.tsx` — one new unit test for `compact`
- `src/ui/BasicDrill.feedback.test.tsx` — re-pin (locked by TASK-6.1, TASK-6.6), see §10
- `e2e/layout-sweep.spec.ts` — additive: one `SWEEP_STATES` entry at the end
- `README.md` — Basic feedback paragraph (`:103-111`) and Tiers view paragraph (`:205-`)

### Components, interfaces and data
```ts
export function TierGrid(props: {
  highlight?: HandClass;
  /** Adds class "chart-grid-tiers-compact": the Basic feedback size (Q-1). */
  compact?: boolean;
}): JSX.Element;
```
- Class: `"chart-grid chart-grid-tiers"`, or `"chart-grid chart-grid-tiers chart-grid-tiers-compact"` with `compact`.
  Cell markup, caption and spoken text are unchanged.
- `BasicCardView` answered: `ul.hole-cards[hidden]` (2 `[data-card]` kept), `Feedback` unchanged, then the grid.
  Unanswered: no `table`, hole cards not hidden.

### Rules and algorithms
- Exactly one highlighted cell: `data-hand === card.hand` (the class; suits ignored). AhKd → AKo.
- Compact CSS (Q-1 A), exact computed values the sweep asserts:
  - viewport < 560 px: table `margin-top: 4px`, `font-size: 8px` (0.5rem); caption `margin-bottom: 2px`;
    `th`, `td` `padding: 0; line-height: 8px`; hand over number (two lines, as the Tiers view).
  - viewport ≥ 560 px (`@media (min-width: 560px)`): `font-size: 12px` (0.75rem), `line-height: 13px`, and
    `.chart-hand`, `.chart-tier` `display: inline`, so a cell reads "AKo 1" on one line.
  - Selectors must out-rank `.chart-grid-tiers { font-size: clamp(…) }`, e.g. `.chart-grid.chart-grid-tiers-compact`.
- Visual order once answered: storage notice (if any) / back link / h1 / deck progress / End deck / Feedback (badge,
  lines, reason, Continue) / "Tiers" caption / grid. After Continue: hole cards and answers, no grid.

### Error handling and configuration
- None new. `tierGrid` reads the bundled chart; every hand class is in the grid.

## 6. Behaviour specification

### SPEC-01: AhKd answered shows a 169-cell tier grid with only AKo highlighted
- Verifies: AC#1, DoD#3
- Behaviour: Given `BasicCardView` with card `{ hand: 'AKo', cards: [Ah, Kd] }` in a harness holding `pick` state,
  When nothing is answered, Then there is no `table` and `ul[aria-label="Hole cards"]` has no `hidden`. When
  "Premium" is clicked, Then there is exactly one `table.chart-grid.chart-grid-tiers.chart-grid-tiers-compact`, it
  is the `nextElementSibling` of `section[aria-label="Feedback"]`, its caption is "Tiers", it has 13 body rows of
  13 `td` (169), exactly one `td[data-highlight]`, and that td has `data-hand="AKo"`. The hole-cards list has
  `hidden` and still 2 `[data-card]`. Clicking the AKo td does not change the section (still present, same
  status). When Continue is clicked, Then no `table` exists and the hole cards have no `hidden`.
- Verification: acceptance `src/ui/BasicDrill.tiers.acceptance.test.tsx::an answered AhKd card shows the 169-cell tier grid with only AKo highlighted`

### SPEC-02: The real Basic drill shows the grid
- Verifies: AC#1, DoD#3
- Behaviour: Given `<BasicDrill hands={['72o']} seed={1} />`, When "Trash" is clicked, Then one tier grid follows
  the Feedback section with exactly one highlighted td, `data-hand="72o"`.
- Verification: acceptance `src/ui/BasicDrill.tiers.acceptance.test.tsx::the Basic drill feedback shows the tier grid with the dealt hand highlighted`

### SPEC-03: Each cell shows hand class and tier number; counts 6/14/21/32/96
- Verifies: AC#2, DoD#3
- Behaviour: Given the answered AhKd card, When every body td is read, Then its `.chart-hand` text equals
  `data-hand`, its `.chart-tier` text equals `String(tierNumber(tierOf(hand)))`, and `data-tier` equals
  `tierOf(hand)`. AA → "AA"/"1"/premium, 22 → "22"/"4"/speculative, 72o → "72o"/"5"/trash. Counting `.chart-tier`
  texts "1"…"5" gives 6, 14, 21, 32, 96, and counting `data-tier` premium…trash gives the same. The loop over 169
  cells ends with a bare `}, 30_000);`.
- Verification: acceptance `src/ui/BasicDrill.tiers.acceptance.test.tsx::each cell shows its hand and tier number and the tier counts are 6 14 21 32 96`

### SPEC-04: Tier name and "your hand" for screen readers
- Verifies: AC#3, DoD#3
- Behaviour: Given the answered AhKd card, When each td is read as assistive tech reads it (aria-hidden skipped,
  spaces collapsed), Then it reads "<hand> <TIER_NAMES[tier]>" (e.g. "AA Premium", "72o Trash"), except AKo, which
  reads "AKo Premium, your hand". Exactly one td's spoken text contains "your hand", and the Feedback section's
  text does not contain "your hand". Loop ends `}, 30_000);`.
- Verification: acceptance `src/ui/BasicDrill.tiers.acceptance.test.tsx::each cell names its tier and only the highlighted cell says your hand`

### SPEC-05: compact changes only the table class
- Verifies: AC#1, DoD#5
- Behaviour: Given `<TierGrid />`, Then the class is exactly "chart-grid chart-grid-tiers". Given
  `<TierGrid highlight="22" compact />`, Then the class is "chart-grid chart-grid-tiers chart-grid-tiers-compact",
  only 22 has `data-highlight`, it reads "22 Speculative, your hand", and every cell's markup other than the
  highlight equals the non-compact grid's.
- Verification: unit `src/ui/TierGrid.test.tsx::compact adds only the compact class`

### SPEC-06: Tallest Basic feedback with the grid fits, no scroll, axe, colours, marker
- Verifies: AC#2, AC#3, DoD#1, DoD#2, DoD#6, DoD#7, DoD#8, DoD#10
- Behaviour: New `SWEEP_STATES` entry "Basic drill feedback with tier grid, storage notice, deck progress and End
  deck, longest reason", `drillCard: true`, appended at the end. `open`: `screenFixtureHtml` of back link, h1
  "Basic drill", `DeckProgress {answered: 20, total: 20}`, `EndDeck`, and `BasicCardView` with
  `dealBasicCard(createRandom(1), hand)` where `hand` is the first longest `basicReason` (loop as `:345-349`),
  `pick: tierOf(hand)` (the shown tier, never a fixed "Premium"); then (A-3) prepend
  `<header class="storage-notice"><p role="status">Progress won't be saved on this device</p></header>` to
  `#root`. Waits for the Feedback status (scoped to `#app-root`), Continue and the "Tiers" caption. Shared checks
  run (axe, 44 px targets, no horizontal scroll 320–1440, fit at 375 × 667 and project viewport, same origin).
  `check`:
  (a) 169 `tbody td`, one `td[data-highlight]` with `data-hand` = `hand`; `ul.hole-cards` is not visible.
  (b) Computed backgrounds of AA, AQs, KQo, 22, 72o equal the resolved `--tier-premium…--tier-trash` tokens
  (as `:1724-1745`), 5 distinct.
  (c) After `html { filter: grayscale(1) }`: highlighted td `outline-style` "solid", `outline-width` "3px"; every
  other td `outline-style` "none"; the highlighted td's `.chart-hand` and `.chart-tier` each have a bounding box
  wider than 1 px and their text is `hand` and its number.
  (d) At widths 320, 375, 559, 560 and 1440: no `.chart-grid td` has `scrollWidth > clientWidth`; at 375 the td
  computed `font-size` is "8px" and at 560 "12px" (viewport restored in `finally`).
  (e) At 375 × 667, `#app-root` bottom ≤ 659 (TASK-1.17 spare line).
  (f) `expectInView(page, '.feedback-continue', name)`.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "tier grid"`

### SPEC-07: Existing Basic states still pass with the grid
- Verifies: DoD#2, DoD#6, DoD#7, DoD#10
- Behaviour: Given the unchanged states "Basic drill graded", "Basic drill graded, progress won't be saved" and
  "Hand tiers practice feedback, longest reason" (now showing the grid via `BasicCardView`), When the sweep runs in
  all 6 projects, Then each passes axe, targets, no horizontal scroll and the drill-card fit.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Basic drill graded|Hand tiers practice feedback"`

### SPEC-08: Quality gates and the full suite
- Verifies: DoD#3, DoD#4, DoD#5, DoD#8
- Behaviour: Given the change, When the suite, lint, typecheck and coverage run, Then all pass with 0 warnings,
  `src/core/**` ≥ 90 % lines, overall ≥ 70 %, and the whole e2e suite passes with only the §10 re-pin.
- Verification: command `npm test && npm run lint && npm run typecheck && npx playwright test`

### SPEC-09: README describes the Basic feedback grid
- Verifies: DoD#9
- Behaviour: The Basic feedback paragraph says that, once answered, the hole cards are hidden and the compact tier
  grid (`TierGrid` with `compact` and `highlight`) shows under the feedback, each cell "<hand> <number>", the hand's
  cell outlined and read as "<hand> <Tier>, your hand", and a tap on it does not continue; lesson 1 practice shows
  the same grid. The Tiers view paragraph notes `TierGrid` is shared with the Basic feedback.
- Verification: command `grep -n "TierGrid" README.md`

## 7. Edge cases
- Pairs/suited/offsuit: the highlight is by class (SPEC-01 AKo, SPEC-02 72o, SPEC-05 22).
- Lesson 1 practice and deck retries: they render `BasicCardView`, so they get the grid; the practice sweep state
  covers fit (SPEC-07).
- Double tap on an answer: the second tap lands where the hole cards were, now the guarded Feedback section;
  locked `src/ui/Feedback.double-tap.test.tsx` and `e2e/feedback-double-tap.spec.ts` passed on the prototype.
- 320 px: page 644 px tall in the tallest state; only horizontal scroll and clipping are checked there (SPEC-06 d).
- Breakpoint 559/560 px: two-line vs one-line, both unclipped (SPEC-06 d).
- Invalid input, storage, concurrency, permissions: N/A — bundled data only.

## 8. Security considerations
N/A in substance: no new input, request, storage, dependency or randomness; React escapes all text. The sweep's
origin check covers DoD#8.

## 9. Non-functional
- Fit, tallest state, macOS fonts: 626 px at 375 × 667 (41 px spare; ≥ 30 px for Linux), 574 at 1280 × 800 and
  390 × 844. Grid 251 px tall below 560 px wide, 217 px from 560 px.
- Cells: 24.4 × 17 px at 375, 20.5 × 17 at 320 (8 px text); 37.6–43.4 px wide, 13 px rows at ≥ 560 (12 px text).
  Colours/contrast unchanged from TASK-8.4 Q-2 (5.47–13.82 : 1).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Basic drill → answer a card
- New tests: `src/ui/BasicDrill.tiers.acceptance.test.tsx` → SPEC-01..04; `src/ui/TierGrid.test.tsx` → SPEC-05;
  additive sweep state → SPEC-06. Loops over 169 cells end with a bare `}, 30_000);`.
- Locked-test re-pin (orchestrator unlocks; no assertion dropped):
  - `src/ui/BasicDrill.feedback.test.tsx` (owners TASK-6.1, TASK-6.6), test "JJ picked Strong is Acceptable and
    shows only the picked tier and the hand tier" (`:138-153`). Reason: the grid adds 169 hidden tier names to
    `joinedText(el)`, so the tier-word list `['Strong', 'Premium', 'Premium']` fails. Re-pin: count tier words in a
    clone of `el` with its `table` removed; keep `expect(joinedText(el)).not.toMatch(/also\s*ok/i)` on the whole
    `el`:
    ```ts
    const text = joinedText(el);
    const outsideGrid = el.cloneNode(true) as HTMLElement;
    outsideGrid.querySelector('table')?.remove();
    expect(joinedText(outsideGrid).match(/\b(Premium|Strong|Playable|Speculative|Trash)\b/g)).toEqual([
      'Strong', 'Premium', 'Premium',
    ]);
    expect(text).not.toMatch(/also\s*ok/i);
    ```
  - `e2e/layout-sweep.spec.ts`: additive only (one entry appended). Owners: TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5,
    3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6, 8.2, 8.3, 8.4.
  - No other locked file changes (prototype: TASK-4.1 `BasicDrill.test.tsx`, TASK-6.2/6.3/6.5 files, TASK-4.3
    `e2e/hole-cards.spec.ts` and every e2e spec pass unchanged).
- End-to-end scenario for the Judge: `npm run dev` at 375 × 667 in Chromium and WebKit. Basic drill → answer: the
  hole cards go, the feedback and a "Tiers" grid appear with no scroll, one outlined cell whose text is the dealt
  class and its tier number; tapping the grid does nothing; Continue brings back hole cards and answers, no grid.
  Repeat at 320 (no horizontal scroll) and 1280 (one-line cells). Lesson 1 practice: answer a card, same grid.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-6.7/qa.md`.
