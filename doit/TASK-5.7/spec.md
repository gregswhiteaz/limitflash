# Spec: TASK-5.7 — Deal Advanced cards only from the levels I have unlocked

Status: READY (approved 2026-12-06)
Task: TASK-5.7 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-002 (.2, .3), REQ-019 (.1–.3), REQ-048.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A pure level-aware dealer, `dealLevelCard(random, unlocked, filter?)`, deals each Advanced card from a drillable
spot whose situation is in an unlocked level (TASK-5.6), with an optional `{group, level}` filter that the Focus
drill (TASK-10.1) will use. It reuses `dealAdvancedCard` (TASK-5.8, with the prior-action stories of TASK-5.2–5.5),
so hand class, suits and prior action follow the existing rules. The Advanced drill screen deals with it instead of
the unopened-only call, using the levels replayed from the answers loaded at launch. A fresh install has level 1
only, so the screen keeps dealing exactly the cards it deals today. Two new layout-sweep states measure the longest
raise line and the BB re-raise card with three limpers.

## 2. Scope
- In scope:
  - `src/core/deal/level-deal.ts` (new, pure): `SpotFilter`, `dealableSpots(unlocked, filter?)`,
    `dealLevelCard(random, unlocked, filter?)`.
  - `src/ui/AdvancedDrill.tsx`: the routed card comes from `dealLevelCard(createRandom(seed), unlockedLevels(answers))`.
  - Levels at runtime (Q-1 answered (a)): `StorageGate` shares the answer records it already
    loads at launch (`LoadedProgress.answers`, `src/storage/app-storage.ts:10,47-64`) through a new React context
    `StoredAnswersContext` (`src/ui/stored-answers.ts`, default `[]`), which `AdvancedDrill` reads. Read-only: no new
    IndexedDB call, no write, no new stored format.
  - `src/ui/advanced-fixtures.ts`: a new `LAYOUT_FIXTURES` export with two cards (the longest raise line, and BB
    re-raise with three limpers).
  - `e2e/layout-sweep.spec.ts`: two new `SWEEP_STATES` entries for these cards (AC#6, AC#7).
  - `README.md`: the Advanced drill paragraph now says cards come from unlocked levels.
  - Tests listed in §10.
- Not doing (owner in brackets):
  - Deck building, due cards, the new-card mix and never-answered hand classes [TASK-7.2]; storing answers and decks,
    and updating the levels during a session after each stored answer [TASK-7.15, TASK-7.3]; "Level <n> unlocked"
    [TASK-7.8]; Focus screen and locked-level display [TASK-10.1, TASK-10.6]; re-raise hands limited to my
    open-raise range [TASK-5.11]; feedback and next card [TASK-6.2].
  - Writing the `levels` progress slot or any other stored data (TASK-5.6 D-2: levels come from replaying history).
  - Changes to `dealAdvancedCard`, `priorActionFor`, `UNOPENED_SPOTS`, `DRILLABLE_SPOTS`, `level.ts`,
    `ACTION_FIXTURES`/`ADVANCED_FIXTURES`, `TableDiagram`, `actionLine`, or any locked test of an earlier story.
  - Any new e2e spec file, Playwright/Vitest/ESLint config, CI workflow or npm script. No slow tests: the 10,000-card
    tests are correctness tests and run in the normal suite.
- Scope budget: files=12, lines=680   (level-deal.ts ~45; level-deal.test.ts ~150; level-deal-rules.test.ts ~90;
  stored-answers.ts ~8; StorageGate.tsx ~10; AdvancedDrill.tsx ~8; AdvancedDrill.levels.test.tsx ~170;
  AdvancedDrill.levels-rules.test.tsx ~100; advanced-fixtures.ts ~35; layout-sweep.spec.ts ~45; README ~10;
  app.css 0–10, only if a new sweep state fails to fit).

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The AC#6 and AC#7 sweep cards are the longest lines that can be dealt, not the AC's "e.g." lines: AC#6 `"UTG limps, UTG+1 limps, MP limps, CO raises. You're on the BTN."` (63 chars, BTN raise); AC#7 `"UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB."` (84 chars, three seats with two markers each) | yes | The ACs say "e.g." and ask for the longest line. The raise story allows 3 limpers before the raiser (`src/core/deal/advanced-card.ts:36-43`) and raise spots go up to the BTN (`src/core/chart/chart.ts:59`), so 63 beats the AC#6 example (53 chars, raise-and-calls). For AC#7, `UTG+1` and an SB completion are the longest names in the BB re-raise story (`advanced-card.ts:75-84`). SPEC-10 checks that no dealt card's line is longer | Use the AC's example lines word for word |
| A-2 | The sweep shows these cards on a server-rendered fixture page (`screenFixtureHtml`) that holds the "Back to Home" link and `AdvancedCardView`, not through the live route | yes | The route seeds from the clock (`src/ui/AdvancedDrill.tsx:71`), so it can't be made to deal one exact card. The fixture page with the real `app.css` is the existing pattern (`e2e/support/home-fixture.ts:9-18`, `e2e/layout-sweep.spec.ts:56-73`). The back link is added so the page is as tall as the real screen (`src/ui/App.tsx:24-27`) | Seed IndexedDB with 200 answers and add a seed test hook to the route |
| A-3 | The two cards go in a new `LAYOUT_FIXTURES` export, and `ACTION_FIXTURES` is left alone | yes | A locked test pins `Object.values(ACTION_FIXTURES)` to length 9 (`src/ui/AdvancedDrill.actions.test.tsx:191-192`) | Add them to `ACTION_FIXTURES` and re-pin that test |
| A-4 | The `{group, level}` filter is built now: `dealableSpots` returns `[]` when nothing matches (a locked filter level, or Early + level 4, where both spots are excluded). `dealLevelCard` then throws `RangeError('No drillable spot to deal')` | yes | Task Notes ask for one dealer with this filter so Focus (E10) reuses it. TASK-10.6 shows "no spots" choices, so the list function must not throw | Leave the filter to TASK-10.1 |
| A-5 | Levels are worked out once per drill mount, from the answers loaded at launch (one card per mount today, `src/ui/AdvancedDrill.tsx:69-73`) | yes | Nothing writes answers during a session yet (no `addAnswer` call outside `src/storage/`). TASK-7.15/7.3 own storing answers and dealing the next card | Re-read storage on every card |
| A-6 | README: replace "deals one card in an unopened spot (UTG to BTN and SB, level 1)" and "the drill deals all of these once level unlocking (TASK-5.7) arrives" (`README.md:83-84,100-101`) with one sentence on dealing from unlocked levels | yes | DoD#7: the cards a user can be dealt change | A new README section |

## 3. Current system
- Dealer: `dealAdvancedCard(random, spots = UNOPENED_SPOTS)` does `spot = random.pick(spots)`, then
  `hand = random.pick(HAND_CLASSES)`, suits via `dealBasicCard`, then `prior = priorActionFor(spot, random)`
  (`src/core/deal/advanced-card.ts:142-151`). `priorActionFor` covers all 8 situations (`:111-140`).
  `UNOPENED_SPOTS = DRILLABLE_SPOTS.filter(situation === 'unopened')` (`:20-23`).
- `DRILLABLE_SPOTS`: the 47 spots in chart order, which is the 52 `CHART_SPOTS` minus the 5 excluded spots
  (`src/core/deal/advanced-deal.ts:11-26`). Chart order groups spots by situation: unopened (8), limpers (8), raise (6),
  raise-and-calls (5), re-raise (9), re-raise-not-mine (7), blind-defence-early (2), blind-defence (2)
  (`src/core/chart/chart.ts:56-65`).
- Levels: `Level`, `LEVELS`, `LEVEL_SITUATIONS`, `levelOf(situation)`, `unlockedLevels(history)` (always starts
  `[1, …]`); `LevelAnswer` is the shape an `AnswerRecord` already has (`src/core/level/level.ts:5-64`).
- Seat groups: `SeatGroup`, `seatGroupOf(seat)` (`src/core/seat/seat-group.ts:4,29`).
- Random: `createRandom(seed)`. `pick([])` throws `RangeError('pick needs a non-empty list')`
  (`src/core/random/random.ts:13,44`).
- Screen: `AdvancedDrill` deals once per mount with `dealAdvancedCard(createRandom(seed ?? clockSeed()))` unless a
  `card` test hook is given (`src/ui/AdvancedDrill.tsx:68-73`). The route renders `<entry.Screen />` with no props
  (`src/ui/App.tsx:27`, `src/ui/routes.ts:20`).
- Where unlocked levels come from at runtime: only from the answer history (TASK-5.6 D-2; nothing writes the `levels`
  slot). `StorageGate` loads every stored answer at launch through `loadProgress` and checks each one with
  `isAnswerRecord`. Any invalid record gives the "couldn't be loaded" screen, so the app's screens never get bad
  records (`src/storage/app-storage.ts:39-98`, `src/ui/StorageGate.tsx:21-29,50-61`). The loaded progress is not
  passed to the screens today. `isAnswerRecord` checks `spot.situation` against `SITUATIONS`
  (`src/core/record/answer-record.ts:181-185`), so `levelOf` cannot throw on a loaded record. No production code
  calls `addAnswer` yet, so on a real device the history is always empty and the levels are `[1]` until
  TASK-7.15 stores answers.
- Locked tests of earlier stories that use the routed deal, and why none of them needs to change (D-3):
  - `src/core/deal/advanced-card.test.ts:19-55` calls `dealAdvancedCard(random)` with the default spots. That
    function does not change.
  - `src/ui/AdvancedDrill.actions.test.tsx:210-225`, `src/ui/AdvancedDrill.test.tsx:186-197` and
    `src/ui/AdvancedDrill.answer-rules.test.tsx:116-123` mount `<AdvancedDrill seed={s} />` with no provider and
    expect `dealAdvancedCard(createRandom(s))` and unopened lines. With no provider the context default is `[]`, so
    the levels are `[1]` and `dealableSpots([1])` is `UNOPENED_SPOTS` in the same order. The draws are the same, so
    the card is the same (SPEC-08 pins this).
  - `e2e/layout-sweep.spec.ts:174-203` ("Advanced drill card" expects 3 answer buttons). Each Playwright test starts
    with an empty IndexedDB, so the screen is on level 1 and every unopened card has 3 buttons
    (`src/core/answer/answer.ts:26-37`).
  - `StorageGate.test.tsx` stores one advanced record (`:46-56`) and never opens `#/advanced`, so it is unaffected.
- Tests: Vitest (`npm test` = `vitest run --coverage`, node env; happy-dom per file by a pragma), coverage 70% overall
  and 90% for `src/core/**` (`vite.config.ts:36-45`). 10,000-draw tests end with `}, 30_000);`
  (`src/core/deal/advanced-card.raise.test.ts:10`). Pure modules may not import React, storage or UI
  (`eslint.config.js:9,32-49`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/deal/advanced-card.ts:143` → `dealAdvancedCard(random, spots)`. Do not write a second card builder.
  - `src/core/deal/advanced-deal.ts:24` → `DRILLABLE_SPOTS` (the only source of spots; never re-list exclusions).
  - `src/core/level/level.ts:9,24,61` → `LEVEL_SITUATIONS`/`levelOf`, `unlockedLevels`.
  - `src/core/seat/seat-group.ts:29` → `seatGroupOf`.
  - `src/core/prior-action/prior-action.ts` `classifyPriorAction` + `src/core/prior-action/seat-action.ts`
    `toClassifierActions` → classify-back checks (as in `src/core/deal/advanced-card.test.ts:47-55`).
  - `src/core/prior-action/action-line.ts:13` → `actionLine` for the exact fixture lines.
  - `src/ui/StorageGate.test.tsx:97-104,153-177` → the fake-indexeddb `seed`/`settle`/`render` pattern (copy into
    the new test; do not import across test files). `src/ui/AdvancedDrill.answer-rules.test.tsx` mount/click
    helpers, copied the same way.
  - `src/core/record/answer-record.ts:100` → `buildAnswerRecord` for real history records (AA UTG unopened: Raise is
    Correct and Fold is Wrong, `src/core/grade/grade-advanced.test.ts:26-34`).
  - `e2e/support/home-fixture.ts:10` → `screenFixtureHtml`; `e2e/support/layout.ts` `expectInView`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | New pure module `src/core/deal/level-deal.ts` with `dealableSpots` and `dealLevelCard`. `advanced-card.ts` is not changed | Add a `levels` parameter to `dealAdvancedCard` | Keeps the locked TASK-5.8 tests and API as they are. One dealer for Advanced and Focus (task Notes) | no | n/a |
| D-2 | The spot is drawn uniformly from all drillable spots in the unlocked levels (with the filter applied), not level-first or situation-first | Pick a level, then a spot | TASK-7.2's description says "Advanced new cards pick a drillable spot … uniformly from the unlocked levels" (`backlog task view TASK-7.2`) | no (set by the backlog) | n/a |
| D-3 | `dealableSpots` keeps `DRILLABLE_SPOTS` order. With levels `[1]` it equals `UNOPENED_SPOTS`, so `dealLevelCard(r, [1])` makes exactly the draws `dealAdvancedCard(r)` makes, and no locked test is re-pinned | Shuffle or reorder spots | The routed drill on a fresh install stays card-for-card the same. Every locked check is kept | no | n/a |
| D-4 | Runtime levels: `unlockedLevels(answers)`, with `answers` taken from what `StorageGate` loaded at launch, shared through `StoredAnswersContext` (default `[]`) | (b) always level 1 until E07; (c) re-read storage on each open | Q-1 answered (a). It makes REQ-019 hold on the screen as soon as answers are stored, and adds no IndexedDB access | yes (reads persisted data into the deal; security-review scope) | Approved by Q-1 |

## 5. Design

### Files to create / modify
- `src/core/deal/level-deal.ts` — create: `SpotFilter`, `dealableSpots`, `dealLevelCard`.
- `src/core/deal/level-deal.test.ts` — create (acceptance): SPEC-01 … SPEC-05.
- `src/core/deal/level-deal-rules.test.ts` — create (unit): SPEC-08, SPEC-09.
- `src/ui/stored-answers.ts` — create: `StoredAnswersContext` (D-4, Q-1).
- `src/ui/StorageGate.tsx` — modify: wrap `children` in the provider in the `loaded` and `unavailable` views (D-4, Q-1).
- `src/ui/AdvancedDrill.tsx` — modify: deal with `dealLevelCard` and `unlockedLevels`.
- `src/ui/AdvancedDrill.levels.test.tsx` — create (acceptance, happy-dom): SPEC-06, SPEC-07.
- `src/ui/AdvancedDrill.levels-rules.test.tsx` — create (unit, happy-dom): SPEC-10.
- `src/ui/advanced-fixtures.ts` — modify: add `LAYOUT_FIXTURES`.
- `e2e/layout-sweep.spec.ts` — modify: two `SWEEP_STATES` entries (SPEC-11).
- `README.md` — modify: Advanced drill paragraph (SPEC-12).
- `src/ui/app.css` — modify only if a new sweep state fails to fit 375 × 667 or scrolls sideways (SPEC-11).

### Components, interfaces and data
```ts
// src/core/deal/level-deal.ts (pure)
import type { SpotId } from '../chart/chart';
import { levelOf, type Level } from '../level/level';
import type { Random } from '../random/random';
import { seatGroupOf, type SeatGroup } from '../seat/seat-group';
import { dealAdvancedCard, type DealtAdvancedCard } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

/** Optional narrowing for Focus (TASK-10.1): one seat group and/or one level. */
export interface SpotFilter {
  readonly group?: SeatGroup;
  readonly level?: Level;
}

/** DRILLABLE_SPOTS (chart order) whose situation's level is in `unlocked`, narrowed by `filter`. [] when none. */
export function dealableSpots(unlocked: readonly Level[], filter?: SpotFilter): SpotId[];

/** dealAdvancedCard(random, dealableSpots(unlocked, filter)). RangeError('No drillable spot to deal') when empty. */
export function dealLevelCard(
  random: Random,
  unlocked: readonly Level[],
  filter?: SpotFilter,
): DealtAdvancedCard;
```
```ts
// src/ui/stored-answers.ts
/** The answer records StorageGate loaded at launch, oldest first. [] outside a StorageGate (fresh install). */
export const StoredAnswersContext = createContext<readonly AnswerRecord[]>([]);
```
- `StorageGate`: for `view.kind === 'loaded'` and `'unavailable'`, render children inside
  `<StoredAnswersContext.Provider value={view.progress.answers}>`. Nothing else changes (the same markup and notice).
- `AdvancedDrill`: `const answers = useContext(StoredAnswersContext)`. In the existing one-time `useState`
  initializer, `card ?? dealLevelCard(createRandom(resolvedSeed), unlockedLevels(answers))`. Props, the `card` hook,
  `onAnswered` and the markup stay as they are. Update the `card` prop doc comment ("the route deals with dealLevelCard").
- `LAYOUT_FIXTURES` in `src/ui/advanced-fixtures.ts` (AKo, Ah Kd like the other fixtures):
  - `'BTN raise, three limpers'`: spot BTN raise; prior UTG limp, UTG+1 limp, MP limp, LJ fold, HJ fold, CO raise.
    Line `"UTG limps, UTG+1 limps, MP limps, CO raises. You're on the BTN."`
  - `'BB re-raise, three limpers'`: spot BB re-raise; prior UTG limp, UTG+1 limp, MP/LJ/HJ/CO/BTN fold, SB complete,
    BB raise, UTG fold, UTG+1 re-raise, SB fold. Line
    `"UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB."`
- Invariants: `dealableSpots(LEVELS)` equals `DRILLABLE_SPOTS`; `dealableSpots([1])` equals `UNOPENED_SPOTS`; the
  result never holds a spot outside `DRILLABLE_SPOTS`; inputs are not mutated.

### Rules and algorithms
- `dealableSpots(unlocked, filter = {})` = `DRILLABLE_SPOTS.filter(s => unlocked.includes(levelOf(s.situation))
  && (filter.level === undefined || levelOf(s.situation) === filter.level)
  && (filter.group === undefined || seatGroupOf(s.seat) === filter.group))`.
- `dealLevelCard`: `spots = dealableSpots(...)`; if `spots.length === 0` throw `RangeError('No drillable spot to deal')`;
  else return `dealAdvancedCard(random, spots)`. The draws are spot, hand class, suits, then prior action, as in TASK-5.8.
- Worked examples:
  | unlocked | filter | dealableSpots |
  |---|---|---|
  | [1] | — | the 8 unopened spots (= `UNOPENED_SPOTS`) |
  | [1, 2] | — | 8 unopened + 8 limpers = 16 |
  | [1, 2, 3] | — | 16 + 6 raise = 22 |
  | [1..6] | — | all 47 |
  | [1..6] | {group: 'early', level: 4} | [] (UTG and UTG+1 raise-and-calls are excluded) |
  | [1..6] | {group: 'blinds', level: 1} | [SB unopened] |
  | [1, 2] | {level: 3} | [] (level 3 locked) |
  | [] | — | [] |
- Example AC#4: the history is 5 Wrong then 45 Correct level-1 answers, so `unlockedLevels` gives `[1, 2]` (45/50 =
  90.0%, `level.ts:41-45`) and the dealer draws from 16 spots: 8 unopened and 8 limpers.

### Error handling and configuration
- `dealLevelCard` throws `RangeError('No drillable spot to deal')` when no spot matches. In the app, `unlockedLevels`
  always includes 1 and the route passes no filter, so the screen never hits this.
- No configuration. The seed is `clockSeed()` on the route, and test hooks stay as they are.

## 6. Behaviour specification

### SPEC-01: fresh install deals only unopened cards (10,000 property)
- Verifies: AC#1
- Behaviour: Given `unlockedLevels([])` (= `[1]`) and `createRandom(71)`, When `dealLevelCard` deals 10,000 cards, Then
  every card's `spot.situation` is `'unopened'`, its spot is one of `UNOPENED_SPOTS`, and its prior action classifies
  back to `'unopened'`. The test ends with `}, 30_000);`.
- Verification: acceptance `src/core/deal/level-deal.test.ts::with only level 1 unlocked 10,000 dealt cards are all unopened`

### SPEC-02: levels 1–3 deal unopened, limpers and raise, and each occurs
- Verifies: AC#2
- Behaviour: Given unlocked `[1, 2, 3]` and `createRandom(72)`, When 10,000 cards are dealt, Then every situation is in
  `{unopened, limpers, raise}`, each of the three occurs at least once, every spot is in `DRILLABLE_SPOTS`, and every
  prior action classifies back to its situation. Ends with `}, 30_000);`.
- Verification: acceptance `src/core/deal/level-deal.test.ts::with levels 1 to 3 unlocked 10,000 cards are unopened, limpers or raise and each occurs`

### SPEC-03: all six levels deal all 8 situations and never an excluded spot
- Verifies: AC#3
- Behaviour: Given unlocked `LEVELS` and `createRandom(73)`, When 10,000 cards are dealt, Then the set of situations
  dealt equals all 8 `SITUATIONS`. No card's `"<seat> <situation>"` is one of the 5 names listed literally in the
  test: `UTG raise`, `UTG raise-and-calls`, `UTG re-raise-not-mine`, `UTG+1 raise-and-calls`,
  `UTG+1 re-raise-not-mine`. Every prior action classifies back to its situation. Ends with `}, 30_000);`.
- Verification: acceptance `src/core/deal/level-deal.test.ts::with all six levels unlocked 10,000 cards cover all 8 situations and no excluded spot`

### SPEC-04: reaching 45/50 on level 1 brings limpers cards and nothing above level 2
- Verifies: AC#4
- Behaviour: Given a history of 50 level-1 Advanced answers (5 Wrong, then 45 Correct; plain `LevelAnswer`s with
  `mode 'advanced'`, spot UTG unopened), When `unlockedLevels(history)` is read and 1,000 cards are dealt with
  `dealLevelCard(createRandom(74), levels)`, Then `levels` equals `[1, 2]`, at least one card is limpers, and no card's
  situation has `levelOf` ≥ 3.
- Verification: acceptance `src/core/deal/level-deal.test.ts::after 45 of the last 50 level-1 answers are Correct the next 1,000 cards include limpers and nothing from levels 3 to 6`

### SPEC-05: same seed, same 100 cards
- Verifies: AC#5
- Behaviour: Given unlocked `LEVELS` and seed 75, When 100 cards are dealt from `createRandom(75)` twice, Then the two
  lists are deeply equal: the same spots, hand classes, hole cards (suits) and prior actions, in order.
- Verification: acceptance `src/core/deal/level-deal.test.ts::the same seed deals the same 100 cards with the same spots, hands, suits and prior actions`

### SPEC-06: the drill screen on a fresh install deals 50 unopened cards; after 45/50 it deals level-2 cards
- Verifies: AC#1, AC#4
- Behaviour: (1) Given `<StoredAnswersContext.Provider value={[]}>` around `<AdvancedDrill seed={s} onAnswered={spy} />`
  for seeds 0–49, When the learner clicks the first answer button, Then the handed `card` deep-equals
  `dealLevelCard(createRandom(s), [1])`, its situation is `'unopened'`, and the action line is
  `"You're first to act. You're on the UTG."` or `"Folded to you. You're on the <seat>."`. (2) Given the provider value is
  50 real records from `buildAnswerRecord` (mode advanced, hand AA, spot UTG unopened: 5 answered Fold = Wrong, then
  45 answered Raise = Correct; deckId `'d'`), When the same is done for seeds 0–49, Then each handed card deep-equals
  `dealLevelCard(createRandom(s), [1, 2])`, at least one is limpers, and every situation is unopened or limpers.
- Verification: acceptance `src/ui/AdvancedDrill.levels.test.tsx::the drill screen deals 50 unopened cards on a fresh install and limpers cards once 45 of the last 50 level-1 answers are Correct`

### SPEC-07: the screen's levels come from the answers StorageGate loaded
- Verifies: AC#1, AC#4
- Behaviour: Given a fake-indexeddb store seeded with the 50 records of SPEC-06 (2), When
  `<StorageGate storage={createAppStorage(openProgressStore(factory))}><AdvancedDrill seed={s} onAnswered={spy} /></StorageGate>`
  has loaded and the first answer is clicked, for seeds 0–9, Then each handed card deep-equals
  `dealLevelCard(createRandom(s), [1, 2])`. Given a new empty fake-indexeddb (fresh install), Then for seeds 0–9 each
  equals `dealLevelCard(createRandom(s), [1])`.
- Verification: acceptance `src/ui/AdvancedDrill.levels.test.tsx::the drill deals from the levels unlocked by the answers stored on the device`

### SPEC-08: level 1 deals exactly what the unopened-only dealer dealt
- Verifies: AC#1, DoD#3
- Behaviour: Given seeds 0–199, When `dealLevelCard(createRandom(s), [1])` and `dealAdvancedCard(createRandom(s))` are
  compared, Then they are deeply equal. Also `dealableSpots([1])` equals `UNOPENED_SPOTS`, `dealableSpots(LEVELS)` equals
  `DRILLABLE_SPOTS` (47), and `dealableSpots([1, 2])` has 16 spots, all unopened or limpers.
- Verification: unit `src/core/deal/level-deal-rules.test.ts::with level 1 only the level dealer makes the same cards as the unopened dealer`

### SPEC-09: the group/level filter and the empty case
- Verifies: AC#3, DoD#3
- Behaviour: `dealableSpots(LEVELS, {group:'early', level:4})` is `[]`; `dealableSpots(LEVELS, {group:'blinds', level:1})`
  is `[{seat:'SB', situation:'unopened'}]`; `dealableSpots([1, 2], {level:3})` is `[]`; `dealableSpots([])` is `[]`;
  `dealableSpots(LEVELS, {group:'late'})` holds only CO, BTN spots and includes `BTN re-raise-not-mine`. `dealLevelCard(createRandom(1), [1, 2], {level:3})`
  and `dealLevelCard(createRandom(1), [])` throw `RangeError` with message `'No drillable spot to deal'`. 1,000 cards
  from `dealLevelCard(createRandom(76), LEVELS, {group:'blinds'})` all have seat SB or BB. The input arrays are unchanged
  after the calls.
- Verification: unit `src/core/deal/level-deal-rules.test.ts::the group and level filter narrows the drillable spots and an empty choice throws`

### SPEC-10: the layout fixtures are dealable and hold the longest lines
- Verifies: AC#6, AC#7
- Behaviour: Given `LAYOUT_FIXTURES`, Then each card's spot is in `DRILLABLE_SPOTS`, its prior classifies back to its
  situation, and `actionLine` gives exactly the lines in §5. `'BB re-raise, three limpers'` renders (via
  `AdvancedCardView`) two markers on UTG, UTG+1 and SB, and three answer buttons. And over 10,000 cards from
  `dealLevelCard(createRandom(77), LEVELS)`, no raise or raise-and-calls card's line is longer than the BTN raise
  fixture's line (63 characters), and no card's line is longer than the BB re-raise fixture's line (84 characters).
  Ends with `}, 30_000);`.
- Verification: unit `src/ui/AdvancedDrill.levels-rules.test.tsx::the layout fixtures are dealable cards with the longest raise and re-raise lines`

### SPEC-11: layout sweep measures the longest raise card and the BB re-raise card with three limpers
- Verifies: AC#6, AC#7, DoD#1, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Two new `SWEEP_STATES` entries, both `drillCard: true` with
  `check: expectInView(page, 'ul[aria-label="Table"] li', name)`: "Advanced drill raise card, longest line" and
  "Advanced drill BB re-raise card, three limpers". Each `open` does
  `page.setContent(screenFixtureHtml(createElement(Fragment, null, createElement('a', {className: 'back-link', href: '#/'}, 'Back to Home'), createElement(AdvancedCardView, {card}))))`
  and waits until the heading "Advanced drill" shows, `[data-part="action-line"]` has the exact §5 line, there are 9
  table seats, and 3 visible "Your action" buttons. When the sweep runs in all six projects, Then both states have 0 axe
  violations, every visible control is ≥ 44 × 44 CSS px, nothing scrolls sideways at 320–1440 px, the page fits
  375 × 667 with no vertical scroll, and no request goes to another origin. The existing states ("Advanced drill card",
  "Advanced drill answered") still pass, and the live route on level 1 is unchanged.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-12: README says Advanced cards come from unlocked levels
- Verifies: DoD#7
- Behaviour: `README.md` no longer says the route deals only unopened spots or "once level unlocking (TASK-5.7)
  arrives". It says the Advanced drill deals from the drillable spots of the unlocked levels (level 1 unopened on a
  fresh install; the next level unlocks at 90% over the last 50 cards of the newest level), through
  `src/core/deal/level-deal.ts`.
- Verification: manual `grep -n "level-deal.ts" README.md` shows the sentence, and `grep -n "once level unlocking" README.md` finds nothing

### SPEC-13: lint, typecheck, format and coverage gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: `npm run lint` (ESLint `--max-warnings 0` + `prettier --check`) and `npm run typecheck` exit 0. `npm test`
  passes with `src/core/**` line coverage ≥ 90% and overall ≥ 70%. `level-deal.ts` imports no React, DOM, storage or
  UI code (`eslint.config.js:32-49`).
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- Fresh install / empty history → `[1]` → unopened only (SPEC-01, SPEC-06, SPEC-07).
- Exactly 90.0% (45/50) boundary → level 2 unlocks (SPEC-04, SPEC-06). Below 90% and fewer than 50 cards are
  TASK-5.6's tests (`src/core/level/level.test.ts`).
- Excluded spots never dealt (SPEC-03, SPEC-09: Early + level 4 gives no spots).
- Empty choice: a locked filter level or an empty `unlocked` → `[]` / RangeError (SPEC-09). This can't happen on the
  route, which always has level 1 and no filter.
- Storage unavailable (no IndexedDB): `StorageGate` shows the notice and passes the in-memory store's answers (empty),
  so level 1. Covered by the provider value in the `unavailable` view; no extra test, since it is the same code path as `loaded`.
- Unreadable storage: children are not rendered (`StorageGate.tsx:62-81`), so nothing is dealt. N/A for this story.
- StrictMode runs the `useState` initializer twice. The deal is pure and seeded, so both runs give the same card.
- Concurrency, permissions, network: N/A (single-threaded, local, no requests).

## 8. Security considerations
- Trust boundary (D-4, Q-1): persisted answer records from IndexedDB now feed `unlockedLevels` and so decide which spots
  can be dealt. They come only from `loadProgress`, which rejects any record that fails `isAnswerRecord`. That check
  covers mode, situation and grade enums (`src/storage/app-storage.ts:60-64,67-75`,
  `src/core/record/answer-record.ts:167-196`), so `levelOf` and `accuracyOf` cannot throw on them. A user who edits
  their own IndexedDB can only unlock levels on their own device. No cross-user effect, no secrets.
- No new IndexedDB read or write, no new stored format, no network request (DoD#6, checked by the sweep's origin
  check), no new dependency.
- Randomness: the seeded xoshiro source (`src/core/random/random.ts`), as REQ-048.3 requires. It is for training
  variety, not security, so no CSPRNG is needed. Uniform spot choice: D-2.
- Injection / sensitive logs: N/A (no HTML strings from data; React escapes text; nothing logged).

## 9. Non-functional
- 10,000-card tests stay in the normal suite with a 30 s timeout each (`}, 30_000);`). The existing 10,000-draw tests
  took about 5.6 s under coverage on CI (`src/core/deal/advanced-card.raise.test.ts:10`). No speed or scale check is
  added.
- Dealing one card costs one `DRILLABLE_SPOTS` filter (47 items) plus `unlockedLevels` over the loaded history, once
  per drill open. That is negligible, and no target is set.
- Coverage: `src/core/**` ≥ 90% lines, overall ≥ 70% (SPEC-13).

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `http://localhost:5173/limitflash/`, pick "Advanced drill"
- New tests (path → SPEC ids):
  - `src/core/deal/level-deal.test.ts` → SPEC-01 … SPEC-05 (acceptance, node)
  - `src/core/deal/level-deal-rules.test.ts` → SPEC-08, SPEC-09 (unit, node)
  - `src/ui/AdvancedDrill.levels.test.tsx` → SPEC-06, SPEC-07 (acceptance, happy-dom; SPEC-07 uses fake-indexeddb)
  - `src/ui/AdvancedDrill.levels-rules.test.tsx` → SPEC-10 (unit, happy-dom)
  - `e2e/layout-sweep.spec.ts` → SPEC-11 (two registered states; no new e2e file)
- End-to-end scenario for the Judge: `npm run build && npx vite preview --port 4173`, open
  `http://localhost:4173/limitflash/` at 375 × 667 in a fresh profile and pick "Advanced drill" a few times (Back to
  Home, reopen). Each card is an unopened spot ("Folded to you. You're on the …" or "You're first to act…") with
  Fold, Call, Raise. Then run `npx playwright test e2e/layout-sweep.spec.ts` and check that the two new states pass
  in Chromium and WebKit. Raise and re-raise cards can't be reached on a real device until answers are stored
  (TASK-7.15), so their screen behaviour is checked by SPEC-06/07 and the sweep fixtures.

## 11. Open questions
None. Q-1 (runtime source of the answer history) was answered (a): `StorageGate` shares the answers it already
loaded at launch through the read-only `StoredAnswersContext` (D-4). Security review runs, since stored records now
drive dealing.

## 12. Clarifications log
See `doit/TASK-5.7/qa.md`.
