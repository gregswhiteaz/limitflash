# Spec: TASK-5.5 — Drill blind-defence spots with a realistic raise into my blind

Status: READY (approved 2026-12-06)
Task: TASK-5.5 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-017.7, REQ-017.8, REQ-017.9, REQ-016.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
`priorActionFor` gains its last two branches, blind-defence-early and blind-defence. Given a SB or BB spot in one of
these situations and the seeded random source, it returns one `{seat, kind}` entry per seat before the learner:
exactly one seat raises (UTG, UTG+1, MP or LJ for blind-defence-early; HJ, CO, BTN or, for the BB only, SB for
blind-defence), every other seat folds — which the TLH-rules classifier reads back as the card's situation.
`dealAdvancedCard(random, spots)` then deals full blind-defence cards, which the existing Advanced card view already
draws as markers plus "<raiser> raises. You're on the <SB or BB>.". With every situation built, the
"No prior action yet" branch becomes unreachable: it is removed in favour of an exhaustive `switch` (D-5), and the
four tests that pinned it are re-pinned to other real error paths without dropping a check (D-6, Q-2). The routed
Advanced drill keeps dealing unopened cards until TASK-5.7 (D-1). This mirrors TASK-5.2, 5.3 and 5.4.

## 2. Scope
- In scope:
  - `src/core/deal/advanced-card.ts`: a private `blindDefenceStory(random, before, raisers)` helper (one uniform
    raiser among the allowed seats, folds elsewhere); `priorActionFor` dispatches every non-unopened situation
    through one exhaustive `switch` after the missing-random check, so the `No prior action yet` throw is gone (D-5);
    the doc comment names every situation.
  - Tests: acceptance property tests for AC#1–#4 (10,000 per spot for AC#1–#3, 10,000 dealt cards per situation for
    AC#4; normal suite, every 10,000-draw `it` ends with a bare `}, 30_000);`); unit tests for error paths, draw
    order, reproducibility, the one-draw uniform raiser, Q-1 tallies, and "every drillable spot now has a prior
    action"; an acceptance happy-dom test rendering 50 + 50 dealt cards through `AdvancedCardView` (AC#5).
  - Re-pin the "situations not built yet" checks (D-6): `src/core/deal/advanced-card.test.ts:122-129` (locked by
    TASK-5.8, Q-2), and the unlocked `unbuilt` lists in `advanced-card-raise-rules.test.ts:33-43`,
    `advanced-card-reraise-rules.test.ts:35-44` and `advanced-card-limpers-rules.test.ts:28-38`.
  - README: the Advanced drill paragraph adds blind-defence stories.
- Not doing:
  - Changing what the routed Advanced drill (`#/advanced`) deals: it stays unopened-only (D-1). No change to
    `AdvancedDrill`, `AdvancedCardView`, `TableDiagram`, `actionLine`, `app.css`, answer buttons.
  - The level-aware dealer (TASK-5.7); hand filtering (TASK-5.11); answers.
  - Changes to `classifyPriorAction`, `EARLY_RAISERS` (only imported), `SeatAction`, `ActionKind`,
    `toClassifierActions`, `DRILLABLE_SPOTS`, `UNOPENED_SPOTS`, `ADVANCED_FIXTURES`, `ACTION_FIXTURES`, or the
    unopened / limpers / raise / raise-and-calls / re-raise / re-raise-not-mine stories (their draws and outputs
    stay identical; the locked TASK-5.2/5.3/5.4 tests guard this).
  - Edits to any other locked test (byte-identical): `src/core/deal/advanced-card.raise.test.ts`,
    `src/core/deal/advanced-card.reraise.test.ts`, `src/core/deal/advanced-card.limpers.test.ts`,
    `src/core/deal/advanced-deal.test.ts`, `src/core/prior-action/prior-action.test.ts`, `src/ui/AdvancedDrill.test.tsx`,
    `src/ui/AdvancedDrill.actions.test.tsx`, `src/ui/AdvancedDrill.raise.test.tsx`,
    `src/ui/AdvancedDrill.reraise.test.tsx`, `src/ui/AdvancedDrill.limpers.test.tsx`, `e2e/advanced-card.spec.ts`,
    `e2e/prior-action.spec.ts`, `e2e/raise-action.spec.ts`, `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`. In
    `advanced-card.test.ts` only the last test (lines 122-129: title and lines 123-125) changes (Q-2).
  - A new e2e journey (A-6); bet sizes, pot, chip graphics; CI, Playwright config, npm scripts, new dependencies,
    slow tests.
