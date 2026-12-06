# Spec: TASK-5.3 — Drill re-raise and re-raise-not-mine spots with a realistic story

Status: READY (approved 2026-12-06)
Task: TASK-5.3 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-017.5, REQ-017.6, REQ-017.9, REQ-016.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
`priorActionFor` gains its re-raise and re-raise-not-mine branches. Given a drillable re-raise spot (UTG to BB) or
re-raise-not-mine spot (MP to BB) and the seeded random source, it returns a random, realistic `{seat, kind}` list
of every action up to the learner's decision that the TLH-rules classifier reads back as the card's situation:
UTG–SB the learner raised first in and one later seat re-raised; BB 1–3 limpers, the BB raised and one limper
re-raised; re-raise-not-mine one raise and a later re-raise before the learner. `dealAdvancedCard(random, spots)`
then deals full re-raise and re-raise-not-mine cards, which the existing Advanced card view already draws as
markers plus the one line of text. The routed Advanced drill keeps dealing unopened cards until TASK-5.7 (D-1).
This mirrors TASK-5.2 (raise / raise-and-calls).

## 2. Scope
- In scope:
  - `src/core/deal/advanced-card.ts`: re-raise (UTG–SB and BB) and re-raise-not-mine stories as private helpers,
    reached from `priorActionFor(spot, random?)` (section 5); the `DealtAdvancedCard.prior` doc comment widened
    (A-7).
  - Tests: acceptance property tests for AC#1–#4 (10,000 per spot / per situation, normal suite, each with a
    `}, 30_000);` timeout); unit tests for error paths, draw order, reproducibility and the Q-1 distributions;
    an acceptance happy-dom test rendering 50 re-raise and 50 re-raise-not-mine dealt cards through
    `AdvancedCardView` (AC#5).
  - `src/core/deal/advanced-card-raise-rules.test.ts`: its "situations not built yet" list drops `HJ re-raise`
    (it now has a story) and uses `SB blind-defence-early` instead — the only edit to that file.
  - README: the Advanced drill paragraph adds re-raise and re-raise-not-mine stories.
- Not doing:
  - Changing what the routed Advanced drill (`#/advanced`) deals: it stays unopened-only (D-1). No change to
    `AdvancedDrill`, `AdvancedCardView`, `TableDiagram`, `actionLine`, `app.css`.
  - Limpers, blind-defence and blind-defence-early prior actions (TASK-5.4, TASK-5.5); those keep throwing
    `No prior action yet for <seat> <situation>`.
  - The level-aware dealer (TASK-5.7); hand filtering for re-raise cards (TASK-5.11).
  - Changes to `classifyPriorAction`, `SeatAction`, `ActionKind`, `toClassifierActions`, `DRILLABLE_SPOTS`,
    `UNOPENED_SPOTS`, `ADVANCED_FIXTURES`, `ACTION_FIXTURES`, the raise / raise-and-calls stories.
  - Edits to any locked test (byte-identical): `src/core/deal/advanced-card.test.ts`,
    `src/core/deal/advanced-card.raise.test.ts`, `src/core/deal/advanced-deal.test.ts`,
    `src/core/prior-action/prior-action.test.ts`, `src/ui/AdvancedDrill.test.tsx`,
    `src/ui/AdvancedDrill.actions.test.tsx`, `src/ui/AdvancedDrill.raise.test.tsx`, `e2e/advanced-card.spec.ts`,
    `e2e/prior-action.spec.ts`, `e2e/raise-action.spec.ts`, `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`.
  - A new e2e journey (A-6); bet sizes, pot, chip graphics; CI, Playwright config, npm scripts, new dependencies,
    slow tests.
- Scope budget: files=6, lines=560   (advanced-card.ts ~55; advanced-card.reraise.test.ts ~180; advanced-card-reraise-rules.test.ts ~170; advanced-card-raise-rules.test.ts ~2; AdvancedDrill.reraise.test.tsx ~140; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Signature stays `priorActionFor(spot: SpotId, random?: Random): SeatAction[]`. A re-raise or re-raise-not-mine spot without `random` throws `RangeError('A random source is needed for <seat> <situation>')`, the same message as raise | yes | One entry point for TASK-5.7; locked callers use one argument for unopened only (`src/core/deal/advanced-card.ts:56-69`, TASK-5.2 A-1) | A second entry point |
| A-2 | Generators are private helpers in `src/core/deal/advanced-card.ts`, reusing `chooseInOrder` (`advanced-card.ts:22-29`); no new exports | yes | Smallest surface, same as TASK-5.2 A-2; tests filter `DRILLABLE_SPOTS` by situation | New module under `src/core/prior-action/` |
| A-3 | No layout-sweep change. The routed screen is unchanged (D-1), so the existing "Advanced drill card" sweep state still covers every state a user can reach; no new control (DoD#8). Same reasoning as TASK-5.2 A-3 / TASK-5.9 A-3 | yes | DoD#5 covers new or changed reachable screen states; none changes. Avoids a locked-file edit | Append a fixture-page re-raise state to the locked sweep (`ask`) |
| A-4 | AC#1–#3 "10,000 prior actions" are 10,000 per spot (8 UTG–SB re-raise spots, the BB re-raise spot, 7 re-raise-not-mine spots); AC#4's are 10,000 per situation via `dealAdvancedCard(random, <that situation's drillable spots>)`. All run in the normal suite; every 10,000-draw `it` ends `}, 30_000);` (bare literal) | yes | Strictest reading of "each … spot"; user rule on seconds-long correctness fuzzing and the TASK-1.15 CI timing | 10,000 spread over all spots |
| A-5 | Fixed seeds: AC#1 `createRandom(51)`, AC#2 `createRandom(52)`, AC#3 `createRandom(53)`, AC#4 `createRandom(54)` (re-raise) / `createRandom(55)` (re-raise-not-mine), AC#5 `createRandom(56)`, unit tests 7, 11, 57, 58 | yes | Any fixed seed meets the ACs; distinct seeds avoid one stream shared by two tests | Other seeds |
| A-6 | No e2e journey. AC#5 is a DOM check (markers and text), done in happy-dom like TASK-5.2 SPEC-05; the real-browser rendering of generated cards through `AdvancedCardView` is already covered by `e2e/raise-action.spec.ts`, and markers use the same `TableDiagram` code path | yes | Lean CI rule: at most one e2e per story, detail in component tests; no AC needs a layout engine | A fixture-page e2e for a BB re-raise card |
| A-7 | `DealtAdvancedCard.prior`'s doc comment becomes "Every action before the learner's decision, in acting order, blind posts excluded (re-raise: includes the learner's own raise and the seats after it)" | yes | The re-raise list includes the learner's raise and later seats (D-2); the old comment ("before the learner") would mislead | Leave the comment |

## 3. Current system
- Stack: React 19 + TypeScript + Vite; Vitest (+ happy-dom per file) with v8 coverage, lines ≥ 70 overall and ≥ 90
  for `src/core/**`; Playwright. Scripts (`package.json:9-21`): `npm test` (`vitest run --coverage`), `npm run lint`
  (ESLint `--max-warnings 0` + `prettier --check`), `npm run typecheck`, `npm run format`, `npm run e2e`.
- `priorActionFor` (`src/core/deal/advanced-card.ts:56-69`): drillable check → `Not a drillable spot: <seat> <situation>`;
  unopened → folds, no draws; raise / raise-and-calls → needs `random` (`A random source is needed for …`), then
  `raiseStory` / `raiseAndCallsStory` (`advanced-card.ts:31-50`); anything else → `No prior action yet for …`.
  `chooseInOrder(random, from, k)` picks k distinct items with one `int` draw each (`advanced-card.ts:22-29`).
  `dealAdvancedCard(random, spots = UNOPENED_SPOTS)` draws spot, hand, suits, then `priorActionFor(spot, random)`
  (`advanced-card.ts:72-80`).
- Drillable spots (`src/core/deal/advanced-deal.ts:11-26`, chart rows `src/core/chart/chart.ts:57-66`):
  re-raise = UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB (9); re-raise-not-mine = MP, LJ, HJ, CO, BTN, SB, BB (7; UTG and
  UTG+1 excluded, so they hit `Not a drillable spot`).
- Classifier (`src/core/prior-action/prior-action.ts:18-25`): more than one raise-type action → `re-raise` if the
  learner is among the raisers, else `re-raise-not-mine`. `toClassifierActions` maps `raise` and `re-raise` → raise,
  `limp`/`complete`/`call` → call (`src/core/prior-action/seat-action.ts:21-33`).
- `actionLine` (`src/core/prior-action/action-line.ts:13-23`): skips folds; the learner's own action is "You <kind>"
  when first, "you <kind>" otherwise; others "<seat> <third person>" (`re-raises`, `completes`, `limps`). Approved
  in TASK-5.9 D-3 / Q-2(b) (`doit/TASK-5.9/spec.md:98`).
- `TableDiagram` draws one `[data-action]` marker per prior entry on its seat, in list order, so a seat that acts
  twice shows two markers (`src/ui/TableDiagram.tsx:66-73`; TASK-5.9 A-5). Labels: Fold, Limp, Complete, Call,
  Raise, Re-raise (`TableDiagram.tsx:19-26`).
- Established story shapes (locked fixtures and tests): `HJ re-raise` = UTG–LJ fold, HJ raise, CO fold, BTN re-raise,
  SB fold, BB fold → "You raise, BTN re-raises. You're on the HJ." (`src/ui/advanced-fixtures.ts:69-76`,
  `src/ui/AdvancedDrill.actions.test.tsx:138-153`); `HJ re-raise-not-mine` = UTG raise, UTG+1 fold, MP re-raise,
  LJ fold (`advanced-fixtures.ts:77-82`); a limper who re-raises shows `['limp', 're-raise']` and reads
  "UTG limps, you raise, UTG re-raises. You're on the HJ." (`AdvancedDrill.actions.test.tsx:230-243`).
- REQ-017.2 (`dreams/limit-flash/requirements.md:317`): for BB, an SB completion counts as a limper.
- Locked tests that constrain the design (checked; none contradicts it): `advanced-card.test.ts` (default deal stays
  unopened, draw order spot → hand → suits → prior, `CO limpers` still throws); `AdvancedDrill.test.tsx` /
  `AdvancedDrill.actions.test.tsx:210-225` (the route deals `dealAdvancedCard(createRandom(seed))`, folds only →
  D-1). `src/core/deal/advanced-card-raise-rules.test.ts:33-42` (unit, not locked) lists `HJ re-raise` as unbuilt —
  edited as in section 2.
- Existing code to reuse:
  - `src/core/deal/advanced-card.ts` → `chooseInOrder`, the drillable check, the missing-random error, `dealAdvancedCard`.
  - `src/core/random/random.ts` → `Random.int` for every choice.
  - `src/core/prior-action/prior-action.ts` + `seat-action.ts` → `classifyPriorAction(toClassifierActions(prior), seat)` in tests.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedCardView` for the AC#5 DOM test; mount helpers copied from `src/ui/AdvancedDrill.raise.test.tsx:14-55`.
  - `src/core/prior-action/action-line.ts` → not re-implemented; the AC#5 test builds the expected line independently.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The routed Advanced drill keeps dealing unopened cards only; re-raise and re-raise-not-mine cards are dealt by `dealAdvancedCard(random, spots)` with an explicit list and shown through `AdvancedCardView` in tests. TASK-5.7 switches the route | Route deals the new situations now | Locked tests pin the route and the default list (`src/ui/AdvancedDrill.actions.test.tsx:210-225`, `src/core/deal/advanced-card.test.ts:19-55`); task description: "the level-aware dealer TASK-5.7 decides when they are dealt in normal play"; same as TASK-5.2 D-1 | yes | codebase (locked tests, task description) |
| D-2 | Story shapes (R-1–R-3): the list runs until the action is back on the learner. UTG–SB re-raise: folds before the learner, the learner's `raise`, then every later seat once (one `re-raise`, the rest `fold`). BB re-raise: UTG–SB once each (`limp`, SB `complete`, or `fold`), BB `raise`, then each limper again in SEATS order (one `re-raise`, the rest `fold`). Re-raise-not-mine: one entry per seat before the learner, one `raise`, one later `re-raise`, the rest `fold` — no limps or calls | Stop the list at the re-raise; allow limps/calls in re-raise-not-mine | Matches the locked fixtures and tests (`src/ui/advanced-fixtures.ts:69-82`, TASK-5.9 A-2; `AdvancedDrill.actions.test.tsx:230-243`); AC#5's re-raise-not-mine text "<seat> raises, <seat> re-raises." has exactly two clauses, so every other seat folds; REQ-017.5 "the other limpers folded" | no | codebase |
| D-3 | AC#5's line for the BB re-raise card includes the limps before the BB's raise, e.g. "UTG limps, SB completes, you raise, UTG re-raises. You're on the BB." (AC#5 now names this form: "the limps then 'you raise, <seat> re-raises. You're on the BB.'"); the template "You raise, <seat> re-raises. You're on the <seat>." holds for UTG–SB | Literal original AC#5 for BB (drop the limp clauses: needs an `actionLine` change and breaks the approved, locked TASK-5.9 behaviour) | REQ-016.4 (each prior action appears in the line), REQ-017.5 (BB faces limpers), `actionLine` lowercase "you" approved in TASK-5.9 Q-2(b) and locked at `src/ui/AdvancedDrill.actions.test.tsx:242` | yes (user-visible text) | Q-2 (AC#5 reworded) |
| D-4 | Distributions (R-1–R-3): UTG–SB re-raise — the re-raiser uniform over the seats after the learner; BB re-raise — limper count uniform 1–3, limping seats uniform from UTG..SB (an SB limp is `complete`), the re-raiser uniform among the limpers; re-raise-not-mine — the raiser uniform from UTG to two seats before the learner, then the re-raiser uniform among the seats between the raiser and the learner (draw order in section 5) | (b) every distinct valid story equally likely; (c) re-raisers weighted toward blinds and late seats; (d) as (a) but the SB never limps in BB re-raise | Mirrors TASK-5.2 D-2/D-3 (uniform at each step); simple, testable tallies (SPEC-09) | yes | Q-1 (a) |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-card.ts` — re-raise and re-raise-not-mine stories in `priorActionFor`; `prior` doc comment (A-7)
- `src/core/deal/advanced-card.reraise.test.ts` — acceptance: AC#1–#4 property tests (new)
- `src/core/deal/advanced-card-reraise-rules.test.ts` — unit: errors, draw order, reproducibility, every shape occurs, Q-1 tallies (new)
- `src/core/deal/advanced-card-raise-rules.test.ts` — unbuilt list: `HJ re-raise` → `SB blind-defence-early`
- `src/ui/AdvancedDrill.reraise.test.tsx` — acceptance (happy-dom): AC#5 50 + 50 rendered cards (new)
- `README.md` — Advanced drill paragraph

### Components, interfaces and data
- `priorActionFor(spot: SpotId, random?: Random): SeatAction[]` (A-1). Order of checks:
  1. spot not in `DRILLABLE_SPOTS` → `RangeError('Not a drillable spot: <seat> <situation>')` (unchanged; UTG and
     UTG+1 re-raise-not-mine hit this).
  2. `unopened` → unchanged, no draws.
  3. `raise` / `raise-and-calls` / `re-raise` / `re-raise-not-mine` with `random === undefined` →
     `RangeError('A random source is needed for <seat> <situation>')`.
  4. `raise` / `raise-and-calls` → unchanged stories; `re-raise` → R-1 (UTG–SB) or R-2 (BB); `re-raise-not-mine` → R-3.
  5. any other situation → `RangeError('No prior action yet for <seat> <situation>')` (unchanged).
- Output invariants:
  - UTG–SB re-raise: exactly 9 entries, one per seat in SEATS order; entries before the learner `fold`; the learner's
    entry `raise`; after it exactly one `re-raise`, the rest `fold`.
  - BB re-raise: 9 + k entries (k = 1–3 limpers): entries 0–7 are UTG..SB in order with exactly k non-folds (`limp`,
    or `complete` for SB); entry 8 is `{BB, raise}`; entries 9.. are the k limpers in SEATS order, exactly one
    `re-raise`, the rest `fold`.
  - Re-raise-not-mine: exactly one entry per seat `SEATS[0..L-1]` in order, no entry for the learner or later seats;
    exactly one `raise`, exactly one `re-raise` after it, the rest `fold`.
  - In every case no seat other than the learner is left to act: the next to act is the learner. A new array each
    call; nothing mutated.
- `dealAdvancedCard` unchanged: spot → hand → suits → `priorActionFor(spot, random)`.

### Rules and algorithms
Let L = `SEATS.indexOf(learner)`. "Choose k" = `chooseInOrder` (`advanced-card.ts:22-29`); chosen seats are then
applied in SEATS order. Draw order within a story is exactly as listed (the unit replay test pins it).
Approved distributions (Q-1 (a), D-4) shown; D-2 shapes do not depend on Q-1.

- R-1 re-raise, UTG–SB (L = 0..7): `after = SEATS[L+1..8]`; `j = random.int(after.length)`; `after[j]` re-raises,
  the rest of `after` fold; `SEATS[0..L-1]` fold; the learner raises. SB: `after = [BB]`, always "BB re-raises".
- R-2 re-raise, BB: `k = 1 + random.int(3)`; limpers = choose k of `SEATS[0..7]` (UTG..SB); `j = random.int(k)` —
  the j-th limper in SEATS order re-raises. Round 1: each of UTG..SB `limp` if a limper (SB: `complete`), else
  `fold`; then `{BB, raise}`; round 2: each limper in SEATS order `re-raise` (j-th) or `fold`.
- R-3 re-raise-not-mine (L = 2..8, MP..BB): `r = random.int(L - 1)` (raiser UTG..SEATS[L-2]);
  `j = r + 1 + random.int(L - 1 - r)` (re-raiser SEATS[r+1..L-1]); all other seats before the learner fold. MP is
  always `[UTG raise, UTG+1 re-raise]`.
- Worked examples (illustrative draws):
  - HJ re-raise, j = 1 → `UTG F, UTG+1 F, MP F, LJ F, HJ raise, CO F, BTN re-raise, SB F, BB F`; line "You raise,
    BTN re-raises. You're on the HJ."; classifier → re-raise.
  - BB re-raise, k = 2 choosing UTG and SB, j = 0 → `UTG limp, UTG+1..BTN F, SB complete, BB raise, UTG re-raise,
    SB fold`; line "UTG limps, SB completes, you raise, UTG re-raises. You're on the BB." (D-3); classifier → re-raise.
  - BB re-raise-not-mine, r = 6 (BTN), j = 7 (SB) → `UTG..CO F, BTN raise, SB re-raise`; line "BTN raises, SB
    re-raises. You're on the BB."; classifier → re-raise-not-mine.

### Error handling and configuration
- `RangeError` messages as listed; developer errors only, never shown (the route deals unopened only, D-1). No
  configuration.

## 6. Behaviour specification

### SPEC-01: UTG–SB re-raise: I raised first in, one later seat re-raised, the rest folded, back on me
- Verifies: AC#1, DoD#1
- Behaviour: Given each of the 8 drillable re-raise spots UTG..SB and `createRandom(51)`, When
  `priorActionFor(spot, random)` is called 10,000 times per spot, Then every result has 9 entries whose seats are
  SEATS in order; every entry before the learner is `fold`; the learner's entry is `raise`; exactly one entry after
  the learner is `re-raise` and every other entry after the learner is `fold`; no `limp`, `complete`, `call`, and no
  other `raise`. So every seat but the learner and the re-raiser has folded and the next to act is the learner. For
  SB every result equals 7 folds, `{SB, raise}`, `{BB, re-raise}`.
- Verification: acceptance `src/core/deal/advanced-card.reraise.test.ts::10,000 prior actions per re-raise spot from UTG to SB have my raise first in, one later re-raise and folds elsewhere`

### SPEC-02: BB re-raise: 1–3 limpers, the BB raised, one limper re-raised, the other limpers folded
- Verifies: AC#2, DoD#1
- Behaviour: Given the BB re-raise spot and `createRandom(52)`, When `priorActionFor({seat:'BB', situation:'re-raise'}, random)`
  is called 10,000 times, Then in every result: the first 8 entries are UTG..SB in order; k of them (1 ≤ k ≤ 3) are
  limps (`limp`, or `complete` for SB) and the rest `fold`; entry 8 is `{BB, raise}`; the remaining entries are
  exactly the k limpers in SEATS order, exactly one `re-raise` and the others `fold`; the total length is 9 + k; no
  `call` and no other `raise`. So every limper has answered the BB's raise and the next to act is the BB.
- Verification: acceptance `src/core/deal/advanced-card.reraise.test.ts::10,000 BB re-raise prior actions have one to three limpers, my raise and one limper re-raising`

### SPEC-03: Re-raise-not-mine: a raise and a later re-raise before me, I have not acted
- Verifies: AC#3, DoD#1
- Behaviour: Given each of the 7 drillable re-raise-not-mine spots (MP, LJ, HJ, CO, BTN, SB, BB) and
  `createRandom(53)`, When `priorActionFor(spot, random)` is called 10,000 times per spot, Then every result lists
  each seat before the learner exactly once in SEATS order and no entry for the learner or a later seat; exactly one
  entry is `raise`, exactly one is `re-raise` and it comes after the raise; every other entry is `fold`. For MP every
  result equals `[{UTG, raise}, {UTG+1, re-raise}]`.
- Verification: acceptance `src/core/deal/advanced-card.reraise.test.ts::10,000 prior actions per re-raise-not-mine spot have a raise and a later re-raise before me and no action of mine`

### SPEC-04: Every dealt re-raise and re-raise-not-mine card classifies back to its situation
- Verifies: AC#4, DoD#1
- Behaviour: Given `createRandom(54)` with the 9 drillable re-raise spots and `createRandom(55)` with the 7 drillable
  re-raise-not-mine spots, When `dealAdvancedCard(random, spots)` deals 10,000 cards for each situation, Then
  `classifyPriorAction(toClassifierActions(card.prior), card.spot.seat)` equals `card.spot.situation` for every card,
  every card's spot is in the given list, and every spot of the list occurs (the list sizes 9 and 7 are asserted).
- Verification: acceptance `src/core/deal/advanced-card.reraise.test.ts::the classifier returns re-raise or re-raise-not-mine for 10,000 dealt cards of each`

### SPEC-05: Re-raise and re-raise-not-mine cards show their markers and line on the Advanced card
- Verifies: AC#5, DoD#1
- Behaviour: Given `createRandom(56)`, When 50 cards are dealt with `dealAdvancedCard(random, <re-raise spots>)` and
  then 50 with `dealAdvancedCard(random, <re-raise-not-mine spots>)` and each is mounted as `<AdvancedCardView card>`
  (happy-dom), Then for each card and each seat, the seat `li`'s `[data-action]` markers equal that seat's prior
  entries in order as `[kind, label]` (labels Raise, Re-raise, Limp, Complete, Fold); in particular the raiser's `li`
  (the learner for re-raise) holds a `raise` "Raise" marker and the re-raiser's `li` a `re-raise` "Re-raise" marker,
  and for re-raise-not-mine the learner's and later seats' `li`s hold none. The `[data-part="action-line"]` text is
  exactly: re-raise UTG–SB "You raise, <re-raiser> re-raises. You're on the <learner>."; re-raise BB the limp
  clauses ("<seat> limps" / "SB completes") in SEATS order, then "you raise, <re-raiser> re-raises", joined by ", ",
  then ". You're on the BB." (D-3); re-raise-not-mine "<raiser> raises, <re-raiser> re-raises. You're on the
  <learner>." (expected text built in the test from the prior, not via `actionLine`). Both situations occur 50
  times, and among the re-raise cards at least one BB card and at least one UTG–SB card occur.
- Verification: acceptance `src/ui/AdvancedDrill.reraise.test.tsx::50 re-raise and 50 re-raise-not-mine cards show the raise and re-raise markers and the matching line`

### SPEC-06: Missing random source, excluded spots and unbuilt situations are rejected
- Verifies: AC#1, AC#3
- Behaviour: Given no random source, When `priorActionFor({seat:'HJ', situation:'re-raise'})` and
  `priorActionFor({seat:'BB', situation:'re-raise-not-mine'})` are called, Then they throw
  `RangeError('A random source is needed for HJ re-raise')` / `('… for BB re-raise-not-mine')`. Given a random source,
  `{UTG, re-raise-not-mine}` and `{UTG+1, re-raise-not-mine}` throw `Not a drillable spot: <seat> <situation>`, and
  `{CO, limpers}`, `{BB, blind-defence}`, `{SB, blind-defence-early}` still throw `No prior action yet for <seat> <situation>`.
  The existing raise-rules test, with `HJ re-raise` replaced by `SB blind-defence-early` in its unbuilt list, still passes.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::priorActionFor rejects a missing random source for re-raise stories, the excluded re-raise-not-mine spots and situations not built yet`

### SPEC-07: Same seed, same stories; the prior action is drawn after the suits
- Verifies: AC#4, DoD#1
- Behaviour: Given two `createRandom(7)` streams `a`, `b` and the 16 re-raise + re-raise-not-mine drillable spots,
  When `dealAdvancedCard(a, spots)` runs 200 times and `b` replays `pick(spots)`, `pick(HAND_CLASSES)`,
  `dealBasicCard(b, hand)`, `priorActionFor(spot, b)` in that order, Then every card equals the replay; and 50 cards
  from seed 11 equal 50 cards from another seed-11 stream.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::re-raise cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed`

### SPEC-08: Every allowed story shape occurs
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given `createRandom(57)` and 10,000 draws per spot, When the stories are tallied, Then for each UTG–SB
  re-raise spot every seat after the learner occurs as the re-raiser; for BB re-raise limper counts 1, 2 and 3 all
  occur, an SB `complete` occurs, and each of UTG..SB occurs as the re-raiser; for each re-raise-not-mine spot every
  seat UTG..SEATS[L-2] occurs as the raiser and every seat UTG+1..SEATS[L-1] as the re-raiser.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::every re-raiser, raiser and limper count occurs`

### SPEC-09: Tallies match the approved distributions (Q-1)
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given `createRandom(58)` and 10,000 draws each, Then (within ±15% relative, as TASK-5.2's tally test):
  UTG re-raise — each of the 8 later seats re-raises ≈ 1/8; BB re-raise — limper counts 1, 2, 3 ≈ 1/3 each, the
  re-raiser is each of the limpers ≈ 1/k given k; BB re-raise-not-mine — each raiser UTG..BTN ≈ 1/7, and given the
  UTG raiser each re-raiser UTG+1..SB ≈ 1/7.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::UTG re-raise, BB re-raise and BB re-raise-not-mine tallies match the approved distributions`

### SPEC-10: Quality gates, coverage, no network, docs
- Verifies: DoD#2, DoD#3, DoD#6, DoD#7
- Behaviour: Given the change, When `npm run lint`, `npm run typecheck` and `npm test` run, Then lint and Prettier
  report zero warnings, tsc reports no errors, and coverage stays ≥ 90% lines for `src/core/**` and ≥ 70% overall. No
  `fetch`, URL or remote import is added (only `src/core/deal/advanced-card.ts` changes in production code). The
  README Advanced drill paragraph states that re-raise cards get a generated story (my raise first in and one later
  re-raise; for the BB 1–3 limpers, my raise and a limper's re-raise) and re-raise-not-mine cards a raise and a later
  re-raise before me, e.g. "You raise, BTN re-raises. You're on the HJ.", dealt once level unlocking (TASK-5.7) arrives.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-11: Accessibility, layout sweep and controls unchanged
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given no reachable screen, screen state or control changes (D-1, A-3), When `npm run e2e` runs, Then the
  existing "Advanced drill card" layout-sweep state passes unchanged (axe zero violations, same-origin only, no
  horizontal scroll 320–1440 px, card fits 375 × 667, 44 × 44 px targets), and `git diff --stat` shows
  `e2e/layout-sweep.spec.ts` untouched.
- Verification: command `npm run e2e`

## 7. Edge cases
- Smallest spots: SB re-raise (BB always re-raises) → SPEC-01; MP re-raise-not-mine (one possible story) → SPEC-03.
- UTG re-raise (no seats before the learner; 8 possible re-raisers) → SPEC-01, SPEC-08, SPEC-09.
- BB re-raise with SB as a limper (`complete`) and SB as the re-raiser → SPEC-02, SPEC-08; one limper (the re-raiser
  is the only limper) and three limpers → SPEC-02, SPEC-08.
- A seat acting twice (BB re-raise limpers) shows two markers in order → SPEC-05.
- Re-raiser directly before the learner / raiser directly before the re-raiser → SPEC-03, SPEC-08.
- Excluded spots (UTG and UTG+1 re-raise-not-mine) → SPEC-06. Missing random source; unbuilt situations → SPEC-06.
- Reproducibility / stream order → SPEC-07.
- Concurrency, persistence, permissions, network failure: N/A (pure synchronous function, nothing stored or fetched).

## 8. Security considerations
- No untrusted input: spots come from bundled chart constants; no user text, storage or network.
- Randomness: the seeded xoshiro128** source (REQ-048.3); fairness here means each allowed story occurs with the
  approved distribution (Q-1), not unpredictability. No CSPRNG needed (training app, no stakes).
- No new dependencies, secrets, logging or origins.

## 9. Non-functional
- Speed: ≈ 200,000 generated stories across the acceptance tests; each 10,000-draw `it` stays well under its
  `30_000` ms timeout under coverage (TASK-1.15 measured 5.6 s for TASK-5.2's largest). Normal suite (user rule).
- Purity: `advanced-card.ts` keeps no DOM or storage imports (REQ-048.1).

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx vitest run src/core/deal/advanced-card.reraise.test.ts src/ui/AdvancedDrill.reraise.test.tsx` (the routed drill at `npm run dev` → `#/advanced` still deals unopened cards, D-1)
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-card.reraise.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04 (acceptance)
  - `src/core/deal/advanced-card-reraise-rules.test.ts` → SPEC-06, SPEC-07, SPEC-08, SPEC-09 (unit)
  - `src/ui/AdvancedDrill.reraise.test.tsx` → SPEC-05 (acceptance, happy-dom)
- End-to-end scenario for the Judge: run the Run command and read the per-card failure names on a deliberate
  break (e.g. temporarily let the re-raiser `raise`); then `npm run dev`, open Advanced drill and confirm it still
  deals an unopened card ("Folded to you. You're on the <seat>." or "You're first to act. …").

## 11. Open questions
None. Q-1 answered (a) → D-4; Q-2 answered (AC#5 reworded to name the BB re-raise line) → D-3.

## 12. Clarifications log
See `doit/TASK-5.3/qa.md`.
