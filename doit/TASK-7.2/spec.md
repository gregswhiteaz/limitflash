# Spec: TASK-7.2 — Build a deck with due cards first, then new cards

Status: READY (approved 2026-12-07)
Task: TASK-7.2 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-025 (REQ-025.1–REQ-025.6) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure, seeded deck builder `src/core/deck/deck.ts`. Given the stored schedules, the deck size,
the clock reading, a seed and (for Advanced) the unlocked levels, it returns an ordered list of concrete cards.
First come the due cards of the deck's mode, oldest first, up to 60% of the deck rounded down. Then come new
cards drawn uniformly (Basic: over never-answered hand classes; Advanced: a uniform unlocked drillable spot, then
a uniform never-answered class in that spot). If new cards run out, the cards due soonest fill the rest. The
builder picks every card key first and only then deals suits and prior actions, so the same seed and the same
stored state always give the same deck. It also adds `parseCardKey` (key → hand and spot) next to `cardKey`.
There is no UI, storage or wiring: TASK-7.3 (E07-S03) is the first caller.

## 2. Scope
- In scope:
  - `src/core/deck/deck.ts` (new): `DeckCardOrigin`, `BasicDeckCard`, `AdvancedDeckCard`, `dueShare`,
    `buildBasicDeck`, `buildAdvancedDeck` (signatures in §5, shape pending Q-1).
  - `src/core/schedule/schedule.ts` (modify): add `ParsedCardKey` and `parseCardKey`. Nothing else in the file
    changes.
  - Tests: `src/core/deck/deck.test.ts` (acceptance, AC#1–AC#8), `src/core/deck/deck-rules.test.ts` (unit),
    `src/core/schedule/parse-card-key.test.ts` (unit).
- Not doing (owner in brackets):
  - Calling the builder from the Basic or Advanced drill, the deck screen, the progress count and the 20-card
    default deck [TASK-7.3 / E07-S03]. `BasicDrill.tsx:23,30` and `AdvancedDrill.tsx:133,170` keep dealing one
    random card at a time. No AC of this task needs UI.
  - Loading schedules from IndexedDB, validating them with `isCardSchedule`, and storing the built deck
    [TASK-7.15 / E07-S16]. The builder takes an already-typed `ReadonlyMap<string, CardSchedule>`.
  - Reading the deck size from Settings [TASK-7.13 / E07-S11]. The size is a parameter here (`DeckSize`,
    `src/core/settings/settings.ts:3`).
  - The Focus filter and Focus decks [TASK-7.12 / E07-S12]. Retry cards (REQ-023.4) [TASK-7.5 / E07-S06].
  - The REQ-026 edge mix and REQ-018 reachable hands for re-raise spots [TASK-7.11 / E07-S13, M3]. In M2 the
    Advanced class is uniform over the spot's never-answered classes.
  - Any change to a stored format: the schedule key and value (TASK-7.1 D-1) and the answer record are
    unchanged; `parseCardKey` only reads the existing key format. No new store, schema version, dependency,
    screen, e2e, CI, npm script, config or README change.
  - No `*.slow.test.ts`: the heaviest AC (AC#5) takes well under a second (§9).
- Scope budget: files=5, lines=620   (deck.ts ~150; schedule.ts +30; deck.test.ts ~230; deck-rules.test.ts ~160;
  parse-card-key.test.ts ~50)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Ties in due time are broken by card key in ascending code-unit order, in both the due phase and the soonest-due fill | yes | Reuses `dueCards`' total order (`src/core/schedule/schedule.ts:71-79`, TASK-7.1 A-4), so the deck does not depend on Map insertion order (AC#7) | Map order; random tie-break |
| A-2 | The soonest-due fill takes every eligible scheduled card that is not already in the deck, ordered by `dueAt` then key. That includes due cards beyond the 60% share, which therefore come first in the fill | yes | REQ-025.2 says "cards due soonest"; a card already due is due sooner than one due tomorrow. Only matters when new cards run out | Fill only from not-yet-due cards |
| A-3 | Deck order is: due cards (origin `due`), then new cards in draw order (origin `new`), then fill cards (origin `soonest`). No shuffle | yes | AC#1 ("first 12 cards are due cards") and AC#4 ("9 never-answered classes followed by the 11 cards due soonest") fix this order | Shuffle new and due cards |
| A-4 | Keys with an unknown format, an unknown hand class, or a spot that is not one of the 47 drillable spots are ignored: they are neither due, nor answered, nor fill cards | yes | A key from an older chart or a corrupt store must not crash deck building or take a due slot. `parseCardKey` returns `null` for them | Throw; treat as answered |
| A-5 | `now` and the schedule values are not validated by the builder. `seed` is validated by `createRandom` (`RangeError`, `src/core/random/random.ts:44-47`). `size` is typed `DeckSize` with no runtime check | yes | Same as `dueCards`, which trusts typed input. Stored values go through `isCardSchedule` in TASK-7.15 | Runtime checks with RangeError |
| A-6 | `buildAdvancedDeck` with `unlocked = []` returns `[]` with no error | yes | No special code path is needed: no spot is open, so no card qualifies. `unlockedLevels` always contains level 1 (`src/core/level/level.ts:61-64`), so the app never passes `[]` | RangeError like `dealLevelCard` |
| A-7 | When no new card is left and the fill pool is also exhausted, the deck is shorter than `size` (no repeat, no error). With Q-2 (a) this is unreachable: the Basic pool is always 169 ≥ 50 cards and an Advanced pool at least 8 × 169 | yes | The natural loop end; REQ-025.3 forbids repeats | Repeat cards; throw |
| A-8 | AC#6 uses decks of 20 (the default size, REQ-023.1); AC#5–AC#8 build deck `i` with seed `SEED_BASE + i` (`SEED_BASE = 72_000`) | yes | AC#6 gives no size. Consecutive seeds are independent streams through the SplitMix32 seeding (`random.ts:43-56`) | Seeds drawn from one master stream |
| A-9 | No README change (DoD#7) | yes | Nothing a user runs or sees changes. `README.md:192-196` already describes `src/core` pure modules | Add "deck building" to that paragraph |

## 3. Current system
- Schedules (TASK-7.1, `src/core/schedule/schedule.ts`): `CardSchedule { box, dueAt, answeredAt }` (`:16-23`),
  `cardKey(hand, spot | null)` → `basic:<hand>` / `adv:<seat>:<situation>:<hand>` (`:36-39`), `isDue` (`:62`),
  `dueCards(map, now)` sorted by `dueAt` then key (`:71-79`). No `parseCardKey` exists yet (task Implementation
  Notes, doc-46). No seat, situation or hand class contains `:` (`src/core/chart/chart.ts:3-12`), so a key splits
  on `:` without ambiguity; `UTG+1` and `re-raise-not-mine` contain `+`/`-` only.
- Seeded random: `createRandom(seed)` with `int(n)` exactly uniform and `pick(items)` (`src/core/random/random.ts:44-93`).
  `nextAppSeed` is the app's clock-based seed (`:111`), used by callers, not by this module. Lint rule
  `seeded-random-only` forbids `Math.random` (`eslint.config.js:83-`).
- Basic dealer: `BASIC_CARD_SET` = the 169 classes in grid order (`src/core/deal/basic-deal.ts:8`),
  `dealBasicCard(random, hand)` deals seeded suits (`:21-36`), type `BasicCard { hand, cards }` (`:11-14`).
- Advanced dealer: `DRILLABLE_SPOTS` (47, chart order, `src/core/deal/advanced-deal.ts:24`);
  `priorActionFor(spot, random)` (`src/core/deal/advanced-card.ts:111-140`; unopened draws nothing);
  `dealAdvancedCard` deals spot, hand, `dealBasicCard(...).cards`, then `priorActionFor` (`:143-151`);
  `DealtAdvancedCard { spot, hand, cards, prior }` (`:11-18`).
- Levels: `dealableSpots(unlocked)` = drillable spots in unlocked levels, chart order
  (`src/core/deal/level-deal.ts:15-24`); `levelOf(situation)` (`src/core/level/level.ts:24`);
  `unlockedLevels(history)` (`:61-64`) is what callers pass in. Levels 1 + 2 = 8 unopened + 8 limpers = 16 spots
  (`chart.ts:57-60`, none of them excluded in `advanced-deal.ts:11-17`).
- Deck sizes: `DeckSize = 10 | 20 | 30 | 50` (`src/core/settings/settings.ts:3`).
- Storage: `loadProgress` returns schedules as raw `StoredValue`s (`src/storage/app-storage.ts:11`, `:50`). Not
  touched here.
- Tests: Vitest, node env; `src/**/*.test.ts` in `npm test`, `*.slow.test.ts` only with `SLOW_TESTS=1`
  (`vite.config.ts:6-25`); coverage ≥ 90% lines on `src/core/**`, ≥ 70% overall (`vite.config.ts:38-41`).
  Heavy-loop tests end with a bare `}, 30_000);` (e.g. `src/ui/Learn.ticks.test.tsx:159`). Baseline on
  `a84b839` (runner summary of `npx vitest run`): `Test Files 110 passed (110)`, `Tests 412 passed (412)`.
- Pure-module lint (`eslint.config.js:70-82`): no React, UI, storage or DOM in `src/core/**`.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/schedule/schedule.ts:37` → `cardKey` for every key the builder makes; `:72` → `dueCards` for the
    due phase (already sorted, A-1).
  - `src/core/deal/level-deal.ts:15` → `dealableSpots(unlocked)` for the Advanced spot list and the level filter.
  - `src/core/deal/basic-deal.ts:8,21` → `BASIC_CARD_SET` and `dealBasicCard` for suits (both modes).
  - `src/core/deal/advanced-card.ts:111` → `priorActionFor(spot, random)` for the prior action.
  - `src/core/deal/advanced-deal.ts:24` and `src/core/chart/hand-class.ts:15` → `DRILLABLE_SPOTS`,
    `HAND_CLASSES` to validate keys in `parseCardKey`.
  - `src/core/random/random.ts:44` → `createRandom(seed)`.
  - `src/core/settings/settings.ts:3` → `DeckSize`; `src/core/level/level.ts:5` → `Level`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Public API: `buildBasicDeck` / `buildAdvancedDeck` taking one options object and returning concrete cards each tagged with `key` and `origin` (§5). Approved by Q-1 (auto-accepted, recommended) | (b), (c), (d) | Two typed functions give callers (TASK-7.3, 7.12, 7.15) precise card types without narrowing; `key` lets TASK-7.15 store the deck and TASK-7.3 update the schedule; `origin` lets tests and the summary tell due from new | yes | pending Q-1 |
| D-2 | "Never answered" = the card has no valid key in `schedules` for that mode (Basic: no `basic:<hand>`; Advanced: no `adv:<seat>:<situation>:<hand>` for that spot). The answer history is not read. Approved by Q-2 (auto-accepted, recommended) | (b) | With (a) every card is either new or scheduled, so a deck is always full and no card is lost. With (b), cards answered in today's non-deck drills (which write records but no schedules, doc-46 "Not wired") would never be new and never be due, so they would vanish from decks; a learner who answered all 169 in the old Basic drill would get an empty Basic deck. Every deck answer writes a schedule (TASK-7.3/7.15), lesson answers too (TASK-7.1 spec "Not doing"), so (a) matches "answered" from the moment decks ship | yes | pending Q-2 |
| D-3 | One stream: `random = createRandom(seed)`. Phase 1 chooses every key (only the new-card draws use `random`). Phase 2 deals the cards in deck order from the same stream | Two derived streams (keys / dealing) | Task Notes: "Build the card list first (keys), then ask the dealers". Changing how a card is dealt (e.g. REQ-018 in M3) then never changes which cards are chosen. One stream is simpler and fully deterministic | no | n/a |
| D-4 | Due share = `Math.floor((size * 3) / 5)` | `Math.floor(size * 0.6)` | Integer arithmetic, exact: 10→6, 20→12, 30→18, 50→30 | no | n/a |
| D-5 | `parseCardKey` lives in `schedule.ts` beside `cardKey` and accepts only `cardKey` outputs for the 169 classes and the 47 drillable spots, so `cardKey(parsed.hand, parsed.spot) === key` for every non-null result | Put it in `deck.ts`; accept any chart spot | doc-46 follow-up names `schedule.ts`; a non-drillable spot cannot be dealt (`priorActionFor` throws for it, `advanced-card.ts:112-114`) | no | n/a |
| D-6 | Advanced new card: the spot is drawn uniformly from the unlocked drillable spots that still have at least one never-answered class not yet in this deck; then the class is drawn uniformly from that spot's remaining never-answered classes | Draw the spot from all unlocked spots and redraw on an empty one | REQ-025.5 "uniform spot, then class". Skipping exhausted spots keeps the draw count bounded and the deck repeat-free; it only differs once a spot's 169 classes are all scheduled | no | n/a |
| D-7 | AC#5–AC#8 run in the normal `npm test` suite, with the heavy ones ending `}, 30_000);`; no slow test file | A `*.slow.test.ts` plus a small always-on copy | Measured prototype of the key phase plus suit draws: 10,000 Basic decks of 20 in 41 ms on Node (scratch prototype). Even 20× that for the real code and coverage is ~1 s, so it is not a slow check | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/deck/deck.ts` — create: the deck builder.
- `src/core/schedule/schedule.ts` — modify: add `ParsedCardKey` and `parseCardKey` after `cardKey`.
- `src/core/deck/deck.test.ts` — create: SPEC-01 … SPEC-08 (acceptance).
- `src/core/deck/deck-rules.test.ts` — create: SPEC-09 … SPEC-13 (unit).
- `src/core/schedule/parse-card-key.test.ts` — create: SPEC-14 (unit).

### Components, interfaces and data
`src/core/schedule/schedule.ts` (addition; new value imports `HAND_CLASSES` from `../chart/hand-class` and
`DRILLABLE_SPOTS` from `../deal/advanced-deal` — no cycle, neither imports `schedule`):
```ts
export interface ParsedCardKey {
  readonly hand: HandClass;
  /** null for a Basic card. */
  readonly spot: SpotId | null;
}

/** The inverse of cardKey: { hand, spot } for 'basic:<hand>' or 'adv:<seat>:<situation>:<hand>' with hand in
 *  HAND_CLASSES and the spot one of DRILLABLE_SPOTS; null for anything else. Never throws. The returned spot is
 *  the DRILLABLE_SPOTS object itself. */
export function parseCardKey(key: string): ParsedCardKey | null;
```

`src/core/deck/deck.ts` (pure; imports only `src/core/**`). Shape pending Q-1 (Recommended (a), as below):
```ts
/** Where a deck card came from: due share, new card, or the soonest-due fill (REQ-025.1, .2). */
export type DeckCardOrigin = 'due' | 'new' | 'soonest';

export interface BasicDeckCard extends BasicCard {
  /** cardKey(hand, null). */
  readonly key: string;
  readonly origin: DeckCardOrigin;
}

export interface AdvancedDeckCard extends DealtAdvancedCard {
  /** cardKey(hand, spot). */
  readonly key: string;
  readonly origin: DeckCardOrigin;
}

export interface BasicDeckOptions {
  readonly size: DeckSize;
  /** Stored schedules by card key (TASK-7.1 D-1); keys of other modes and invalid keys are ignored (A-4). */
  readonly schedules: ReadonlyMap<string, CardSchedule>;
  /** Clock reading, epoch ms: a card is due when now >= dueAt. */
  readonly now: number;
  /** 0..MAX_SEED; RangeError from createRandom otherwise. */
  readonly seed: number;
}

export interface AdvancedDeckOptions extends BasicDeckOptions {
  /** The unlocked levels, e.g. unlockedLevels(history). */
  readonly unlocked: readonly Level[];
}

/** floor(size × 60%): 10→6, 20→12, 30→18, 50→30 (D-4). */
export function dueShare(size: DeckSize): number;

/** A Basic deck: up to `size` distinct cards, due share first, then new, then soonest-due fill. */
export function buildBasicDeck(options: BasicDeckOptions): BasicDeckCard[];

/** An Advanced deck over the unlocked levels' drillable spots, same rules. */
export function buildAdvancedDeck(options: AdvancedDeckOptions): AdvancedDeckCard[];
```
Invariants of every returned deck: keys are distinct; `key === cardKey(hand, spot ?? null)`; length is `size`
(A-7 aside); Basic cards are all `basic:` keys; Advanced cards are all in `dealableSpots(unlocked)`.

### Rules and algorithms
Eligible card (per deck): Basic — `parseCardKey(key)` is non-null with `spot === null`. Advanced — non-null,
`spot !== null` and `levelOf(spot.situation)` is in `unlocked`.

Phase 1 — keys (`random = createRandom(seed)` first, so an invalid seed throws before any work):
1. **Due share** (REQ-025.1). `due = dueCards(schedules, now)` filtered to eligible keys (already ordered by
   `dueAt`, then key, A-1). Take the first `dueShare(size)`; origin `due`.
2. **New cards** (REQ-025.2, .4, .5; D-2) while the deck has fewer than `size` cards:
   - Basic: `pool` = `BASIC_CARD_SET` (grid order) minus hands whose `basic:` key is in `schedules`. Each draw:
     `hand = pool.splice(random.int(pool.length), 1)[0]`. Stop when `pool` is empty.
   - Advanced: `spots = dealableSpots(unlocked)` (chart order); for each spot `pool[spot]` = `HAND_CLASSES` (grid
     order) minus hands whose `cardKey(hand, spot)` is in `schedules`. Each draw: `open = spots` with a non-empty
     pool; stop if `open` is empty; `spot = random.pick(open)`; `hand = pool[spot].splice(random.int(pool[spot].length), 1)[0]` (D-6).
   - Origin `new`. A drawn hand is removed from its pool, so no new card repeats; new cards are never scheduled,
     so they never repeat a due card.
3. **Soonest-due fill** (REQ-025.2) while the deck has fewer than `size` cards: every eligible key in
   `schedules` not already in the deck, sorted by `dueAt` then key (A-2), taken in order; origin `soonest`.

Phase 2 — concrete cards, in deck order, from the same `random` (D-3):
- Basic: `dealBasicCard(random, hand)` plus `key`, `origin`.
- Advanced: `cards = dealBasicCard(random, hand).cards`, then `prior = priorActionFor(spot, random)`; result
  `{ spot, hand, cards, prior, key, origin }` (same order of draws as `dealAdvancedCard`, `advanced-card.ts:147-150`).

Worked examples (T = `2026-01-10T12:00Z`, H = 1 h):
- Basic, size 20, 15 `basic:` keys due at T − 1H … T − 15H: due share 12 → the 12 with dueAt T − 15H … T − 4H in
  that order; then 8 new from the 154 unscheduled classes. The 3 least-overdue due cards wait (new cards remain).
- Basic, size 20, 160 keys scheduled with dueAt T + 1H … T + 160H, 9 unscheduled: due share 0; new = the 9 (in
  draw order); fill = the 11 keys due T + 1H … T + 11H.
- Basic, size 20, all 169 scheduled, 15 due at T − 1H … T − 15H, the rest due T + 1H …: due = 12 oldest; new = 0;
  fill = the 3 remaining due (T − 3H, T − 2H, T − 1H), then the 5 due T + 1H … T + 5H.
- Advanced, unlocked [1, 2], empty schedules, size 20: 16 open spots; each new card is a uniform spot then a
  uniform class; 20 distinct keys.

### Error handling and configuration
- `createRandom` throws `RangeError('Seed must be an integer from 0 to 4294967295, got …')` for an invalid seed
  (A-5). Nothing else throws for typed input: invalid keys are skipped (A-4); `unlocked = []` gives `[]` (A-6).
- No configuration. The 60% share is a constant from REQ-025.1.

## 6. Behaviour specification

Fixtures: `T = Date.parse('2026-01-10T12:00:00Z')`, `H = 3_600_000`; `sched(dueAt)` = `{ box: 1, dueAt, answeredAt: dueAt }`
(a valid `CardSchedule`); `SEED_BASE = 72_000` (A-8). Use plain `it(...)`, not `it.each`, so test counts hold.
Counts in AC#5, AC#6 and AC#8 are over cards with `origin === 'new'` and asserted with the exact bounds from the AC.

### SPEC-01: 15 due Basic cards — the 12 oldest first, then 8 new
- Verifies: AC#1
- Behaviour: Given 15 `basic:` schedules for the first 15 `HAND_CLASSES`, hand `i` due at `T − (i + 1)·H`, When `buildBasicDeck({ size: 20, schedules, now: T, seed: 1 })` runs, Then the deck has 20 cards; cards 0–11 have origin `due` and keys equal to the 12 oldest keys in order of `dueAt` ascending (hands 14, 13, …, 3); cards 12–19 have origin `new`, keys not in `schedules`, and all 20 keys are distinct.
- Verification: acceptance `src/core/deck/deck.test.ts::with 15 Basic cards due a deck of 20 starts with the 12 oldest due cards, oldest first, then 8 new cards`

### SPEC-02: 4 due Basic cards — those 4, then 16 new
- Verifies: AC#2
- Behaviour: Given 4 `basic:` schedules due at `T − 4H`, `T − 3H`, `T − 2H`, `T − 1H` (inserted in reverse order), When a Basic deck of 20 is built at T with seed 2, Then cards 0–3 are those 4 keys oldest first with origin `due`, and cards 4–19 are 16 distinct `new` cards whose keys are not in `schedules`.
- Verification: acceptance `src/core/deck/deck.test.ts::with 4 Basic cards due a deck of 20 holds those 4 due cards and 16 new cards`

### SPEC-03: Advanced decks only use unlocked-level Advanced due cards
- Verifies: AC#3
- Behaviour: Given due schedules `adv:CO:unopened:AKs` (level 1, T − 3H), `adv:BTN:limpers:KQs` (level 2, T − 2H), `adv:CO:raise:AKs` and `adv:HJ:raise:QQ` (level 3, T − 5H and T − 4H, the oldest), and `basic:AKs`, `basic:72o` (T − 6H), When `buildAdvancedDeck({ size: 20, unlocked: [1, 2], schedules, now: T, seed: 3 })` runs, Then cards 0–1 are `adv:CO:unopened:AKs` then `adv:BTN:limpers:KQs` with origin `due`; no key starts with `basic:` and no card has situation `raise`; every card's spot is in `dealableSpots([1, 2])`; the 20 keys are distinct.
- Verification: acceptance `src/core/deck/deck.test.ts::an Advanced deck with levels 1 and 2 unlocked holds no level-3 due card and no Basic due card`

### SPEC-04: 9 never-answered classes, then the 11 due soonest
- Verifies: AC#4
- Behaviour: Given `schedules` holding `basic:` keys for the first 160 `HAND_CLASSES`, hand `i` due at `T + (i + 1)·H` (none due), When a Basic deck of 20 is built at T with seed 4, Then cards 0–8 have origin `new` and their hands are exactly (as a set) the last 9 `HAND_CLASSES`; cards 9–19 have origin `soonest` and keys equal to hands 0–10 in that order; all 20 keys are distinct.
- Verification: acceptance `src/core/deck/deck.test.ts::with 160 classes answered and none due a deck of 20 holds the 9 never-answered classes then the 11 cards due soonest`

### SPEC-05: 10,000 Basic decks — no repeats, every class within 20% of uniform
- Verifies: AC#5
- Behaviour: Given empty `schedules`, When decks `i = 0 … 9,999` are built with `buildBasicDeck({ size: 20, schedules, now: T, seed: SEED_BASE + i })`, Then every deck has 20 distinct keys, all origin `new` (200,000 new cards in total), all 169 classes are drawn, and each class's count is between 947 and 1,420 inclusive. The `it` ends with a bare `}, 30_000);` (D-7).
- Verification: acceptance `src/core/deck/deck.test.ts::10,000 Basic decks from an empty history repeat no card and draw each class within 20% of its uniform share`

### SPEC-06: 1,000 Advanced decks — level 1–2 spots only, each within 20% of uniform
- Verifies: AC#6
- Behaviour: Given `unlocked = [1, 2]` and empty `schedules`, When decks `i = 0 … 999` are built with `buildAdvancedDeck({ size: 20, unlocked, schedules, now: T, seed: SEED_BASE + i })`, Then every card is origin `new`, its spot is one of `DRILLABLE_SPOTS` with situation `unopened` or `limpers`, all 16 such spots are picked, each spot's count over the 20,000 cards is between 1,000 and 1,500 inclusive (uniform share 1,250), and no deck repeats a key. The `it` ends with a bare `}, 30_000);`.
- Verification: acceptance `src/core/deck/deck.test.ts::1,000 Advanced decks with levels 1 and 2 unlocked pick only unopened and limpers spots, each within 20% of its uniform share`

### SPEC-07: Same seed and state give the same deck; another seed gives another
- Verifies: AC#7
- Behaviour: Given `unlocked = [1, 2, 3, 4, 5, 6]` and schedules with 3 due Advanced cards (`adv:CO:raise:AKs`, `adv:BB:re-raise:QQ`, `adv:SB:blind-defence:K9s`) plus 2 not due, When `buildAdvancedDeck` runs twice with seed 7 and the same options, Then the two decks are deep-equal (keys, origins, hole cards and prior actions, same order), and a deck built with seed 8 is not deep-equal to them. The same holds for `buildBasicDeck` (seed 7 twice equal, seed 8 different) with 3 due `basic:` cards. Every card satisfies `card.key === cardKey(card.hand, card.spot ?? null)`.
- Verification: acceptance `src/core/deck/deck.test.ts::the same seed and stored state give the same deck with the same suits and prior actions, and another seed gives another deck`

### SPEC-08: 3,000 Basic decks of 10 with 30 never-answered classes
- Verifies: AC#8
- Behaviour: Given `schedules` holding `basic:` keys for the first 139 `HAND_CLASSES`, all due at `T + 1H` or later (none due), so exactly the last 30 classes are never answered, When decks `i = 0 … 2,999` are built with `buildBasicDeck({ size: 10, schedules, now: T, seed: SEED_BASE + i })`, Then every card is origin `new` and its hand is one of those 30 classes (so no answered class is drawn as new), every deck has 10 distinct keys, and each of the 30 classes is drawn between 800 and 1,200 times inclusive. The `it` ends with a bare `}, 30_000);`.
- Verification: acceptance `src/core/deck/deck.test.ts::3,000 Basic decks of 10 draw new cards only from the 30 never-answered classes, each within 20% of its uniform share`

### SPEC-09: The due share is 60% rounded down, and spare due cards lead the fill
- Verifies: AC#1, AC#4
- Behaviour: Given `dueShare`, Then `dueShare(10/20/30/50)` = 6/12/18/30. Given 40 `basic:` keys due (hand `i` at `T − (i + 1)·H`) and 129 unscheduled, When decks of 10, 20, 30 and 50 are built, Then exactly 6, 12, 18 and 30 cards have origin `due` and the rest are `new`. Given all 169 classes scheduled, hands 0–14 due at `T − (i + 1)·H` and hands 15–168 due at `T + (i + 1)·H`, When a deck of 20 is built, Then cards 0–11 are hands 14 … 3 (origin `due`), cards 12–14 are hands 2, 1, 0 (origin `soonest`), and cards 15–19 are hands 15–19 (origin `soonest`) (A-2).
- Verification: unit `src/core/deck/deck-rules.test.ts::the due share is 60 percent rounded down and spare due cards come first in the soonest-due fill`

### SPEC-10: A spot whose classes are all answered gets no new card
- Verifies: AC#6
- Behaviour: Given `unlocked = [1]` and all 169 `adv:UTG:unopened:<hand>` keys scheduled and due at `T + 1H` or later, When 200 Advanced decks of 20 are built (seeds `SEED_BASE + i`), Then no `new` card is in UTG unopened, every `new` card is in one of the other 7 unopened spots, and each deck has 20 distinct keys.
- Verification: unit `src/core/deck/deck-rules.test.ts::a spot with every class already answered is never picked for a new Advanced card`

### SPEC-11: The Advanced soonest-due fill skips locked levels and Basic cards
- Verifies: AC#3
- Behaviour: Given `unlocked = [1]`, all 8 × 169 = 1,352 level-1 keys scheduled with dueAt `T + (j + 1)·H` (j = index in `dealableSpots([1])` × 169 + hand index), plus `adv:BTN:limpers:AA` and `basic:AA` scheduled at `T + 1` ms (sooner than all of them), When an Advanced deck of 20 is built at T, Then all 20 cards have origin `soonest`, their keys are the 20 level-1 keys with the smallest dueAt in order, and neither `adv:BTN:limpers:AA` nor `basic:AA` is in the deck.
- Verification: unit `src/core/deck/deck-rules.test.ts::the Advanced soonest-due fill uses only cards in unlocked levels`

### SPEC-12: Unreadable keys are ignored
- Verifies: AC#1, AC#3
- Behaviour: Given due schedules under `basic:XYZ`, `adv:UTG:raise:AKs` (not drillable), `adv:CO:nowhere:AKs`, `junk` and `basic:` (all at `T − 9H`, the oldest), plus `basic:AA` due at `T − 1H`, When a Basic deck of 20 and an Advanced deck of 20 (unlocked [1, 2]) are built, Then the Basic deck's card 0 is `basic:AA` (origin `due`) followed by 19 `new` cards, the Advanced deck has 0 `due` cards and 20 `new` cards, and none of the unreadable keys appears (A-4).
- Verification: unit `src/core/deck/deck-rules.test.ts::schedules under unreadable or undealable keys are ignored`

### SPEC-13: The deck does not depend on the order the schedules were stored in
- Verifies: AC#7
- Behaviour: Given one set of 30 schedules (10 due Basic, 10 due Advanced in levels 1–2, 10 not due, two pairs with equal dueAt) inserted into two Maps in opposite orders, When each deck mode is built from both Maps with seed 11, Then the decks from the two Maps are deep-equal, and the input Maps are unchanged.
- Verification: unit `src/core/deck/deck-rules.test.ts::the deck is the same whatever order the schedules were stored in`

### SPEC-14: parseCardKey inverts cardKey and rejects everything else
- Verifies: AC#3, AC#7
- Behaviour: Given every `HAND_CLASSES` entry × (null and every `DRILLABLE_SPOTS` entry) (8,112 keys), When `parseCardKey(cardKey(hand, spot))` runs, Then it returns `{ hand, spot }` (spot deep-equal, `null` for Basic) and `cardKey` of the result equals the key. Given `''`, `'basic:'`, `'basic:AKx'`, `'basic:AKs:x'`, `'adv:CO:unopened'`, `'adv:CO:unopened:AKs:x'`, `'adv:UTG:raise:AKs'`, `'adv:XX:unopened:AKs'`, `'adv:CO:nowhere:AKs'`, `'ADV:CO:unopened:AKs'` and `'junk'`, Then it returns `null` and never throws.
- Verification: unit `src/core/schedule/parse-card-key.test.ts::parseCardKey returns the hand and spot of every card key and null for anything else`

### SPEC-15: Lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When the command below runs, Then each step exits 0 with zero warnings, including the pure-module lint on `src/core/deck/**` and `seeded-random-only` (no `Math.random`). The `npm test` runner summary reads `Test Files 113 passed (113)` and `Tests 426 passed (426)` (110 / 412 baseline + 3 files / 14 tests). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/deck/deck.ts` ≥ 95% lines. `npm run test:tooling` passes with its pre-change count. Read every count from the runner summary. **Orchestrator step**: push the branch and record the green CI run.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-16: No screen, control, request, stored format, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs, Then the diff against base `a84b839383bfb9358c0a770591bacc422a9af5cb` touches no file under `src`, `tests`, `e2e`, `.github`, the root configs or `README.md` other than `src/core/deck/**`, `src/core/schedule/schedule.ts` and `src/core/schedule/parse-card-key.test.ts`; `src/core/deck` contains no network API, dynamic import or storage import. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 hold without new checks and DoD#7 needs no README change (A-9).
- Verification: command `test -z "$(git diff --name-only a84b839383bfb9358c0a770591bacc422a9af5cb -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/deck' ':!src/core/schedule/schedule.ts' ':!src/core/schedule/parse-card-key.test.ts')" && test -f src/core/deck/deck.ts && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(|storage/|indexedDB|Math\.random" src/core/deck`

## 7. Edge cases
- Fewer due cards than the share (SPEC-02), more (SPEC-01, SPEC-09), none (SPEC-04, SPEC-05).
- New cards run out (SPEC-04, SPEC-09); a single Advanced spot runs out (SPEC-10).
- Pool exhausted entirely: unreachable with D-2 (a) and `DeckSize` ≤ 50 (A-7); the loop ends without a repeat.
- Cards of the other mode or of a locked level: due phase (SPEC-03) and fill (SPEC-11).
- Unreadable keys (SPEC-12, SPEC-14). Equal due times (SPEC-13, A-1). Map insertion order (SPEC-13).
- Invalid seed: `createRandom` throws (A-5) — existing behaviour, `src/core/random/random-rules.test.ts`.
- `unlocked = []`: returns `[]` (A-6); not reachable from the app.
- Retry cards: not built here (TASK-7.5). Concurrency, interruption, permissions, dependency failure: N/A —
  synchronous pure code with no I/O.

## 8. Security considerations
- Trust boundary: schedule keys come from IndexedDB later (TASK-7.15). `parseCardKey` validates every key against
  `HAND_CLASSES` and `DRILLABLE_SPOTS` before use, and the builder never passes an unvalidated spot to
  `priorActionFor` (SPEC-12, SPEC-14). Values are typed `CardSchedule` (validated by the caller, TASK-7.15).
- Randomness: the seeded xoshiro128** stream (`random.ts`), as REQ-025.6 and REQ-048.3 require. The draw is
  for practice variety, not security or fairness between parties, so a CSPRNG is not needed.
- No network (SPEC-16), secrets, logging or new dependency.

## 9. Non-functional
- Runtime: a scratch prototype of the key phase plus suit draws (`createRandom`, pool splice, 2 `int` draws per
  card) built 10,000 Basic decks of 20 in 41 ms and 1,000 Advanced decks of 20 in 10 ms on Node 22. The real
  builder adds `dueCards` over an empty or small map and `parseCardKey`; budget ≤ 2 s for SPEC-05 under coverage,
  well inside the 30 s `it` timeout. No slow test (D-7).
- One deck costs O(S + P·169) for S schedules and P unlocked spots (≤ 47 × 169 = 7,943 pool entries), far under
  TASK-7's 100 ms budget; no timing assertion here.
- Statistical safety (fixed seeds, so each check is deterministic once green; margins checked for the first
  run):
  - AC#5: 200,000 draws over 169 classes, mean 1,183.4, binomial σ ≈ 34.3; bounds 947 / 1,420 are ≥ 6.8σ away.
    Drawing without replacement inside a deck only lowers the variance. Prototype: min 1,112, max 1,257.
  - AC#6: 20,000 spot draws over 16 spots, mean 1,250, σ ≈ 34.2; bounds 1,000 / 1,500 are 7.3σ away. Prototype:
    min 1,192, max 1,312.
  - AC#8: 30,000 draws over 30 classes, mean 1,000, σ ≈ 31.1; bounds 800 / 1,200 are 6.4σ away. Prototype:
    min 959, max 1,071.
  - Union bound over all classes/spots: failure probability < 10⁻⁸ per test.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/deck src/core/schedule`
  and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/deck/deck.test.ts` → SPEC-01 … SPEC-08 (acceptance). 8 tests; SPEC-05, -06, -08 end `}, 30_000);`.
  - `src/core/deck/deck-rules.test.ts` → SPEC-09 … SPEC-13 (unit). 5 tests.
  - `src/core/schedule/parse-card-key.test.ts` → SPEC-14 (unit). 1 test.
  - Expected totals: `npm test` 113 files, 426 tests; `npm run test:tooling` unchanged.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` green with the counts above.
  2. Temporarily change the due share to half the deck (`size / 2`). SPEC-01 and SPEC-09 fail. Revert.
  3. Temporarily drop the level filter on due cards. SPEC-03 fails. Revert.
  4. Temporarily draw the Advanced spot from `DRILLABLE_SPOTS` instead of the unlocked spots. SPEC-06 fails. Revert.
  5. Temporarily draw Basic new cards from all 169 classes (ignore schedules). SPEC-04 and SPEC-08 fail. Revert.
  6. Temporarily skip the level filter in the soonest-due fill. SPEC-11 fails. Revert.
  7. Read `deck.ts` and confirm every key is chosen before the first `dealBasicCard` / `priorActionFor` call (D-3).

## 11. Open questions
- None. Q-1 and Q-2 auto-accepted (recommended) — see qa.md.

## 12. Clarifications log
See `doit/TASK-7.2/qa.md`.
