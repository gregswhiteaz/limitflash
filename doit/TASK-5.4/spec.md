# Spec: TASK-5.4 — Drill limpers spots with a realistic limp story before my seat

Status: READY (approved 2026-12-06)
Task: TASK-5.4 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-017.2, REQ-017.9, REQ-016.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
`priorActionFor` gains its limpers branch. Given a drillable limpers spot (UTG+1 to BB) and the seeded random
source, it returns a random, realistic `{seat, kind}` list with one entry per seat before the learner: 1 to 3 of
them limp (for the BB, an SB limp is `complete` and counts as a limper), the rest fold, nobody raises — which the
TLH-rules classifier reads back as `limpers`. `dealAdvancedCard(random, spots)` then deals full limpers cards, which
the existing Advanced card view already draws as markers plus the one line of text. The limp round is one shared
helper also used by the BB re-raise story from TASK-5.3 (same draws, same results). The routed Advanced drill keeps
dealing unopened cards until TASK-5.7 (D-1). This mirrors TASK-5.2 and TASK-5.3.

## 2. Scope
- In scope:
  - `src/core/deal/advanced-card.ts`: a private `limpRound(random, before)` helper (limper count, limping seats,
    `limp` / SB `complete` / `fold`), reached from `priorActionFor(spot, random?)` for `limpers`, and reused by
    `bbReRaiseStory` for its first round (D-3); the `priorActionFor` doc comment names limpers.
  - Tests: acceptance property tests for AC#1–#3 (10,000 per spot for AC#1, 10,000 for BB for AC#2, 10,000 dealt
    cards across the 8 spots for AC#3; normal suite, each with a bare `}, 30_000);` timeout); unit tests for error
    paths, draw order, reproducibility, the shared limp round, every shape occurring and the Q-1 distributions; an
    acceptance happy-dom test rendering 50 dealt limpers cards through `AdvancedCardView` (AC#4).
  - The "situations not built yet" lists in `src/core/deal/advanced-card-raise-rules.test.ts` and
    `src/core/deal/advanced-card-reraise-rules.test.ts` replace `CO limpers` with a still-unbuilt spot (unit,
    not locked).
  - `src/core/deal/advanced-card.test.ts:123-125` (locked by TASK-5.8): the `CO limpers` "No prior action yet"
    assertion is re-pinned to `BB blind-defence` (Q-2; one assertion replaced, check count kept).
  - README: the Advanced drill paragraph adds limpers stories.
- Not doing:
  - Changing what the routed Advanced drill (`#/advanced`) deals: it stays unopened-only (D-1). No change to
    `AdvancedDrill`, `AdvancedCardView`, `TableDiagram`, `actionLine`, `app.css`, answer buttons.
  - Blind-defence and blind-defence-early prior actions (TASK-5.5); those keep throwing
    `No prior action yet for <seat> <situation>`.
  - The level-aware dealer (TASK-5.7); hand filtering.
  - Changes to `classifyPriorAction`, `SeatAction`, `ActionKind`, `toClassifierActions`, `DRILLABLE_SPOTS`,
    `UNOPENED_SPOTS`, `ADVANCED_FIXTURES`, `ACTION_FIXTURES`, the unopened / raise / raise-and-calls / re-raise
    (UTG–SB) / re-raise-not-mine stories. `bbReRaiseStory` changes only by calling the shared helper — its draws
    and outputs stay identical (SPEC-07).
  - Edits to any other locked test (byte-identical): `src/core/deal/advanced-card.raise.test.ts`,
    `src/core/deal/advanced-card.reraise.test.ts`, `src/core/deal/advanced-deal.test.ts`,
    `src/core/prior-action/prior-action.test.ts`, `src/ui/AdvancedDrill.test.tsx`,
    `src/ui/AdvancedDrill.actions.test.tsx`, `src/ui/AdvancedDrill.raise.test.tsx`,
    `src/ui/AdvancedDrill.reraise.test.tsx`, `e2e/advanced-card.spec.ts`, `e2e/prior-action.spec.ts`,
    `e2e/raise-action.spec.ts`, `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`. In `advanced-card.test.ts` only
    lines 123-125 change (Q-2).
  - A new e2e journey (A-6); bet sizes, pot, chip graphics; CI, Playwright config, npm scripts, new dependencies,
    slow tests.
- Scope budget: files=8, lines=430   (advanced-card.ts ~30; advanced-card.limpers.test.ts ~120; advanced-card-limpers-rules.test.ts ~150; advanced-card-raise-rules.test.ts ~1; advanced-card-reraise-rules.test.ts ~1; advanced-card.test.ts ~2; AdvancedDrill.limpers.test.tsx ~110; README ~5)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Signature stays `priorActionFor(spot: SpotId, random?: Random): SeatAction[]`. A limpers spot without `random` throws `RangeError('A random source is needed for <seat> limpers')`, the same message as raise / re-raise | yes | One entry point for TASK-5.7 (TASK-5.2 A-1, TASK-5.3 A-1; `src/core/deal/advanced-card.ts:95-116`) | A second entry point; a no-random default story |
| A-2 | The generator is a private helper in `src/core/deal/advanced-card.ts`, reusing `chooseInOrder` (`advanced-card.ts:25-32`); no new exports | yes | Smallest surface, same as TASK-5.2 A-2 / TASK-5.3 A-2; tests filter `DRILLABLE_SPOTS` by situation | New module under `src/core/prior-action/` |
| A-3 | No layout-sweep change. The routed screen is unchanged (D-1), so the existing "Advanced drill card" sweep state still covers every reachable state; no new control (DoD#8). Same as TASK-5.2 A-3 / TASK-5.3 A-3 | yes | DoD#5 covers new or changed reachable screen states; none changes. A limpers card has at most 3 single markers, fewer than the BB re-raise card TASK-5.7 already plans to measure | Append a fixture-page limpers state to the locked sweep |
| A-4 | AC#1 "10,000 prior actions" are 10,000 per spot (8 spots); AC#2's 10,000 are for BB; AC#3's are 10,000 dealt cards in total via `dealAdvancedCard(random, LIMPERS_SPOTS)` ("across its drillable spots"). All run in the normal suite; every 10,000-draw `it` ends `}, 30_000);` (bare literal) | yes | Strictest reading of "each … spot"; AC#3 wording; user rule on seconds-long correctness fuzzing; TASK-1.15 timing | 10,000 spread over all spots for AC#1 |
| A-5 | Fixed seeds: AC#1 `createRandom(61)`, AC#2 `createRandom(62)`, AC#3 `createRandom(63)`, AC#4 `createRandom(64)`, unit tests 7, 11, 65, 66 and seeds 0–99 for the shared-round check. If seed 64 deals no BB card among the 50 (≈0.1% chance), the builder picks the next seed that does, before the first green build, and notes it | yes | Any fixed seed meets the ACs; 61–66 are unused by existing tests (51–58 are TASK-5.3's) | Other seeds |
| A-6 | No e2e journey. AC#4 is a DOM check (markers and text), done in happy-dom like TASK-5.2 SPEC-05 / TASK-5.3 SPEC-05; real-browser rendering of generated cards through `AdvancedCardView` is already covered by `e2e/raise-action.spec.ts`, and limp markers use the same `TableDiagram` code path (`e2e/prior-action.spec.ts` covers the CO limpers fixture) | yes | Lean CI rule: at most one e2e per story, detail in component tests; no AC needs a layout engine | A fixture-page e2e for a BB limpers card |

## 3. Current system
- Stack: React 19 + TypeScript + Vite; Vitest (+ happy-dom per file) with v8 coverage, lines ≥ 70 overall and ≥ 90
  for `src/core/**`; Playwright. Scripts (`package.json:9-21`): `npm test` (`vitest run --coverage`), `npm run lint`
  (ESLint `--max-warnings 0` + `prettier --check`), `npm run typecheck`, `npm run format`, `npm run e2e`.
- `priorActionFor` (`src/core/deal/advanced-card.ts:95-116`): drillable check → `Not a drillable spot: <seat> <situation>`;
  unopened → folds, no draws; raise / raise-and-calls / re-raise / re-raise-not-mine → needs `random`
  (`A random source is needed for …`, line 108), then the story helpers (lines 34-88); anything else (limpers,
  blind-defence, blind-defence-early) → `No prior action yet for …` (line 115).
- `bbReRaiseStory` (`advanced-card.ts:65-78`) already draws a limp round: `chooseInOrder(random, SEATS.slice(0, -1), 1 + random.int(3))`,
  each chosen seat `limp` (SB `complete`), the rest `fold` — exactly the BB limpers round (REQ-017.2 vs REQ-017.5).
  `chooseInOrder(random, from, k)` picks k distinct items with one `int` draw each (`advanced-card.ts:25-32`).
- `dealAdvancedCard(random, spots = UNOPENED_SPOTS)` draws spot, hand, suits, then `priorActionFor(spot, random)`
  (`advanced-card.ts:119-127`). `Random.int(n)` always consumes at least one draw, also for n = 1 (`src/core/random/random.ts:72-80`).
- Drillable limpers spots (`src/core/chart/chart.ts` `CHART_SPOTS`; none excluded in `src/core/deal/advanced-deal.ts:11-17`):
  UTG+1, MP, LJ, HJ, CO, BTN, SB, BB (8). UTG limpers is not a chart spot, so it hits `Not a drillable spot`.
- Classifier (`src/core/prior-action/prior-action.ts:18-22`): no raise-type action and some `call` by a seat other than
  the learner → `limpers`. `toClassifierActions` maps `limp` and `complete` → call (`src/core/prior-action/seat-action.ts:21-28`).
- `actionLine` (`src/core/prior-action/action-line.ts:13-23`) skips folds; others "<seat> limps" / "SB completes",
  joined by ", ", then ". You're on the <seat>." — e.g. "MP limps, HJ limps. You're on the CO." (REQ-016.4 example).
- `TableDiagram` draws one `[data-action]` marker per prior entry on its seat, folds included, labels Fold, Limp,
  Complete, … (`src/ui/TableDiagram.tsx:19-26`, marker loop after the blind chip).
- Established story shapes (locked fixtures/tests): `CO limpers` = UTG, UTG+1 fold, MP limp, LJ fold, HJ limp
  (`src/ui/advanced-fixtures.ts:57-62`); `BB limpers` = UTG..BTN fold, SB complete
  (`src/ui/advanced-fixtures.ts:84`); `situation-parity.tsv:10-17,61` has TLH-labelled limpers rows of the same shape.
- Locked tests that constrain the design: `src/core/deal/advanced-card.test.ts:119-129` (TASK-5.8) asserts
  `priorActionFor({seat:'CO', situation:'limpers'})` (no random) throws `No prior action yet for CO limpers` — this
  story must break that line (Q-2). `advanced-card.test.ts:19-110` (default deal stays unopened, draw order) and
  `AdvancedDrill.test.tsx` / `AdvancedDrill.actions.test.tsx` (route deals unopened) → D-1. The locked TASK-5.3 tests
  (`advanced-card.reraise.test.ts`, `AdvancedDrill.reraise.test.tsx`) guard the `bbReRaiseStory` refactor.
  Unlocked unit lists naming `CO limpers` as unbuilt: `src/core/deal/advanced-card-raise-rules.test.ts:33-37`,
  `src/core/deal/advanced-card-reraise-rules.test.ts:35-39`.
- Existing code to reuse:
  - `src/core/deal/advanced-card.ts` → `chooseInOrder`, the limp-round logic of `bbReRaiseStory` (extracted, D-3),
    the drillable check, the missing-random error, `dealAdvancedCard`.
  - `src/core/random/random.ts` → `Random.int` for every choice.
  - `src/core/prior-action/prior-action.ts` + `seat-action.ts` → `classifyPriorAction(toClassifierActions(prior), seat)` in tests.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedCardView` for the AC#4 DOM test; mount / `seatLi` / `LABELS` helpers copied
    from `src/ui/AdvancedDrill.reraise.test.tsx:12-51`.
  - `src/core/deal/advanced-card-reraise-rules.test.ts:105-111` → the `near` (±15% relative) tally helper pattern.
  - `src/core/prior-action/action-line.ts` → not re-implemented; the AC#4 test builds the expected line independently.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The routed Advanced drill keeps dealing unopened cards only; limpers cards are dealt by `dealAdvancedCard(random, spots)` with an explicit list and shown through `AdvancedCardView` in tests. TASK-5.7 switches the route | Route deals limpers now | Locked tests pin the route and default list (`src/ui/AdvancedDrill.actions.test.tsx:210-225`, `src/core/deal/advanced-card.test.ts:19-55`); task description: "the level-aware dealer TASK-5.7 decides when they are dealt"; same as TASK-5.2 / TASK-5.3 D-1 | yes | codebase (locked tests, task description) |
| D-2 | Story shape (L-1): exactly one entry per seat before the learner, SEATS order; 1–min(3, L) of them limp (`limp`, or `complete` for the SB when the learner is BB), the rest `fold`; no `call`, `raise`, `re-raise`; no entry for the learner or later seats | Omit folded seats; use `call` for limps | Matches the locked fixtures (`src/ui/advanced-fixtures.ts:57-62,84`), the unopened shape (one entry per earlier seat) and REQ-016.4 markers ("limp"); `complete` for SB per REQ-017.2 and the BB re-raise story | no | codebase |
| D-3 | One private `limpRound(random, before)` builds the limp round for both limpers and BB re-raise; `bbReRaiseStory` calls it and keeps its draw order, so every BB re-raise story is unchanged for every seed | Copy the logic into a second helper | Parent instruction (reuse TASK-5.3's BB limper drawing); `bbReRaiseStory`'s draws `1 + int(3)` then `chooseInOrder` equal `1 + int(min(3, 8))` then `chooseInOrder` (`advanced-card.ts:66-67`) | no | codebase |
| D-4 | Distribution (L-1): limper count uniform over 1..min(3, L); limping seats uniform among the seats before the learner (`chooseInOrder`); an SB limp before the BB is `complete`. Consequences: UTG+1 always `UTG limps`; MP 1 or 2 limpers ½ each; BB — SB completes ≈ ¼, SB alone completes ≈ 1/24 | (b) every distinct limper set equally likely (BB: 3 limpers ≈ 61%, MP 2 limpers ⅓); (c) limpers weighted toward later seats; (d) as (a) but the SB completes before the BB ½ of the time | Same rule as the approved BB re-raise limp round (TASK-5.3 D-4, Q-1 (a)) and TASK-5.2's limpers-before-a-raise (uniform at each step); simple, testable tallies (SPEC-09) | yes | Q-1 (a) |
| D-5 | Re-pin the locked assertion `advanced-card.test.ts:123-125` from `CO limpers` to `{ seat: 'BB', situation: 'blind-defence' }` → `RangeError('No prior action yet for BB blind-defence')` (unlock under TASK-5.8 with reason "TASK-5.4 Q-2"); the unlocked unit lists swap `CO limpers` for `BB blind-defence-early` (raise-rules) and `SB blind-defence` (reraise-rules) | Keep `CO limpers` throwing without a random source (a misleading message, A-1 broken); delete the assertion (loosens a locked test) | Building limpers necessarily changes that call's outcome; replacing keeps the check count and the test's intent ("situations not built yet") | yes (locked test of another story) | Q-2 (unlocked under TASK-5.8, reason "TASK-5.4 Q-2") |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-card.ts` — `limpRound` helper; limpers branch in `priorActionFor`; `bbReRaiseStory` uses `limpRound`; doc comment
- `src/core/deal/advanced-card.limpers.test.ts` — acceptance: AC#1–#3 property tests (new)
- `src/core/deal/advanced-card-limpers-rules.test.ts` — unit: errors, draw order, reproducibility, shared limp round, every shape occurs, Q-1 tallies (new)
- `src/core/deal/advanced-card-raise-rules.test.ts` — unbuilt list: `CO limpers` → `BB blind-defence-early`
- `src/core/deal/advanced-card-reraise-rules.test.ts` — unbuilt list: `CO limpers` → `SB blind-defence`
- `src/core/deal/advanced-card.test.ts` — lines 123-125 only: `CO limpers` → `BB blind-defence` (locked, TASK-5.8; Q-2)
- `src/ui/AdvancedDrill.limpers.test.tsx` — acceptance (happy-dom): AC#4 50 rendered cards (new)
- `README.md` — Advanced drill paragraph

### Components, interfaces and data
- `priorActionFor(spot: SpotId, random?: Random): SeatAction[]` (A-1). Order of checks:
  1. spot not in `DRILLABLE_SPOTS` → `RangeError('Not a drillable spot: <seat> <situation>')` (unchanged; UTG limpers hits this).
  2. `unopened` → unchanged, no draws.
  3. `limpers` / `raise` / `raise-and-calls` / `re-raise` / `re-raise-not-mine` with `random === undefined` →
     `RangeError('A random source is needed for <seat> <situation>')`.
  4. `limpers` → `limpRound(random, before)` where `before = SEATS.slice(0, SEATS.indexOf(seat))`; other situations
     → unchanged stories.
  5. `blind-defence`, `blind-defence-early` → `RangeError('No prior action yet for <seat> <situation>')` (unchanged).
- `limpRound(random: Random, before: readonly Seat[]): SeatAction[]` (private): `k = 1 + random.int(Math.min(3, before.length))`;
  `chosen = chooseInOrder(random, before, k)`; returns `before.map(seat => ({ seat, kind: !chosen.has(seat) ? 'fold' : seat === 'SB' ? 'complete' : 'limp' }))`.
  Precondition `before.length ≥ 1` (true for every drillable limpers spot and for BB re-raise).
- `bbReRaiseStory(random)`: `round1 = limpRound(random, SEATS.slice(0, -1))`; limpers = seats of round1 non-folds;
  `j = random.int(limpers.length)`; returns `[...round1, {BB, raise}, ...limpers.map(re-raise if j-th else fold)]` —
  same draws and output as today.
- Output invariants (limpers): L = `SEATS.indexOf(learner)` (1..8) entries, seats `SEATS[0..L-1]` in order; non-fold
  count k with 1 ≤ k ≤ min(3, L); non-fold kind is `complete` for SB, `limp` otherwise; no other kinds. A new array
  each call; nothing mutated.
- `dealAdvancedCard` unchanged: spot → hand → suits → `priorActionFor(spot, random)`.

### Rules and algorithms
- L-1 limpers (L = 1..8): `k = 1 + random.int(min(3, L))`, then `chooseInOrder(random, SEATS[0..L-1], k)` (k draws).
  Draw order exactly as listed (the unit replay test pins it). Distribution per D-4 (approved, Q-1 (a)).
- Worked examples (illustrative draws):
  - UTG+1 limpers: `k = 1 + int(1) = 1` (one draw), choose 1 of [UTG] (one draw) → `[UTG limp]`; line "UTG limps.
    You're on the UTG+1."; classifier → limpers.
  - CO limpers, k = 2 choosing MP and HJ → `UTG F, UTG+1 F, MP limp, LJ F, HJ limp`; line "MP limps, HJ limps.
    You're on the CO." (matches `ACTION_FIXTURES['CO limpers']`).
  - BB limpers, k = 1 choosing SB → `UTG..BTN F, SB complete`; line "SB completes. You're on the BB."
  - BB limpers, k = 3 choosing UTG, BTN, SB → `UTG limp, UTG+1..CO F, BTN limp, SB complete`; line "UTG limps, BTN
    limps, SB completes. You're on the BB."

### Error handling and configuration
- `RangeError` messages as listed; developer errors only, never shown (the route deals unopened only, D-1). No
  configuration.

## 6. Behaviour specification

### SPEC-01: Limpers UTG+1 to BB: 1–3 earlier seats limp, nobody raises, the rest fold
- Verifies: AC#1, DoD#1
- Behaviour: Given each of the 8 drillable limpers spots (UTG+1, MP, LJ, HJ, CO, BTN, SB, BB — list asserted) and
  `createRandom(61)`, When `priorActionFor(spot, random)` is called 10,000 times per spot, Then every result lists
  each seat before the learner exactly once in SEATS order and no entry for the learner or a later seat; the number
  of non-fold entries is between 1 and min(3, L) (so exactly 1 for UTG+1, at most 2 for MP); every non-fold entry is
  `limp`, or `complete` when its seat is SB; no `call`, `raise` or `re-raise` occurs. For UTG+1 every result equals
  `[{UTG, limp}]`.
- Verification: acceptance `src/core/deal/advanced-card.limpers.test.ts::10,000 prior actions per limpers spot from UTG+1 to BB have one to three limpers before me, no raise and folds elsewhere`

### SPEC-02: BB limpers: the SB completes or folds, a completion counts as a limper, the SB alone completing occurs
- Verifies: AC#2, DoD#1
- Behaviour: Given the BB limpers spot and `createRandom(62)`, When `priorActionFor({seat:'BB', situation:'limpers'}, random)`
  is called 10,000 times, Then in every result the SB entry (the last) is `complete` or `fold`; the count of `limp`
  plus `complete` entries is 1–3 (so a completion is one of the limpers); across the 10,000 both an SB `complete` and
  an SB `fold` occur; and at least one result equals 7 folds (UTG..BTN) followed by `{SB, complete}`.
- Verification: acceptance `src/core/deal/advanced-card.limpers.test.ts::10,000 BB limpers prior actions have the SB completing or folding, a completion counting as a limper and the SB alone completing`

### SPEC-03: Every dealt limpers card classifies back to limpers
- Verifies: AC#3, DoD#1
- Behaviour: Given `createRandom(63)` and the 8 drillable limpers spots (size asserted), When `dealAdvancedCard(random, spots)`
  deals 10,000 cards, Then `classifyPriorAction(toClassifierActions(card.prior), card.spot.seat)` is `limpers` for
  every card, every card's spot is in the list, and every one of the 8 spots occurs.
- Verification: acceptance `src/core/deal/advanced-card.limpers.test.ts::the classifier returns limpers for 10,000 dealt limpers cards from UTG+1 to BB`

### SPEC-04: Limpers cards show limp markers and the limps in acting order on the Advanced card
- Verifies: AC#4, DoD#1
- Behaviour: Given `createRandom(64)` (A-5), When 50 cards are dealt with `dealAdvancedCard(random, <limpers spots>)`
  and each is mounted as `<AdvancedCardView card>` (happy-dom), Then for each card and each seat the seat `li`'s
  `[data-action]` markers equal that seat's prior entries in order as `[kind, label]` (Limp, Complete, Fold); every
  limper's `li` holds exactly one marker, `['limp', 'Limp']` or for the SB `['complete', 'Complete']`; the learner's
  and later seats' `li`s hold none; and the `[data-part="action-line"]` text is exactly the limp clauses ("<seat>
  limps", "SB completes") in SEATS order joined by ", ", then ". You're on the <learner>." (expected text built in the
  test from the prior, not via `actionLine`). All 50 cards are limpers cards, and at least one BB card and one non-BB
  card occur.
- Verification: acceptance `src/ui/AdvancedDrill.limpers.test.tsx::50 limpers cards show a limp or complete marker on every limper and list the limps in acting order`

### SPEC-05: Missing random source and unbuilt situations are rejected; the locked assertion is re-pinned
- Verifies: AC#1, AC#2
- Behaviour: Given no random source, When `priorActionFor({seat:'CO', situation:'limpers'})` and
  `priorActionFor({seat:'BB', situation:'limpers'})` are called, Then they throw
  `RangeError('A random source is needed for CO limpers')` / `('… for BB limpers')`. Given a random source,
  `{UTG, limpers}` throws `Not a drillable spot: UTG limpers`, and `{SB, blind-defence}`, `{BB, blind-defence}`,
  `{SB, blind-defence-early}`, `{BB, blind-defence-early}` still throw `No prior action yet for <seat> <situation>`.
  The raise-rules, reraise-rules and (re-pinned, Q-2) `advanced-card.test.ts` unbuilt checks still pass.
- Verification: unit `src/core/deal/advanced-card-limpers-rules.test.ts::priorActionFor rejects a missing random source for limpers stories, UTG limpers and situations not built yet`

### SPEC-06: Same seed, same stories; the prior action is drawn after the suits
- Verifies: AC#3, DoD#1
- Behaviour: Given two `createRandom(7)` streams `a`, `b` and the 8 limpers spots, When `dealAdvancedCard(a, spots)`
  runs 200 times and `b` replays `pick(spots)`, `pick(HAND_CLASSES)`, `dealBasicCard(b, hand)`, `priorActionFor(spot, b)`
  in that order, Then every card equals the replay; and 50 cards from seed 11 equal 50 cards from another seed-11 stream.
- Verification: unit `src/core/deal/advanced-card-limpers-rules.test.ts::limpers cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed`

### SPEC-07: BB limpers and BB re-raise share one limp round
- Verifies: AC#2
- Behaviour: Given seeds 0–99, When `priorActionFor({BB, limpers}, createRandom(s))` and
  `priorActionFor({BB, re-raise}, createRandom(s))` are called on fresh streams, Then the first 8 entries of the
  re-raise story equal the limpers story for every seed (same draws, same limp round, D-3).
- Verification: unit `src/core/deal/advanced-card-limpers-rules.test.ts::BB limpers and the BB re-raise limp round match for the same seed`

### SPEC-08: Every allowed limper count and limping seat occurs
- Verifies: AC#1, AC#2
- Behaviour: Given `createRandom(65)` and 10,000 draws per limpers spot, When the stories are tallied, Then for each
  spot every count 1..min(3, L) occurs and every seat before the learner occurs as a limper (for BB, SB as `complete`).
- Verification: unit `src/core/deal/advanced-card-limpers-rules.test.ts::every limper count and limping seat occurs`

### SPEC-09: Tallies match the approved distribution (Q-1)
- Verifies: AC#1, AC#2
- Behaviour: Given `createRandom(66)` and 10,000 draws each, Then (within ±15% relative, as TASK-5.3's tally test):
  BB limpers — limper counts 1, 2, 3 ≈ ⅓ each, each of UTG..SB limps (SB completes) ≈ ¼, the SB alone completes
  ≈ 1/24; MP limpers — 1 and 2 limpers ≈ ½ each, and given one limper UTG and UTG+1 ≈ ½ each.
- Verification: unit `src/core/deal/advanced-card-limpers-rules.test.ts::BB and MP limpers tallies match the approved distribution`

### SPEC-10: Quality gates, coverage, no network, docs
- Verifies: DoD#2, DoD#3, DoD#6, DoD#7
- Behaviour: Given the change, When `npm run lint`, `npm run typecheck` and `npm test` run, Then lint and Prettier
  report zero warnings, tsc reports no errors, and coverage stays ≥ 90% lines for `src/core/**` and ≥ 70% overall. No
  `fetch`, URL or remote import is added (only `src/core/deal/advanced-card.ts` changes in production code). The
  README Advanced drill paragraph states that limpers cards get a generated story of 1–3 limpers before me with the
  rest folding (for the BB an SB completion counts as a limper), e.g. "MP limps, HJ limps. You're on the CO.", dealt
  once level unlocking (TASK-5.7) arrives.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-11: Accessibility, layout sweep and controls unchanged
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given no reachable screen, screen state or control changes (D-1, A-3), When `npm run e2e` runs, Then the
  existing "Advanced drill card" layout-sweep state passes unchanged (axe zero violations, same-origin only, no
  horizontal scroll 320–1440 px, card fits 375 × 667, 44 × 44 px targets), and `git diff --stat main` shows
  `e2e/layout-sweep.spec.ts` untouched.
- Verification: command `npm run e2e`

## 7. Edge cases
- Smallest spot: UTG+1 (one possible story, `[UTG limp]`) → SPEC-01; MP at most 2 limpers → SPEC-01, SPEC-09.
- BB with the SB alone completing; SB folding; SB as one of 2–3 limpers → SPEC-02, SPEC-08.
- SB learner: BTN is the last seat before it, no `complete` possible → SPEC-01.
- Three limpers (maximum) at LJ and later → SPEC-01, SPEC-08.
- BB re-raise unchanged after the refactor → SPEC-07 plus the locked TASK-5.3 tests.
- Excluded spot (UTG limpers), missing random source, unbuilt situations → SPEC-05.
- Reproducibility / stream order → SPEC-06.
- Concurrency, persistence, permissions, network failure: N/A (pure synchronous function, nothing stored or fetched).

## 8. Security considerations
- No untrusted input: spots come from bundled chart constants; no user text, storage or network.
- Randomness: the seeded xoshiro128** source (REQ-048.3); fairness means each allowed story occurs with the approved
  distribution (Q-1), not unpredictability. No CSPRNG needed (training app, no stakes).
- No new dependencies, secrets, logging or origins.

## 9. Non-functional
- Speed: ≈ 100,000 generated stories in the acceptance tests and ≈ 100,000 in the unit tallies; each 10,000-draw
  `it` stays well under its `30_000` ms timeout under coverage (TASK-1.15 measured 5.6 s for TASK-5.2's largest).
  Normal suite (user rule); nothing goes in the slow group.
- Purity: `advanced-card.ts` keeps no DOM or storage imports (REQ-048.1).

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx vitest run src/core/deal/advanced-card.limpers.test.ts src/ui/AdvancedDrill.limpers.test.tsx` (the routed drill at `npm run dev` → `#/advanced` still deals unopened cards, D-1)
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-card.limpers.test.ts` → SPEC-01, SPEC-02, SPEC-03 (acceptance)
  - `src/core/deal/advanced-card-limpers-rules.test.ts` → SPEC-05, SPEC-06, SPEC-07, SPEC-08, SPEC-09 (unit)
  - `src/ui/AdvancedDrill.limpers.test.tsx` → SPEC-04 (acceptance, happy-dom)
- End-to-end scenario for the Judge: run the Run command and read the per-card failure names on a deliberate break
  (e.g. temporarily allow 4 limpers or let a limper `call`); run `npm test` to confirm the TASK-5.3 re-raise tests
  still pass after the `limpRound` refactor; then `npm run dev`, open Advanced drill and confirm it still deals an
  unopened card ("Folded to you. You're on the <seat>." or "You're first to act. …").

## 11. Open questions
None. Q-1 answered (a) → D-4; Q-2 answered as recommended → D-5 (`src/core/deal/advanced-card.test.ts` unlocked under TASK-5.8 for the one re-pin).

## 12. Clarifications log
See `doit/TASK-5.4/qa.md`.
