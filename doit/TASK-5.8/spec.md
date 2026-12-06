# Spec: TASK-5.8 — Drill an Advanced card in an unopened spot and see my hand, the table and my seat

Status: READY (approved 2026-12-06)
Task: TASK-5.8 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-003.2, REQ-010.1, REQ-016.1–016.3, REQ-017.1, REQ-017.9 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This is the first Advanced drill slice (tracer bullet). Home gets the "Advanced drill" entry (`#/advanced`, third, after
Basic drill). Opening it deals one Advanced card in an unopened spot (level 1: UTG to BTN and SB) through the seeded
random source: a spot, a hand class, a concrete two-card deal (Basic suit rules) and the prior action (every seat before
the learner folds), modelled as an ordered list of `{seat, kind}` that the TASK-5.1 classifier reads as `unopened`. The
screen shows the two code-drawn hole cards (the existing `PlayingCard`), a compact 9-seat table diagram with the
learner's seat highlighted, the dealer button on the BTN and the SB and BB blinds posted, and the learner's seat as
"<seat> (<group>)". Prior-action markers and text (TASK-5.9) and answer buttons (TASK-5.10) are not part of this story.

## 2. Scope
- In scope:
  - `src/core/prior-action/seat-action.ts`: the display-side prior-action model `SeatAction {seat, kind}` with
    `kind: fold | limp | complete | call | raise | re-raise`, and `toClassifierActions` mapping it to the TASK-5.1
    classifier's `PriorAction` (D-3).
  - `src/core/deal/advanced-card.ts`: `UNOPENED_SPOTS` (the 8 level-1 spots), `priorActionFor(spot)` (unopened only;
    other situations throw until TASK-5.2–5.5), `dealAdvancedCard(random, spots?)` (D-4).
  - `src/ui/TableDiagram.tsx`: the 9-seat diagram (seats, learner highlight, dealer button, posted blinds, the
    "Your seat" label in the felt centre) and the pure `seatSlot` geometry.
  - `src/ui/AdvancedDrill.tsx`: `AdvancedDrill` (the routed screen; deals once per mount) and `AdvancedCardView`
    (renders a given card; used by the screen and by fixture tests).
  - `src/ui/advanced-fixtures.ts`: test-only fixture cards for all 9 seats (BB is a limpers card), never imported by
    production code (same rule as `src/ui/stub-routes.tsx:3`).
  - Registering `{ id: 'advanced', label: 'Advanced drill', path: '/advanced', order: 3, Screen: AdvancedDrill }` in
    `ROUTES`; layout CSS in `src/ui/app.css`.
  - One new e2e journey file for AC#7 (fixture cards in Chromium and WebKit), using a server-rendered fixture page.
  - One appended layout-sweep state ("Advanced drill card", `drillCard: true`) and the locked-test re-pins that adding a
    third Home entry forces (D-2, Q-2).
  - README: an "Advanced drill" paragraph.
- Not doing:
  - Prior-action markers on seats and the one line of text (TASK-5.9); fold/limp/raise visuals of any kind.
  - Answer buttons, grading, feedback, Continue, the next card, keyboard shortcuts (TASK-5.10, 5.12, E06). After the
    card is shown the screen stays on it until the learner goes Back to Home; re-opening the screen deals a new card.
  - Prior actions for limpers, raise, raise-and-calls, re-raise, re-raise-not-mine and blind-defence situations
    (TASK-5.2–5.5); the level-aware dealer (TASK-5.7); decks, timers, storage, answer records (E07, E10).
  - Changes to `classifyPriorAction`, `PriorAction`, `drawAdvancedCard`, `DRILLABLE_SPOTS`, `dealBasicCard`,
    `PlayingCard` or `card-art.ts`. Extracting a shared hole-cards component out of `BasicDrill.tsx`.
  - Porting TLH Trainer's table art (felt texture, avatars, chips, `TableArt.tsx`) or its palette (TASK-2.15). The
    requirements ask for "a 9-seat table diagram" only (REQ-016.2), so no TLH visuals are copied (caller rule).
  - A URL seed hook, new npm scripts, CI or Playwright config changes, slow tests.