- Scope budget: files=9, lines=420   (advanced-card.ts ~30; advanced-card.blind-defence.test.ts ~110; advanced-card-blind-defence-rules.test.ts ~120; AdvancedDrill.blind-defence.test.tsx ~95; advanced-card.test.ts ~4; advanced-card-raise-rules.test.ts ~12; advanced-card-reraise-rules.test.ts ~12; advanced-card-limpers-rules.test.ts ~12; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Signature stays `priorActionFor(spot: SpotId, random?: Random): SeatAction[]`. A blind-defence(-early) spot without `random` throws `RangeError('A random source is needed for <seat> <situation>')`, the same message as every other generated story | yes | One entry point for TASK-5.7 (TASK-5.2/5.3/5.4 A-1; `src/core/deal/advanced-card.ts:106-115`) | A second entry point; a no-random default story |
| A-2 | The generator is a private helper in `src/core/deal/advanced-card.ts`; the early raisers come from `EARLY_RAISERS` imported from `src/core/prior-action/prior-action.ts:12` (blind-defence raisers = the seats before the learner not in it). No new exports | yes | Smallest surface; one source of truth for the early/late split shared with the classifier; same as earlier A-2s | New module; a second raiser list |
| A-3 | No layout-sweep change. The routed screen is unchanged (D-1), so the existing "Advanced drill card" sweep state still covers every reachable state; no new control (DoD#8). A blind-defence card has at most 8 single markers, the same as an unopened BB-adjacent card | yes | DoD#5 covers new or changed reachable screen states; none changes (same as TASK-5.2/5.3/5.4 A-3) | Append a fixture-page blind-defence state to the locked sweep |
| A-4 | AC#1–#3 "10,000 prior actions" are 10,000 per spot (AC#1: SB and BB each; AC#2: SB; AC#3: BB). AC#4 is 10,000 dealt cards per situation via `dealAdvancedCard(random, <the 2 spots of that situation>)`. All run in the normal suite; every 10,000-draw `it` ends `}, 30_000);` (bare literal) | yes | Strictest reading; user rule on seconds-long correctness fuzzing; TASK-1.15 timing | 10,000 spread over both spots |
| A-5 | Fixed seeds: AC#1 `createRandom(71)`, AC#2 `createRandom(72)`, AC#3 `createRandom(73)`, AC#4 `createRandom(74)`, AC#5 `createRandom(75)`, unit tests 7, 11, 77, 78, and seeds 0–99 for the one-draw check. If seed 75 deals no SB or no BB card in either batch of 50 (≈ 2⁻⁴⁹ chance), the builder picks the next seed that does, before the first green build, and notes it | yes | Any fixed seed meets the ACs; 71–78 are unused (`grep createRandom(` shows 1–66 and 12345 only) | Other seeds |
| A-6 | No e2e journey. AC#5 is a DOM check (markers and text) done in happy-dom like TASK-5.2/5.3/5.4 SPEC-04/05; real-browser rendering of generated cards through `AdvancedCardView` is covered by `e2e/raise-action.spec.ts`, and the BB blind-defence fixture is already rendered by `e2e/prior-action.spec.ts` | yes | Lean CI rule: at most one e2e per story, detail in component tests; no AC needs a layout engine | A fixture-page e2e |
| A-7 | The unlocked `unbuilt` lists (raise-rules, reraise-rules, limpers-rules) are re-pinned to blind-defence(-early) at a non-blind seat, which hits `Not a drillable spot: <seat> <situation>` with a random source; same number of spots per list (3, 3, 4); the `it` titles drop "situations not built yet" for "non-blind seats in blind spots". Exact lists in D-6 | yes | Keeps every check pointing at a real, still-reachable error path that involves the blind situations; a non-blind seat can never face blind-defence (`src/core/chart/chart.ts:64-65`) | Re-pin to the missing-random error; delete the lists (drops checks) |

## 3. Current system
- Stack: React 19 + TypeScript (strict, `noFallthroughCasesInSwitch`, `tsconfig.json:9-12`) + Vite; Vitest (+ happy-dom
  per file) with v8 coverage, lines ≥ 70 overall and ≥ 90 for `src/core/**`; Playwright. Scripts (`package.json:9-21`):
  `npm test` (`vitest run --coverage`), `npm run lint` (ESLint `--max-warnings 0` + `prettier --check`),
  `npm run typecheck`, `npm run format`, `npm run e2e`.
- `priorActionFor` (`src/core/deal/advanced-card.ts:100-123`): drillable check → `Not a drillable spot: …` (line 102);
  unopened → folds, no draws (line 105); limpers / raise / raise-and-calls / re-raise / re-raise-not-mine → needs
  `random` (`A random source is needed for …`, line 114), then the story helpers (lines 34-93, 116-120); anything else
  — now only blind-defence and blind-defence-early — → `No prior action yet for …` (line 122).
- `Situation` has exactly 8 members (`src/core/chart/chart.ts:4-12`, `SITUATIONS` at 40-49); blind-defence(-early) chart spots are SB and BB
  only (`chart.ts:64-65`), none excluded (`src/core/deal/advanced-deal.ts:11-17`) → 4 drillable spots.
- `Random.pick(items)` = `items[int(items.length)]`, one `int` call (`src/core/random/random.ts:87-90`); `int(n)`
  always consumes at least one draw.
- `dealAdvancedCard(random, spots = UNOPENED_SPOTS)` draws spot, hand, suits, then `priorActionFor(spot, random)`
  (`advanced-card.ts:126-134`).
- Classifier (`src/core/prior-action/prior-action.ts:18-32`): exactly one raise and learner SB/BB → `blind-defence-early`
  if the raiser is in `EARLY_RAISERS = ['UTG','UTG+1','MP','LJ']` (line 12), else `blind-defence`. Folds are ignored.
- `actionLine` (`src/core/prior-action/action-line.ts:13-23`) skips folds → "<raiser> raises. You're on the <seat>."
  (`raise: 'raises'`, line 8). `TableDiagram` draws one `[data-action]` marker per prior entry on its seat, folds
  included, labels Fold, Raise, … (`src/ui/TableDiagram.tsx:19-26`).
- Established story shapes (locked fixtures): `BB blind-defence` = UTG..CO fold, BTN raise, SB fold
  (`src/ui/advanced-fixtures.ts:86-90`); `SB blind-defence-early` = UTG raise, UTG+1..BTN fold (`advanced-fixtures.ts:91-94`).
  One entry per seat before the learner, in SEATS order.
- Tests pinning the unbuilt branch (each must change, D-6):
  - `src/core/deal/advanced-card.test.ts:122-129` (locked by TASK-5.8; title "priorActionFor rejects a non-drillable spot
    and situations not built yet", referenced by TASK-5.8 SPEC at `doit/TASK-5.8/spec.md:362`): lines 123-125 expect
    `priorActionFor({BB, blind-defence})` (no random) to throw `No prior action yet for BB blind-defence`; after this
    story it throws `A random source is needed for BB blind-defence`.
  - `src/core/deal/advanced-card-raise-rules.test.ts:33-43` (unbuilt: BB/SB blind-defence-early, BB blind-defence; title
    line 14), `advanced-card-reraise-rules.test.ts:35-44` (SB/BB blind-defence, SB blind-defence-early; title line 17),
    `advanced-card-limpers-rules.test.ts:28-38` (all four; title line 16) — unit, not locked.
- Locked tests that constrain the design: `advanced-card.test.ts:19-110` (default deal stays unopened) and
  `AdvancedDrill.test.tsx` / `AdvancedDrill.actions.test.tsx` (route deals unopened) → D-1. The locked TASK-5.2/5.3/5.4
  tests guard the other stories through the `switch` refactor (same draws).
- Existing code to reuse:
  - `src/core/deal/advanced-card.ts` → the drillable check, the missing-random error, `dealAdvancedCard`, the story helpers.
  - `src/core/prior-action/prior-action.ts` → `EARLY_RAISERS` (generator) and `classifyPriorAction` (tests).
  - `src/core/prior-action/seat-action.ts` → `toClassifierActions` in tests.
  - `src/core/random/random.ts` → `Random.pick` for the raiser.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedCardView` for the AC#5 DOM test; mount / `seatLi` / `LABELS` helpers copied
    from `src/ui/AdvancedDrill.limpers.test.tsx:12-48`.
  - `src/core/deal/advanced-card-reraise-rules.test.ts` → the `near` (±15% relative) tally helper pattern.
  - `src/core/prior-action/action-line.ts` → not re-implemented; the AC#5 test builds the expected line independently.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The routed Advanced drill keeps dealing unopened cards only; blind-defence cards are dealt by `dealAdvancedCard(random, spots)` with an explicit list and shown through `AdvancedCardView` in tests. TASK-5.7 switches the route | Route deals blind-defence now | Locked tests pin the route and default list (`src/ui/AdvancedDrill.actions.test.tsx`, `src/core/deal/advanced-card.test.ts:19-55`); task description: "the level-aware dealer TASK-5.7 decides when they are dealt"; same as TASK-5.2/5.3/5.4 D-1 | yes | codebase (locked tests, task description) |
| D-2 | Story shape (B-1): exactly one entry per seat before the learner, SEATS order; one `raise`, every other entry `fold`; no `limp`, `complete`, `call`, `re-raise`; no entry for the learner or later seats | Omit folded seats | Matches the locked fixtures (`src/ui/advanced-fixtures.ts:86-94`), the unopened / limpers shape, and REQ-016.4 fold markers on every seat before the learner (AC#5) | no | codebase |
| D-3 | Allowed raisers: blind-defence-early → `EARLY_RAISERS` (UTG, UTG+1, MP, LJ) for SB and BB; blind-defence → the seats before the learner not in `EARLY_RAISERS` (SB: HJ, CO, BTN; BB: HJ, CO, BTN, SB) | Hard-coded lists per spot | Same split the classifier uses (`prior-action.ts:12,28`), so AC#4 holds by construction; AC#1–#3 lists | no | codebase |
| D-4 | Distribution: the raiser is `random.pick(raisers)` — uniform over the allowed raisers, one draw per story (early ¼ each; SB blind-defence ⅓ each; BB blind-defence ¼ each, SB included) | (b) weight by how often each seat opens in the chart (later seats more often); (c) weight late seats (CO/BTN) toward real-game steal frequency | Same uniform-at-each-step rule as the approved TASK-5.3/5.4 Q-1 (a); simple, testable tallies (SPEC-09) | yes | Q-1 (a) |
| D-5 | Remove the unreachable `No prior action yet` branch: after the unopened return and the missing-random check, `priorActionFor` dispatches with an exhaustive `switch (situation)` whose every case returns; no trailing throw. A future `Situation` member then fails `npm run typecheck` (function lacks ending return) instead of throwing at run time | Keep the throw as dead code (uncoverable line, misleading message); keep it behind an `assertNever` default (adds an uncovered line) | With all 8 situations built the throw can never run; coverage of `src/core/**` must stay ≥ 90%, and the compiler gives a stronger guard than a run-time throw; draws for existing stories unchanged | no | codebase (`chart.ts:4-12`, `tsconfig.json:9-12`) |
| D-6 | Re-pin every "not built yet" check, same check count: (i) locked `advanced-card.test.ts:123-125` → `priorActionFor({ seat: 'BB', situation: 'blind-defence' })` (no random) throws `new RangeError('A random source is needed for BB blind-defence')`, and the test title becomes `priorActionFor rejects a non-drillable spot, a missing random source and an empty spot list` (Q-2; unlocked under TASK-5.8 with reason "TASK-5.5 Q-2"); (ii) unlocked lists (A-7), each with a random source → `Not a drillable spot: <seat> <situation>`: raise-rules `{BTN, blind-defence-early}`, `{UTG, blind-defence-early}`, `{CO, blind-defence}`; reraise-rules `{UTG, blind-defence}`, `{HJ, blind-defence}`, `{LJ, blind-defence-early}`; limpers-rules `{UTG, blind-defence}`, `{BTN, blind-defence}`, `{UTG+1, blind-defence-early}`, `{CO, blind-defence-early}`. Titles swap "situations not built yet" for "non-blind seats in blind spots". The new unit test also checks every one of the 47 drillable spots yields a prior action that classifies back (SPEC-10), the positive replacement for "not built yet" | Delete the checks (loosens a locked test, drops checks); re-pin (i) to an excluded spot such as `UTG raise` (duplicates the existing `BB unopened` not-drillable check in the same test) | (i) is the same call with its new, correct outcome and keeps a distinct error path in the test; (ii) points at a real error path that still involves the blind situations | yes (locked test of another story) | Q-2 (recommended; `src/core/deal/advanced-card.test.ts` unlocked under TASK-5.8) |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-card.ts` — `blindDefenceStory` helper; exhaustive `switch` in `priorActionFor`, no `No prior action yet` throw; doc comment
- `src/core/deal/advanced-card.blind-defence.test.ts` — acceptance: AC#1–#4 property tests (new)
- `src/core/deal/advanced-card-blind-defence-rules.test.ts` — unit: errors, draw order, reproducibility, one-draw raiser, Q-1 tallies, every drillable spot built (new)
- `src/ui/AdvancedDrill.blind-defence.test.tsx` — acceptance (happy-dom): AC#5 50 + 50 rendered cards (new)
- `src/core/deal/advanced-card.test.ts` — last test only: title and lines 123-125 (locked, TASK-5.8; Q-2)
- `src/core/deal/advanced-card-raise-rules.test.ts` — unbuilt list → non-blind seats in blind spots (D-6)
- `src/core/deal/advanced-card-reraise-rules.test.ts` — unbuilt list → non-blind seats in blind spots (D-6)
- `src/core/deal/advanced-card-limpers-rules.test.ts` — unbuilt list → non-blind seats in blind spots (D-6)
- `README.md` — Advanced drill paragraph

### Components, interfaces and data
- `priorActionFor(spot: SpotId, random?: Random): SeatAction[]` (A-1). Order:
  1. spot not in `DRILLABLE_SPOTS` → `RangeError('Not a drillable spot: <seat> <situation>')` (unchanged; e.g. CO blind-defence).
  2. `before = SEATS.slice(0, SEATS.indexOf(seat))`; `unopened` → folds, no draws (unchanged).
  3. `random === undefined` → `RangeError('A random source is needed for <seat> <situation>')` (now every non-unopened situation).
  4. `switch (situation)`: `limpers` → `limpRound(random, before)`; `raise` → `raiseStory`; `raise-and-calls` →
     `raiseAndCallsStory`; `re-raise-not-mine` → `reRaiseNotMineStory`; `re-raise` → BB ? `bbReRaiseStory` :
     `reRaiseStory(random, before.length)`; `blind-defence-early` → `blindDefenceStory(random, before, EARLY_RAISERS)`;
     `blind-defence` → `blindDefenceStory(random, before, before.filter((s) => !EARLY_RAISERS.includes(s)))`. Every
     case returns; no default, no trailing throw (D-5). Existing stories' calls and draws are unchanged.
- `blindDefenceStory(random: Random, before: readonly Seat[], raisers: readonly Seat[]): SeatAction[]` (private):
  `r = random.pick(raisers)`; returns `before.map((seat) => ({ seat, kind: seat === r ? 'raise' : 'fold' }))`.
  Precondition: `raisers` non-empty and ⊆ `before` (true for all 4 spots).
- Output invariants: SB learner → 7 entries (UTG..BTN), BB → 8 (UTG..SB), SEATS order; exactly one `raise`, the rest
  `fold`; raiser per D-3. A new array each call; nothing mutated.
- `dealAdvancedCard` unchanged.

### Rules and algorithms
- B-1: one `int` draw (`pick`) per story; distribution per D-4 (Q-1).
- Worked examples:
  - SB blind-defence-early, pick → UTG: `UTG raise, UTG+1..BTN fold`; line "UTG raises. You're on the SB." (matches
    `ACTION_FIXTURES['SB blind-defence-early']`); classifier → blind-defence-early.
  - BB blind-defence, pick → BTN: `UTG..CO fold, BTN raise, SB fold`; line "BTN raises. You're on the BB." (matches
    the `BB blind-defence` fixture); classifier → blind-defence.
  - BB blind-defence, pick → SB: `UTG..BTN fold, SB raise`; line "SB raises. You're on the BB.".
  - SB blind-defence, raisers [HJ, CO, BTN]; pick → HJ: `UTG..LJ fold, HJ raise, CO fold, BTN fold`.

### Error handling and configuration
- `RangeError` messages as listed; developer errors only, never shown (route deals unopened only, D-1). The message
  `No prior action yet for …` no longer exists anywhere in `src/` (D-5). No configuration.

## 6. Behaviour specification

### SPEC-01: Blind-defence-early: one raise from UTG to LJ into my blind, everyone else folds
- Verifies: AC#1, DoD#1
- Behaviour: Given the SB and BB blind-defence-early spots (the 2-spot list asserted) and `createRandom(71)`, When
  `priorActionFor(spot, random)` is called 10,000 times per spot, Then every result lists each seat before the
  learner exactly once in SEATS order (7 for SB, 8 for BB) and no entry for the learner; exactly one entry is `raise`
  and its seat is UTG, UTG+1, MP or LJ; every other entry is `fold` (no `limp`, `complete`, `call`, `re-raise`); and
  for each spot each of UTG, UTG+1, MP and LJ is the raiser at least once.
- Verification: acceptance `src/core/deal/advanced-card.blind-defence.test.ts::10,000 blind-defence-early prior actions per blind have one raise from UTG to LJ, every raiser appearing, and folds elsewhere`

### SPEC-02: SB blind-defence: one raise from HJ, CO or BTN, everyone else folds
- Verifies: AC#2, DoD#1
- Behaviour: Given the SB blind-defence spot and `createRandom(72)`, When `priorActionFor({seat:'SB', situation:'blind-defence'}, random)`
  is called 10,000 times, Then every result has 7 entries UTG..BTN in SEATS order, exactly one `raise` whose seat is
  HJ, CO or BTN, and every other entry `fold`.
- Verification: acceptance `src/core/deal/advanced-card.blind-defence.test.ts::10,000 SB blind-defence prior actions have one raise from HJ, CO or BTN and folds elsewhere`

### SPEC-03: BB blind-defence: one raise from HJ, CO, BTN or SB, everyone else folds
- Verifies: AC#3, DoD#1
- Behaviour: Given the BB blind-defence spot and `createRandom(73)`, When `priorActionFor({seat:'BB', situation:'blind-defence'}, random)`
  is called 10,000 times, Then every result has 8 entries UTG..SB in SEATS order, exactly one `raise` whose seat is HJ,
  CO, BTN or SB, every other entry `fold`, and each of HJ, CO, BTN and SB is the raiser at least once.
- Verification: acceptance `src/core/deal/advanced-card.blind-defence.test.ts::10,000 BB blind-defence prior actions have one raise from HJ, CO, BTN or SB, every raiser appearing, and folds elsewhere`

### SPEC-04: Every dealt blind-defence(-early) card classifies back to its situation
- Verifies: AC#4, DoD#1
- Behaviour: Given `createRandom(74)`, When `dealAdvancedCard(random, spots)` deals 10,000 cards with the 2
  blind-defence-early spots and then 10,000 with the 2 blind-defence spots, Then for every card
  `classifyPriorAction(toClassifierActions(card.prior), card.spot.seat)` equals `card.spot.situation` (and equals the
  batch's situation), and both SB and BB occur in each batch.
- Verification: acceptance `src/core/deal/advanced-card.blind-defence.test.ts::the classifier returns the card's situation for 10,000 dealt blind-defence-early and 10,000 blind-defence cards`

### SPEC-05: Blind-defence cards show one raise marker, folds on every other earlier seat, and the one-line text
- Verifies: AC#5, DoD#1
- Behaviour: Given `createRandom(75)` (A-5), When 50 cards are dealt with `dealAdvancedCard(random, <blind-defence-early spots>)`
  and then 50 with `<blind-defence spots>`, and each is mounted as `<AdvancedCardView card>` (happy-dom), Then for each
  card: exactly one seat `li` in `ul[aria-label="Table"]` holds a `[data-action="raise"]` marker (label "Raise") and
  it is the raiser's seat; every other seat before the learner holds exactly one marker, `['fold', 'Fold']`; the
  learner's seat (and the BB when the learner is SB) holds no `[data-action]` marker; and the
  `[data-part="action-line"]` text is exactly `<raiser> raises. You're on the <SB or BB>.` (built in the test from the
  prior, not via `actionLine`). Each batch's cards all have the batch's situation, and each batch has at least one SB
  and one BB card.
- Verification: acceptance `src/ui/AdvancedDrill.blind-defence.test.tsx::50 blind-defence-early and 50 blind-defence cards show one raise marker, folds on every other earlier seat and "<raiser> raises. You're on the <blind>."`

### SPEC-06: Missing random source and non-blind seats in blind spots are rejected
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given no random source, When `priorActionFor` is called for each of `{SB, blind-defence-early}`,
  `{BB, blind-defence-early}`, `{SB, blind-defence}`, `{BB, blind-defence}`, Then each throws
  `RangeError('A random source is needed for <seat> <situation>')`. Given a random source, `{UTG, blind-defence-early}`,
  `{BTN, blind-defence-early}`, `{UTG, blind-defence}` and `{CO, blind-defence}` throw
  `RangeError('Not a drillable spot: <seat> <situation>')`. The re-pinned checks (D-6) in `advanced-card.test.ts`,
  `advanced-card-raise-rules.test.ts`, `advanced-card-reraise-rules.test.ts` and `advanced-card-limpers-rules.test.ts`
  pass with the same number of assertions as before.
- Verification: unit `src/core/deal/advanced-card-blind-defence-rules.test.ts::priorActionFor rejects a missing random source for blind-defence stories and non-blind seats in blind spots`

### SPEC-07: Same seed, same stories; the prior action is drawn after the suits
- Verifies: AC#4, DoD#1
- Behaviour: Given two `createRandom(7)` streams `a`, `b` and the 4 blind-defence(-early) spots (length asserted), When
  `dealAdvancedCard(a, spots)` runs 200 times and `b` replays `pick(spots)`, `pick(HAND_CLASSES)`,
  `dealBasicCard(b, hand)`, `priorActionFor(spot, b)` in that order, Then every card equals the replay; and 50 cards
  from seed 11 equal 50 cards from another seed-11 stream.
- Verification: unit `src/core/deal/advanced-card-blind-defence-rules.test.ts::blind-defence cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed`

### SPEC-08: The raiser is one uniform pick from the allowed raisers
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given seeds 0–99 and each of the 4 spots with its allowed raisers in SEATS order (SB/BB early: UTG,
  UTG+1, MP, LJ; SB: HJ, CO, BTN; BB: HJ, CO, BTN, SB), When `priorActionFor(spot, a)` runs on a fresh `createRandom(s)`
  stream `a` and `b = createRandom(s)` does `b.pick(raisers)`, Then the story's raiser equals `b`'s pick and
  `a.nextUint32()` equals `b.nextUint32()` afterwards (exactly one draw).
- Verification: unit `src/core/deal/advanced-card-blind-defence-rules.test.ts::the raiser is one uniform pick from the allowed raisers`

### SPEC-09: Raiser tallies match the approved distribution (Q-1)
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given `createRandom(78)` and 10,000 draws per spot, When the raisers are tallied, Then each allowed
  raiser's share is within ±15% relative of uniform: ¼ each for SB and BB blind-defence-early and BB blind-defence, ⅓
  each for SB blind-defence. Ends with `}, 30_000);`.
- Verification: unit `src/core/deal/advanced-card-blind-defence-rules.test.ts::blind-defence raiser tallies are uniform over the allowed raisers`

### SPEC-10: Every drillable spot now has a prior action that classifies back
- Verifies: AC#4
- Behaviour: Given `createRandom(77)` and all 47 `DRILLABLE_SPOTS` (length asserted), When `priorActionFor(spot, random)`
  is called 100 times per spot, Then none throws and every result classifies (`classifyPriorAction(toClassifierActions(prior), spot.seat)`)
  to `spot.situation`.
- Verification: unit `src/core/deal/advanced-card-blind-defence-rules.test.ts::every drillable spot has a prior action that classifies back to its situation`

### SPEC-11: Quality gates, coverage, no network, docs
- Verifies: DoD#2, DoD#3, DoD#6, DoD#7
- Behaviour: Given the change, When `npm run lint`, `npm run typecheck` and `npm test` run, Then lint and Prettier
  report zero warnings, tsc reports no errors, and coverage stays ≥ 90% lines for `src/core/**` and ≥ 70% overall.
  `grep -rn "No prior action yet" src` finds nothing (D-5). No `fetch`, URL or remote import is added (only
  `src/core/deal/advanced-card.ts` changes in production code). The README Advanced drill paragraph states that
  blind-defence-early and blind-defence cards get a generated story of one raise into my blind with every other seat
  folding (early: UTG to LJ; late: HJ, CO, BTN, or the SB when I am the BB), e.g. "BTN raises. You're on the BB.",
  dealt once level unlocking (TASK-5.7) arrives.
- Verification: command `npm run lint && npm run typecheck && npm test && ! grep -rn "No prior action yet" src`

### SPEC-12: Accessibility, layout sweep and controls unchanged
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given no reachable screen, screen state or control changes (D-1, A-3), When `npm run e2e` runs, Then the
  existing "Advanced drill card" layout-sweep state passes unchanged (axe zero violations, same-origin only, no
  horizontal scroll 320–1440 px, card fits 375 × 667, 44 × 44 px targets), and `git diff --stat main` shows
  `e2e/layout-sweep.spec.ts` untouched.
- Verification: command `npm run e2e`

## 7. Edge cases
- SB learner: the BB never appears in the prior (it acts after) → SPEC-01, SPEC-02, SPEC-05.
- BB learner facing an SB raise (the only blind-vs-blind case) → SPEC-03, SPEC-08.
- SB blind-defence has 3 raisers, the others 4 → SPEC-02, SPEC-09.
- Missing random source; non-blind seat in a blind spot → SPEC-06.
- The removed unbuilt branch: every drillable spot works → SPEC-10; no message left → SPEC-11.
- Other stories unchanged by the `switch` refactor → locked TASK-5.2/5.3/5.4 tests.
- Reproducibility / stream order → SPEC-07, SPEC-08.
- Concurrency, persistence, permissions, network failure: N/A (pure synchronous function, nothing stored or fetched).

## 8. Security considerations
- No untrusted input: spots come from bundled chart constants; no user text, storage or network.
- Randomness: the seeded xoshiro128** source (REQ-048.3); fairness means each allowed raiser occurs with the approved
  distribution (Q-1), not unpredictability. No CSPRNG needed (training app, no stakes).
- No new dependencies, secrets, logging or origins.

## 9. Non-functional
- Speed: ≈ 60,000 generated stories in the acceptance tests (one draw each plus 20,000 deals) and ≈ 45,000 in unit
  tests; each 10,000-draw `it` stays well under its `30_000` ms timeout under coverage (TASK-1.15 measured 5.6 s for
  TASK-5.2's largest). Normal suite (user rule); nothing goes in the slow group.
- Purity: `advanced-card.ts` keeps no DOM or storage imports (REQ-048.1).

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx vitest run src/core/deal/advanced-card.blind-defence.test.ts src/ui/AdvancedDrill.blind-defence.test.tsx` (the routed drill at `npm run dev` → `#/advanced` still deals unopened cards, D-1)
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-card.blind-defence.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04 (acceptance)
  - `src/core/deal/advanced-card-blind-defence-rules.test.ts` → SPEC-06, SPEC-07, SPEC-08, SPEC-09, SPEC-10 (unit)
  - `src/ui/AdvancedDrill.blind-defence.test.tsx` → SPEC-05 (acceptance, happy-dom)
- End-to-end scenario for the Judge: run the Run command and read the per-card failure names on a deliberate break
  (e.g. temporarily let MP raise in blind-defence or let a seat limp); run `npm test` to confirm the TASK-5.2/5.3/5.4
  tests still pass after the `switch` refactor and the re-pinned checks pass; then `npm run dev`, open Advanced drill
  and confirm it still deals an unopened card ("Folded to you. You're on the <seat>." or "You're first to act. …").

## 11. Open questions
None. Q-1 answered (a) → D-4; Q-2 answered as recommended → D-6 (`src/core/deal/advanced-card.test.ts` unlocked under TASK-5.8 for the one re-pin).

## 12. Clarifications log
See `doit/TASK-5.5/qa.md`.