- Scope budget: files=19, lines=950   (seat-action ~25 + test ~40; advanced-card ~55 + test ~170; TableDiagram ~75 + test ~45; AdvancedDrill ~55 + test ~210; advanced-fixtures ~45; routes 2; app.css ~75; App.test 2; BasicDrill.test 2; Learn.test 4; smoke 3; layout-sweep ~15; advanced-card e2e ~45; home-fixture ~15; README ~15)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The route is `{ id: 'advanced', label: 'Advanced drill', path: '/advanced', order: 3 }` | yes | `ACTIVITIES` fixes id `advanced`, label and position 3 (`src/ui/routes.ts:37-45`); `routeTableErrors` enforces label and order (`src/ui/routes.ts:50-80`); the path follows the `/<id>` convention of `learn` and `basic` (`src/ui/routes.ts:17-18`) and of `SEVEN_STUB_ROUTES` (`src/ui/stub-routes.tsx:4-10`) | `/adv` |
| A-2 | `AdvancedDrill` takes one optional test prop `seed` (default `clockSeed()`), creates one stream in a lazy `useState` initialiser and deals one card from it per mount. Routes render it with no props | yes | Same pattern as `BasicDrill` (`src/ui/BasicDrill.tsx:12-22`); no next card exists until TASK-5.10 | Inject a `Random`; a URL seed |
| A-3 | Fixture cards (test-only, `src/ui/advanced-fixtures.ts`) all hold AKo as Ah Kd. UTG…SB are unopened cards whose prior action is every earlier seat folding. BB is a limpers card: UTG and UTG+1 fold, MP limps, LJ, HJ, CO, BTN and SB fold (one limper, valid by REQ-017.2) | yes | AC#5 names AKo as Ah Kd; AC#7/#8 need a BB card this story does not deal. A test checks each fixture classifies back to its situation, so a wrong fixture fails | A different hand per seat; SB completing for the BB fixture |
| A-4 | The hole-card markup is the same as the Basic card: `<ul class="hole-cards" aria-label="Hole cards">` with two `<li><PlayingCard/></li>` in deal order (the hand class's first rank first) | yes | Reuses `PlayingCard` and the `.hole-cards` CSS (`src/ui/BasicDrill.tsx:36-42`, `src/ui/app.css:47-53`) and the `[data-card]` test hook; deal order comes from `dealBasicCard` (`src/core/deal/basic-deal.ts:21-35`) | Extract a shared `HoleCards` component (touches `BasicDrill.tsx`) |
| A-5 | Test hooks: each seat is `li[data-seat="<seat>"]` in `ul[aria-label="Table"]`; the learner's seat alone has `aria-current="true"`; the dealer button is `[data-part="dealer"]`, a posted blind `[data-part="blind"]`, the seat label `[data-part="your-seat"]` | yes | Stable hooks that state behaviour, not styling; `aria-current` is also the semantic highlight for screen readers, and the CSS highlight keys off it, so they can't disagree | Class names; `data-you` |
| A-6 | The diagram has a fixed height of 184 px and full content width; the learner sits at bottom centre and the other seats follow clockwise in acting order (section 5 `seatSlot`). Seat boxes, dealer button and blind chips stay inside each seat's box, so the layout is the same size for every learner seat | yes | At 375 × 667 the card (back link, heading, cards, diagram) is about 480 px tall, leaving about 185 px for TASK-5.10's answer buttons. One sweep state is then representative of all 9 seats | Fixed seat positions (UTG always top-left) |
| A-7 | CSS is layout only, like the rest of `app.css` (`src/ui/app.css:1`): borders and weights, the system colours `Canvas`/`CanvasText` for seat-box backgrounds, no brand colours. The learner's seat is shown by a 3 px border and bold text, not colour | yes | The palette is TASK-2.15; REQ-046.2 asks for text/shape cues, not colour alone | TLH felt green now |
| A-8 | The layout sweep reaches the new state through Home (`goto('/')`, click "Advanced drill") with the normal clock, and its `check` runs `expectInView` on the table's seats | yes | Same route as the Basic drill states (`e2e/layout-sweep.spec.ts:37-45`, TASK-4.1 A-6). `expectInView` is the existing helper for "cut off" checks (`e2e/support/layout.ts:139-187`). A-6 makes the state representative of every seat | Fix the clock to one seed |
| A-9 | The AC#7 e2e renders the fixture cards as a standalone page: server-rendered `AdvancedCardView` with the real `app.css` inline, through a new `screenFixtureHtml(element)` in `e2e/support/home-fixture.ts` that `homeFixtureHtml` then uses | yes | The app cannot deal a BB limpers card; TASK-2.9 D-1 used the same technique for Home with seven activities (`e2e/support/home-fixture.ts:9-18`). No test-only code ships | A URL hook that injects a fixture card into the app |

## 3. Current system
- Routing and Home: `RouteEntry {id, label, path, order, Screen}` and `ROUTES` (Learn, Basic drill) in
  `src/ui/routes.ts:4-19`; `ACTIVITIES` lists the seven REQ-010.1 activities with `advanced` third
  (`src/ui/routes.ts:37-45`); `routeTableErrors` (`src/ui/routes.ts:50-80`) is run on `ROUTES` by
  `src/ui/route-table.test.ts:17-20` and `src/ui/Learn.test.tsx:72`. `App` draws "Back to Home" above any routed screen
  (`src/ui/App.tsx:20-29`). Home order is by `order` (`src/ui/routes.ts:27-29`).
- Advanced deal: `DRILLABLE_SPOTS` (47 spots, chart order) and `drawAdvancedCard` (spot then hand class, two `pick`s)
  in `src/core/deal/advanced-deal.ts:24-34`. Unopened drillable spots are UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB
  (`src/core/chart/chart.ts:52-60`: `spotsOf('unopened', [...OPENERS, 'SB'])`; none excluded,
  `src/core/deal/advanced-deal.ts:11-17`). Level 1 is exactly `['unopened']` (`src/core/level/level.ts:9-16`).
- Suits: `dealBasicCard(random, hand)` deals a concrete pair of cards with the REQ-015.1 rules, 1 draw for suited,
  2 for offsuit and pairs, first rank first (`src/core/deal/basic-deal.ts:16-35`). Card model `Card` 0..51,
  `cardRank`, `cardSuit`, `formatCard` (`src/core/cards/cards.ts`).
- Classifier: `PriorAction {seat, type: 'fold' | 'call' | 'raise'}` and `classifyPriorAction(actions, learner)`
  (`src/core/prior-action/prior-action.ts:4-36`): no raise and no non-learner call → `unopened`; limps and SB
  completions are `call`, a re-raise is a second `raise`.
- Seat label: `seatLabel(seat)` → "UTG+1 (Early)" (`src/core/seat/seat-group.ts:34-36`); groups at
  `src/core/seat/seat-group.ts:18-28`. Seat order `SEATS` (`src/core/chart/chart.ts:38`).
- Random: `createRandom(seed)`, `pick`, `int`, `clockSeed()` (`src/core/random/random.ts`); lint forbids
  `Math.random` outside it (`eslint.config.js:83-97`). Pure modules (`src/core/**`) may not import React/UI/storage
  (`eslint.config.js:9,69-82`).
- Cards UI: `PlayingCard` renders `<span class="playing-card" role="img" aria-label="Ace of hearts" data-card="Ah">`
  with an inline SVG face (`src/ui/cards/PlayingCard.tsx:86-95`). The only "no svg" check is on the Basic card and is
  scoped to `BasicDrill` (`src/ui/BasicDrill.test.tsx:112-130`); no locked test constrains the Advanced screen.
- Tests: Vitest, node env; DOM tests opt in with `// @vitest-environment happy-dom` and use `react-dom/client` + `act`
  (`src/ui/BasicDrill.test.tsx:1-47`). 10,000-deal property tests run in the normal suite
  (`src/core/deal/advanced-deal.test.ts:51-68`, `src/core/deal/basic-card-set.test.ts:11`). Coverage thresholds 70%
  overall, 90% `src/core/**` (`vite.config.ts:37-46`).
- E2E: specs other than smoke and the sweep run in `chromium-375x667` and `webkit-375x667` only
  (`playwright.config.ts:4,13-33`). E2E may import `src/` modules and server-render React (`e2e/support/home-fixture.ts:1-18`,
  `e2e/basic-drill-seed.spec.ts:1-6`). Sweep: `SWEEP_STATES` at `e2e/layout-sweep.spec.ts:28-174`; each state gets axe,
  origin, 44 px targets, horizontal scroll at 7 widths and (for `drillCard`) the 375 × 667 fit
  (`e2e/layout-sweep.spec.ts:176-193`).
- Locked tests that pin "Home lists exactly Learn and Basic drill" and so break when Advanced drill is registered:
  `e2e/smoke.spec.ts:44-47` (TASK-1.1, 2.2, 3.1, 4.1), `src/ui/BasicDrill.test.tsx:155-162` (TASK-4.1, 6.1),
  `src/ui/Learn.test.tsx:68-71,86-89` (TASK-3.1); and `src/ui/App.test.tsx:5-9` (not locked). Precedent for the
  re-pin: TASK-3.1 D-6 / Q-3 (`doit/TASK-3.1/spec.md:104`). Other Home tests use stubs or derive from `ROUTES`
  (`src/ui/App.routing.test.tsx:73-81`, `src/ui/Home.activities.test.tsx`) and keep passing.
- TLH Trainer (read only): its table (`limitholdem/src/ui/table/Table.tsx`, `styles.css` `.table-felt` 372 px tall)
  is far too large for 375 × 667 with cards. Its seat ring places the user at bottom centre and the rest clockwise
  (`limitholdem/src/table/table-view.ts:197-205`); this story uses the same idea with its own geometry (A-6) and copies
  no TLH art.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/deal/advanced-deal.ts` → `DRILLABLE_SPOTS` (source of `UNOPENED_SPOTS`), `AdvancedCard` (base type).
  - `src/core/deal/basic-deal.ts` → `dealBasicCard` for the concrete suits (no new suit code).
  - `src/core/prior-action/prior-action.ts` → `classifyPriorAction`, `PriorAction` (checks; unchanged).
  - `src/core/seat/seat-group.ts` → `seatLabel` for "<seat> (<group>)".
  - `src/core/chart/chart.ts` → `SEATS`, `Seat`, `SpotId`; `src/core/chart/hand-class.ts` → `HAND_CLASSES`.
  - `src/core/random/random.ts` → `createRandom`, `pick`, `clockSeed`.
  - `src/core/level/level.ts` → `LEVEL_SITUATIONS[1]` (test cross-check that the unopened spots are level 1).
  - `src/ui/cards/PlayingCard.tsx` → hole cards; `src/ui/app.css` `.hole-cards`, `.visually-hidden`.
  - `src/ui/BasicDrill.test.tsx:12-60` → happy-dom mount/settle/click helpers pattern.
  - `e2e/support/home-fixture.ts` → fixture page wrapper; `e2e/support/layout.ts` → `expectInView`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Look and text of the Advanced card (section 5 "Screen layout"): h1 "Advanced drill"; the two hole cards; below them a 184 px table diagram: an outlined oval "felt" with 9 small seat boxes around it, learner at bottom centre and the rest clockwise in acting order; each box shows the seat name; the learner's box has a 3 px border and bold text; the BTN box holds a round "D" dealer button; the SB box holds a chip reading "½ BB" and the BB box one reading "1 BB"; the felt centre reads "Your seat" (small) above the seat label "CO (Late)" (bold). | Fixed seat positions (UTG always top-left); blind chips "½" / "1" or "SB" / "BB"; label as a line above the diagram ("Your seat: CO (Late)"); TLH's felt art | Learner at bottom matches TLH and a real table, so the spot reads at a glance; putting the label in the felt centre costs no height; chips with "BB" units are unambiguous with no stakes in the app | yes (user-visible look and text) | Q-1 |
| D-2 | Locked-test re-pins (section 5 "Locked files"): append one `SWEEP_STATES` entry to `e2e/layout-sweep.spec.ts`; add "Advanced drill" to the expected Home entries in `e2e/smoke.spec.ts`, `src/ui/BasicDrill.test.tsx`, `src/ui/Learn.test.tsx` (and unlocked `src/ui/App.test.tsx`). | Keep Advanced drill out of production `ROUTES` (fails AC#1); a separate sweep file (breaks the Lean CI rule) | AC#1 needs the entry on the real Home, and four tests pin "only Learn and Basic drill". No assertion is removed or loosened; lists and counts stay exact | yes (locked test edit) | Q-2 |
| D-3 | Prior-action model: `SeatAction {seat: Seat; kind: ActionKind}` with `ActionKind = 'fold' \| 'limp' \| 'complete' \| 'call' \| 'raise' \| 're-raise'`, an ordered list in acting order, blind posts excluded. `toClassifierActions` maps fold → fold; limp, complete, call → call; raise, re-raise → raise. The classifier and its `PriorAction` stay as they are | Change `PriorAction.type` to the six kinds (edits TASK-5.1's classifier and its locked tests); keep only the 3-type model (TASK-5.9 then can't tell a limp from a call or a raise from a re-raise) | The task fixes the six-kind `{seat, kind}` shape for TASK-5.9's diagram and text; the mapping is exactly how the classifier already reads limps, completions and re-raises (`src/core/prior-action/prior-action.ts:18-36`) | no | n/a |
| D-4 | Deal: `dealAdvancedCard(random, spots = UNOPENED_SPOTS)` = `spot = random.pick(spots)`, then `hand = random.pick(HAND_CLASSES)`, then `cards = dealBasicCard(random, hand).cards`, then `prior = priorActionFor(spot)` (no draws for unopened). Uniform over the 8 spots, then over 169 classes, then over the class's combos | Weight spots by level or by hand frequency (TASK-5.7, TASK-7.11); call `drawAdvancedCard` and reject non-unopened spots (wastes draws) | Same distribution choices already approved for Advanced spots (`src/core/deal/advanced-deal.ts:28-34`) and Basic suits (TASK-4.1 D-6, `src/core/deal/basic-deal.ts:16-35`); `spots` lets TASK-5.7 pass the unlocked spots without changing the signature | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/prior-action/seat-action.ts` — create: `ActionKind`, `ACTION_KINDS`, `SeatAction`, `toClassifierActions` (D-3).
- `src/core/prior-action/seat-action.test.ts` — create: unit (SPEC-11).
- `src/core/deal/advanced-card.ts` — create: `DealtAdvancedCard`, `UNOPENED_SPOTS`, `priorActionFor`, `dealAdvancedCard` (D-4).
- `src/core/deal/advanced-card.test.ts` — create: acceptance property tests and units (SPEC-02, 03, 04, 09, 10, 12).
- `src/ui/TableDiagram.tsx` — create: `TableDiagram`, `seatSlot`.
- `src/ui/TableDiagram.test.ts` — create: unit for `seatSlot` (SPEC-13).
- `src/ui/AdvancedDrill.tsx` — create: `AdvancedDrill`, `AdvancedCardView`.
- `src/ui/AdvancedDrill.test.tsx` — create: acceptance DOM tests, happy-dom (SPEC-01, 05, 06, 08, 14).
- `src/ui/advanced-fixtures.ts` — create: test-only `ADVANCED_FIXTURES` (A-3).
- `src/ui/routes.ts` — modify: import `AdvancedDrill`; add the `advanced` entry (A-1).
- `src/ui/app.css` — modify: `.table-diagram`, `.table-felt`, `.table-you`, `.table-seats`, `.seat`, `.dealer-button`, `.blind-chip` rules.
- `src/ui/App.test.tsx` — modify (not locked): expected markup gains the Advanced drill entry.
- `src/ui/BasicDrill.test.tsx` — modify (locked, Q-2): expected Home entries and `ROUTES`.
- `src/ui/Learn.test.tsx` — modify (locked, Q-2): expected Home entries (twice).
- `e2e/smoke.spec.ts` — modify (locked, Q-2): Home control counts and link list.
- `e2e/layout-sweep.spec.ts` — modify (locked, Q-2): one appended `SWEEP_STATES` entry.
- `e2e/advanced-card.spec.ts` — create: the story's one e2e journey (SPEC-07).
- `e2e/support/home-fixture.ts` — modify: export `screenFixtureHtml(element)`; `homeFixtureHtml` uses it (A-9).
- `README.md` — modify: "Advanced drill" paragraph (SPEC-16).

### Locked files this story must change (orchestrator unlocks under each owner with reason "TASK-5.8 Q-2")
| File | Owners (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1, 2.7, 2.9, 3.1, 4.1, 6.1 | Append one `SWEEP_STATES` entry "Advanced drill card" (below) after "Hand tiers last page"; nothing else changes | +1 generated test per project |
| `e2e/smoke.spec.ts` | TASK-1.1, 2.2, 3.1, 4.1 | In "Home's only interactive controls are the registered activity entries": `toHaveCount(2)` → `toHaveCount(3)` on lines 44 and 46; `toHaveText(['Learn', 'Basic drill'])` → `toHaveText(['Learn', 'Basic drill', 'Advanced drill'])` on line 47 | unchanged |
| `src/ui/BasicDrill.test.tsx` | TASK-4.1, 6.1 | In "Home lists Basic drill, which opens a dealt card, and Back to Home returns": append `['Advanced drill', '#/advanced']` to the expected entries (after line 157) and `{ id: 'advanced', path: '/advanced', order: 3 }` to the expected `ROUTES` (after line 161). `entries[1]` stays Basic drill | unchanged |
| `src/ui/Learn.test.tsx` | TASK-3.1 | In "Home lists Learn first, before Basic drill, …": append `['Advanced drill', '#/advanced']` to both expected `homeEntries` lists (after lines 70 and 88) | unchanged |
| `src/ui/App.test.tsx` | not locked | Exact markup gains `<li><a href="#/advanced">Advanced drill</a></li>` after the Basic drill item; the test name gains "and Advanced drill" | unchanged |

Appended sweep state (exact):
```ts
  {
    name: 'Advanced drill card',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Advanced drill' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
      await expect(page.locator('ul[aria-label="Hole cards"] [data-card]')).toHaveCount(2);
      await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
```

### Components, interfaces and data
`src/core/prior-action/seat-action.ts` (pure):
```ts
export type ActionKind = 'fold' | 'limp' | 'complete' | 'call' | 'raise' | 're-raise';
export const ACTION_KINDS: readonly ActionKind[];          // the six, in that order
export interface SeatAction { readonly seat: Seat; readonly kind: ActionKind }
/** Same order and seats; fold→fold, limp|complete|call→call, raise|re-raise→raise. Input untouched. */
export function toClassifierActions(actions: readonly SeatAction[]): PriorAction[];
```

`src/core/deal/advanced-card.ts` (pure):
```ts
/** A dealt Advanced card: spot, hand class, the two hole cards (first rank first), and the prior action. */
export interface DealtAdvancedCard extends AdvancedCard {
  readonly cards: readonly [Card, Card];
  /** Every action before the learner, in acting order, blind posts excluded. */
  readonly prior: readonly SeatAction[];
}
/** The 8 level-1 spots: DRILLABLE_SPOTS with situation 'unopened' (UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB). */
export const UNOPENED_SPOTS: readonly SpotId[];
/** unopened: one {seat, kind:'fold'} per seat before spot.seat in SEATS order ([] for UTG). */
export function priorActionFor(spot: SpotId): SeatAction[];
/** spot = pick(spots), hand = pick(HAND_CLASSES), cards = dealBasicCard(random, hand).cards, prior = priorActionFor(spot). */
export function dealAdvancedCard(random: Random, spots?: readonly SpotId[]): DealtAdvancedCard;
```

`src/ui/TableDiagram.tsx`:
```ts
/** Centre of `seat`'s box in % of the diagram box, with `learner` at bottom centre. */
export function seatSlot(seat: Seat, learner: Seat): { left: number; top: number };
export function TableDiagram({ learner }: { readonly learner: Seat }): JSX.Element;
```

`src/ui/AdvancedDrill.tsx`:
```ts
export function AdvancedCardView({ card }: { readonly card: DealtAdvancedCard }): JSX.Element; // h1, cards, diagram
export interface AdvancedDrillProps { readonly seed?: number }   // test hook; route passes none
export function AdvancedDrill({ seed }: AdvancedDrillProps): JSX.Element; // deals once per mount (A-2)
```

`src/ui/advanced-fixtures.ts` (test-only; header comment "Test-only … Never import from production code."):
`ADVANCED_FIXTURES: Readonly<Record<Seat, DealtAdvancedCard>>` built per A-3 with `makeCard` (Ah = `makeCard(12, 2)`,
Kd = `makeCard(11, 1)`).

### Screen layout (markup contract; D-1)
```html
<h1>Advanced drill</h1>
<ul class="hole-cards" aria-label="Hole cards"><li><PlayingCard Ah/></li><li><PlayingCard Kd/></li></ul>
<div class="table-diagram">
  <div class="table-felt" aria-hidden="true"></div>
  <p class="table-you"><span>Your seat</span> <strong data-part="your-seat">CO (Late)</strong></p>
  <ul class="table-seats" aria-label="Table">
    <li class="seat" data-seat="UTG" style="left:…%;top:…%"><span>UTG</span></li>
    …
    <li class="seat" data-seat="CO" aria-current="true" style="…"><span>CO</span></li>
    <li class="seat" data-seat="BTN" style="…"><span>BTN</span>
      <span class="dealer-button" data-part="dealer"><span aria-hidden="true">D</span><span class="visually-hidden">Dealer button</span></span></li>
    <li class="seat" data-seat="SB" style="…"><span>SB</span>
      <span class="blind-chip" data-part="blind">½ BB<span class="visually-hidden"> posted</span></span></li>
    <li class="seat" data-seat="BB" style="…"><span>BB</span>
      <span class="blind-chip" data-part="blind">1 BB<span class="visually-hidden"> posted</span></span></li>
  </ul>
</div>
```
- The 9 `li` are in `SEATS` order (UTG … BB) whatever the learner's seat; position comes only from `style`.
- `.table-diagram`: `position: relative; height: 184px; margin: 16px 0`. `.table-felt`: absolute, inset 20% 14%,
  `border: 2px solid; border-radius: 50%`. `.table-you`: absolute, centred in the felt, text-align centre, the
  caption 0.75rem, the label bold. `.seat`: absolute, `transform: translate(-50%, -50%)`, `max-width: 64px`,
  `padding: 2px 6px`, `border: 1px solid; border-radius: 6px`, `font-size: 0.75rem`, `background: Canvas;
  color: CanvasText`, centred column. `.seat[aria-current='true']`: `border-width: 3px; font-weight: bold`.
  `.dealer-button`: inline round 16 px marker. `.blind-chip`: second line, `font-size: 0.6875rem`.
- No seat, chip or button is interactive; the only control on the screen is the shell's "Back to Home" link.

### Rules and algorithms
- `UNOPENED_SPOTS = DRILLABLE_SPOTS.filter(s => s.situation === 'unopened')` → seats UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB
  in that order (8 spots).
- `priorActionFor({seat, situation})`: if `{seat, situation}` is not in `DRILLABLE_SPOTS` → `RangeError('Not a drillable
  spot: <seat> <situation>')`; if situation ≠ 'unopened' → `RangeError('No prior action yet for <seat> <situation>')`;
  else `SEATS.slice(0, SEATS.indexOf(seat)).map(seat => ({ seat, kind: 'fold' }))`.
  Examples: UTG → `[]`; CO → 5 folds UTG, UTG+1, MP, LJ, HJ; SB → 7 folds UTG … BTN.
- `dealAdvancedCard` draw order is fixed (D-4): `pick(spots)`, `pick(HAND_CLASSES)`, then `dealBasicCard`'s 1–2 draws.
  Equivalent stream: `b.pick(UNOPENED_SPOTS)`, `b.pick(HAND_CLASSES)`, `dealBasicCard(b, hand)`.
- `seatSlot(seat, learner)`: `k = (SEATS.indexOf(seat) − SEATS.indexOf(learner) + 9) mod 9`; `θ = 90° + 40°·k`;
  `left = round1(50 + 38·cos θ)`, `top = round1(50 + 40·sin θ)` (y grows downward, so k = 0 is bottom centre and k = 1
  is bottom-left: clockwise in acting order). `round1` rounds to one decimal and turns −0 into 0.
  Worked values (k → left, top): 0 → 50, 90; 1 → 25.6, 80.6; 2 → 12.6, 56.9; 3 → 17.1, 30; 4 → 37, 12.4;
  5 → 63, 12.4; 6 → 82.9, 30; 7 → 87.4, 56.9; 8 → 74.4, 80.6.
  At 320 px viewport (288 px content) the outermost centres are 36 px from each edge, so a box ≤ 64 px wide stays in view.

### Error handling and configuration
- `priorActionFor` errors as above; `dealAdvancedCard(random, [])` throws `RangeError('pick needs a non-empty list')`
  from `pick` (`src/core/random/random.ts:93-96`); spots outside the unopened set throw from `priorActionFor`.
- `seatSlot` is total over `Seat × Seat` (typed); no runtime errors. `AdvancedCardView` trusts its typed input
  (`PlayingCard` already throws on an invalid card, `src/ui/cards/PlayingCard.tsx:33`).
- No settings, no storage, no network.

## 6. Behaviour specification

### SPEC-01: Home lists Advanced drill third and it opens the Advanced drill screen
- Verifies: AC#1
- Behaviour: Given the production `ROUTES`, When `App` renders at `/`, Then the Activities nav lists exactly
  `[['Learn','#/learn'], ['Basic drill','#/basic'], ['Advanced drill','#/advanced']]`, `ROUTES` contains
  `{id:'advanced', path:'/advanced', order:3}`, `routeTableErrors(ROUTES)` is `[]`, and Home built from `ROUTES` plus
  the Focus, Chart, Progress and Settings stubs of `SEVEN_STUB_ROUTES` lists the seven labels in REQ-010.1 order
  (Advanced drill after Basic drill, before Focus drill). When Advanced drill is clicked, Then the hash is
  `#/advanced`, the only h1 is "Advanced drill", two `[data-card]` and nine `ul[aria-label="Table"] li` are shown, and
  "Back to Home" (`#/`) returns to Home with h1 "LimitFlash". In the browser, Home's only controls are the three
  entries in that order.
- Verification: acceptance `src/ui/AdvancedDrill.test.tsx::Home lists Advanced drill after Basic drill and before Focus drill, and it opens the Advanced drill screen and returns to Home`, acceptance `e2e/smoke.spec.ts::Home's only interactive controls are the registered activity entries`

### SPEC-02: Unopened cards have every seat before the learner folding
- Verifies: AC#2
- Behaviour: Given `createRandom(1)`, When `dealAdvancedCard` deals 10,000 cards, Then every card's spot is in
  `UNOPENED_SPOTS`, all 8 unopened spots (UTG … BTN, SB) occur, and every card's `prior` equals
  `SEATS.slice(0, SEATS.indexOf(seat))` mapped to `{seat, kind:'fold'}` — every seat before the learner exactly once,
  in acting order, no `limp`, `complete`, `call`, `raise` or `re-raise`, and no seat at or after the learner. And for
  each of the 8 spots, `priorActionFor(spot)` gives the same list (UTG → `[]`, SB → 7 folds).
- Verification: acceptance `src/core/deal/advanced-card.test.ts::10,000 unopened Advanced cards have every seat before the learner folding and nothing else`

### SPEC-03: The classifier reads every dealt prior action as unopened
- Verifies: AC#3
- Behaviour: Given `createRandom(2)`, When 10,000 cards are dealt, Then
  `classifyPriorAction(toClassifierActions(card.prior), card.spot.seat)` is `'unopened'` and equals
  `card.spot.situation` for every card.
- Verification: acceptance `src/core/deal/advanced-card.test.ts::the classifier returns unopened for the prior action of 10,000 dealt cards`

### SPEC-04: Hole cards are a concrete deal of the hand class
- Verifies: AC#4
- Behaviour: Given `createRandom(3)`, When 10,000 cards are dealt, Then each card has two distinct `Card`s whose ranks
  are the hand class's ranks in class order (`RANK_CHARS[cardRank(c)]` = class chars 0 and 1); suited classes share one
  suit; offsuit classes and pairs have two different suits; all four suits occur among first cards and among second
  cards; every one of the 169 classes occurs.
- Verification: acceptance `src/core/deal/advanced-card.test.ts::10,000 dealt Advanced cards follow the hand class and suit rules and use every suit`

### SPEC-05: An AKo card dealt as Ah Kd shows exactly those two hole cards
- Verifies: AC#5
- Behaviour: Given the CO fixture card (AKo, cards Ah Kd), When `AdvancedCardView` renders it, Then the screen has
  exactly two `[data-card]` elements, both inside `ul[aria-label="Hole cards"]`, with `data-card` `['Ah','Kd']` in that
  order and accessible names "Ace of hearts" and "King of diamonds".
- Verification: acceptance `src/ui/AdvancedDrill.test.tsx::an AKo card dealt as Ah Kd draws exactly the two hole cards Ah and Kd`

### SPEC-06: The table diagram shows nine seats, the learner's CO highlighted, the button on BTN and the blinds posted
- Verifies: AC#6
- Behaviour: Given the CO fixture card, When it is shown, Then `ul[aria-label="Table"]` has nine `li` whose
  `data-seat` and text are UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB in that order; exactly one `li` has
  `aria-current="true"` and it is CO; exactly one `[data-part="dealer"]` exists, inside the BTN `li`, with text
  containing "Dealer button"; exactly two `[data-part="blind"]` exist, in the SB `li` (text starting "½ BB") and the
  BB `li` (text starting "1 BB"); no other `li` contains a dealer or blind marker.
- Verification: acceptance `src/ui/AdvancedDrill.test.tsx::a CO card shows nine labelled seats, only the CO highlighted, the button on the BTN and the SB and BB blinds posted`

### SPEC-07: UTG+1 and BB fixture cards read "UTG+1 (Early)" and "BB (Blinds)" in Chromium and WebKit
- Verifies: AC#7
- Behaviour: Given a fixture page (server-rendered `AdvancedCardView` with the real `app.css`, A-9) for the UTG+1
  unopened fixture, When it is shown in `chromium-375x667` and `webkit-375x667`, Then `[data-part="your-seat"]` has
  text exactly "UTG+1 (Early)" and is visible, and the only `li[aria-current="true"]` has `data-seat="UTG+1"`. Then
  the same for the BB limpers fixture with "BB (Blinds)" and `data-seat="BB"`.
- Verification: acceptance `e2e/advanced-card.spec.ts::fixture UTG+1 unopened and BB limpers cards show the learner's seat as "UTG+1 (Early)" and "BB (Blinds)"`

### SPEC-08: Every seat's label is "<seat> (<group>)"
- Verifies: AC#8
- Behaviour: Given the 9 fixture cards, When each is rendered, Then `[data-part="your-seat"]` text is exactly, in seat
  order: "UTG (Early)", "UTG+1 (Early)", "MP (Middle)", "LJ (Middle)", "HJ (Middle)", "CO (Late)", "BTN (Late)",
  "SB (Blinds)", "BB (Blinds)", and the highlighted `li` is that seat. Each fixture's prior action classifies back to its
  spot's situation (UTG … SB unopened, BB limpers) and its `cards` are Ah Kd.
- Verification: acceptance `src/ui/AdvancedDrill.test.tsx::each of the nine fixture cards labels the learner's seat with its seat group`

### SPEC-09: The deal uses one seeded stream in a fixed order
- Verifies: AC#2, AC#4
- Behaviour: Given two streams from seed 5, When 200 cards are dealt from one with `dealAdvancedCard` and the other
  replays `pick(UNOPENED_SPOTS)`, `pick(HAND_CLASSES)`, `dealBasicCard(b, hand)`, Then the cards are equal (spot, hand,
  cards) and `prior` equals `priorActionFor(spot)`. The same seed always gives the same 50-card sequence. Passing
  `spots = [{seat:'BTN', situation:'unopened'}]` deals only BTN cards.
- Verification: unit `src/core/deal/advanced-card.test.ts::dealAdvancedCard draws the spot, the hand class and the suits from one stream in that order`

### SPEC-10: UNOPENED_SPOTS are the 8 level-1 drillable spots
- Verifies: AC#2
- Behaviour: `UNOPENED_SPOTS` equals `DRILLABLE_SPOTS` filtered to `LEVEL_SITUATIONS[1]` situations, i.e. seats
  `['UTG','UTG+1','MP','LJ','HJ','CO','BTN','SB']` with situation `unopened`; it contains no BB spot.
- Verification: unit `src/core/deal/advanced-card.test.ts::UNOPENED_SPOTS are the eight level-1 drillable spots, UTG to BTN and SB`

### SPEC-11: toClassifierActions maps the six kinds onto fold, call and raise
- Verifies: AC#3
- Behaviour: Given `[UTG limp, UTG+1 fold, MP call, LJ raise, HJ re-raise, SB complete]`, When mapped, Then the result
  is `[UTG call, UTG+1 fold, MP call, LJ raise, HJ raise, SB call]` (`{seat, type}`), same length and order; the input
  is unchanged; `[]` maps to `[]`. `ACTION_KINDS` is exactly the six kinds in the declared order.
- Verification: unit `src/core/prior-action/seat-action.test.ts::toClassifierActions keeps order and maps limp, complete and call to call and raise and re-raise to raise`

### SPEC-12: Unsupported spots are rejected
- Verifies: AC#2
- Behaviour: `priorActionFor({seat:'BB', situation:'unopened'})` throws `RangeError('Not a drillable spot: BB unopened')`;
  `priorActionFor({seat:'CO', situation:'limpers'})` throws `RangeError('No prior action yet for CO limpers')`;
  `dealAdvancedCard(random, [])` throws `RangeError('pick needs a non-empty list')`.
- Verification: unit `src/core/deal/advanced-card.test.ts::priorActionFor rejects a non-drillable spot and situations not built yet`

### SPEC-13: Seat slots put the learner at bottom centre and the rest clockwise
- Verifies: AC#6
- Behaviour: For every learner seat, `seatSlot(learner, learner)` is `{left:50, top:90}`; the nine slots are distinct;
  the next seat in acting order after the learner (cyclically, so UTG after BB) is at `{left:25.6, top:80.6}` and the one before it at
  `{left:74.4, top:80.6}`; every `left` is in [12, 88] and every `top` in [10, 90]. For learner CO: BTN → (25.6, 80.6),
  UTG → (37, 12.4), BB → (17.1, 30), HJ → (74.4, 80.6).
- Verification: unit `src/ui/TableDiagram.test.ts::seatSlot puts the learner at bottom centre and the other seats clockwise in acting order`

### SPEC-14: The routed screen shows the card it dealt
- Verifies: AC#5, AC#6, AC#8
- Behaviour: Given `AdvancedDrill` with `seed` s for s in 0..19, When it renders, Then its `[data-card]` codes are
  `dealAdvancedCard(createRandom(s)).cards.map(formatCard)`, `[data-part="your-seat"]` is `seatLabel` of that card's
  seat, and the highlighted `li` is that seat.
- Verification: acceptance `src/ui/AdvancedDrill.test.tsx::the Advanced drill screen shows the card dealt from its seed`

### SPEC-15: The Advanced card passes the shared layout sweep and fits 375 × 667
- Verifies: DoD#1, DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given the "Advanced drill card" sweep state (section 5), When the sweep runs in all six projects, Then axe
  reports zero violations, every request is same-origin, every visible control (the "Back to Home" link) is ≥ 44 × 44,
  there is no horizontal scroll at 320–1440 px, the page does not scroll vertically at 375 × 667 (and at the project
  viewport), and every table seat is fully in view at every sweep width. The "Home" state (now three entries) still
  passes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill card passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Home passes the layout sweep`

### SPEC-16: README describes the Advanced drill
- Verifies: DoD#8
- Behaviour: README.md has a paragraph saying Home's "Advanced drill" entry opens `#/advanced`, deals one unopened-spot
  card (UTG to BTN and SB) through `src/core/deal/advanced-card.ts` with the seeded random source, shows the hole cards,
  the 9-seat table with the learner's seat highlighted, the dealer button and posted blinds and the seat as
  "<seat> (<group>)", and that prior actions are `{seat, kind}` lists checked against the classifier; and that answers
  come later (no answer buttons yet).
- Verification: command `grep -n "#/advanced" README.md && grep -n "src/core/deal/advanced-card.ts" README.md`

### SPEC-17: All checks pass with zero warnings and coverage holds
- Verifies: DoD#2, DoD#3, DoD#4
- Behaviour: `npm run lint` (ESLint `--max-warnings 0` and Prettier check), `npm run typecheck`, `npm test` (with the
  90% `src/core/**` / 70% overall thresholds) and `npm run e2e` all exit 0.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

## 7. Edge cases
- Empty / boundary: UTG learner has an empty prior action (SPEC-02, SPEC-12 examples); SB learner has 7 folds; the
  BB can't be dealt unopened (SPEC-10, SPEC-12). `dealAdvancedCard` with `[]` (SPEC-12).
- Learner at each of the 9 seats: label and highlight (SPEC-08); slot geometry for every learner (SPEC-13); the
  dealer button and blind chips land on any slot, including the learner's own box (SB/BTN/BB fixtures, SPEC-06/08).
- Narrowest width 320 px: seat boxes stay in view (SPEC-15 `check`, geometry in section 5).
- Invalid input: spots outside the unopened set (SPEC-12). Hand classes and cards come from typed, validated sources
  (`dealBasicCard` throws on unknown classes, `src/core/deal/basic-deal.ts:22-26`).
- React StrictMode double-invokes the lazy `useState` initialiser; each call builds its own stream from its seed, and
  React keeps one result, so the card shown is consistent (same as `BasicDrill`).
- Duplicates, concurrency, interruption, dependency failure, permissions: N/A — one pure deal per mount, no I/O, no
  storage, no network.

## 8. Security considerations
- Trust boundaries: none new; the screen takes no user input and reads no storage or URL parameters (the hash only
  selects the route, as today).
- Authn/authz, secrets, injection, logging: N/A. All text is rendered by React from typed constants.
- New dependencies: none. Network: no new request (SPEC-15 origin check, REQ-049.1).
- Randomness: the seeded xoshiro stream (`src/core/random/random.ts`), not a CSPRNG; deals are practice questions
  where fairness means uniformity, not secrecy (REQ-048.3). Lint blocks `Math.random`.

## 9. Non-functional
- Fit: the Advanced card (back link, h1, cards, diagram) fits 375 × 667 without vertical scroll in Chromium and WebKit
  (SPEC-15); design target ≤ 500 px content height so TASK-5.10 has ≈ 165 px for answers.
- Width: no horizontal scroll and no seat cut off at 320, 375, 390, 768, 1024, 1280, 1440 px (SPEC-15).
- Accessibility: axe zero violations; seat highlight is conveyed by `aria-current` and border weight, not colour
  (REQ-046.2); dealer button and blinds have text.
- Coverage: new `src/core` files ≥ 90% lines (their tests exercise every branch); overall ≥ 70% (SPEC-17).
- Speed: 10,000-deal property tests are correctness checks, not speed checks, and stay in the normal suite as the
  existing ones do (`src/core/deal/advanced-deal.test.ts:51`).

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `http://localhost:5173/limitflash/`, pick "Advanced drill"
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-card.test.ts` → SPEC-02, 03, 04 (acceptance); SPEC-09, 10, 12 (unit)
  - `src/core/prior-action/seat-action.test.ts` → SPEC-11 (unit)
  - `src/ui/TableDiagram.test.ts` → SPEC-13 (unit)
  - `src/ui/AdvancedDrill.test.tsx` → SPEC-01, 05, 06, 08, 14 (acceptance, happy-dom)
  - `e2e/advanced-card.spec.ts` → SPEC-07 (the story's one e2e journey)
  - `e2e/layout-sweep.spec.ts` (one appended state) → SPEC-15; `e2e/smoke.spec.ts` (re-pinned) → SPEC-01
- End-to-end scenario for the Judge: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/` at
  375 × 667. Home shows Learn, Basic drill, Advanced drill. Pick Advanced drill: the URL ends `#/advanced`, the heading
  is "Advanced drill", two drawn hole cards appear, below them an oval table with nine seats UTG … BB; your seat is at
  the bottom with a thick border, a "D" sits on the BTN, the SB shows "½ BB" and the BB "1 BB", and the felt centre
  reads "Your seat" and e.g. "HJ (Middle)" matching the highlighted seat. Nothing scrolls. Back to Home returns; opening
  again deals a new card (BB is never dealt).

## 11. Open questions
None. Q-1 and Q-2 are answered (section 12).

## 12. Clarifications log
See `doit/TASK-5.8/qa.md`.
- Q-1 (Advanced card look and text): auto-accepted recommended option (autopilot). Learner at bottom centre, other seats clockwise in acting order; outlined oval felt 184 px tall with 9 seat boxes showing seat names; round "D" dealer button on the BTN; blind chips "½ BB" (SB) and "1 BB" (BB); felt centre "Your seat" above bold "<seat> (<group>)"; highlight = 3 px border + bold text via `aria-current="true"`, no colour (palette is TASK-2.15); no TLH art copied. Recorded in D-1. Flagged for user review (user-visible look and text).
- Q-2 (cross-story locked-test edits): auto-accepted recommended option (autopilot unattended-approvals rule). The orchestrator unlocked `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`, `src/ui/BasicDrill.test.tsx` and `src/ui/Learn.test.tsx` under each owner with reason "TASK-5.8 Q-2", for the add-only edits in section 5 only. No assertion removed or loosened; counts and lists stay exact. Recorded in D-2.
- Scope note (orchestrator, accepted): registering Advanced drill on the shipped Home means users of the deployed site see an Advanced card with no answers and no next card until TASK-5.10. The story asks for this; it is accepted and flagged in the final report.
