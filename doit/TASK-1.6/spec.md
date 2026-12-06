# Spec: TASK-1.6 — Deal Advanced spots only from the 47 drillable spots

Status: READY (approved 2026-12-06; Q-1 auto-accepted in autopilot, recommended option)
Task: TASK-1.6 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-002 (REQ-002.1–002.3); AC#4 pins TASK-1.5 D-1 (REQ-048.3) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure module `src/core/deal/advanced-deal.ts`. It holds `DRILLABLE_SPOTS`, the 47 spots a
chart-following player can reach at a 9-handed table: the 52 chart spots in chart order minus UTG raise,
UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine. It also holds
`drawAdvancedCard(random)`, a seeded draw of one Advanced card's spot and hand class. The table's nine seats are the
existing `SEATS` (`src/core/chart/chart.ts:38`), now covered by an acceptance test. A golden-vector test pins
`int(2**31 + 1)` to TLH Trainer's `nextIntUnbiased`, so removing the rejection loop in `src/core/random/random.ts`
fails a test. There is no UI. E05 (Advanced card, prior action) and E07 (deck composition) will use these exports.

## 2. Scope
- In scope:
  - `src/core/deal/advanced-deal.ts`: `AdvancedCard`, `DRILLABLE_SPOTS`, `drawAdvancedCard(random)`.
  - `src/core/deal/advanced-deal.test.ts`: acceptance tests for AC#1–AC#3 and one unit test that checks the draw order
    and the golden values.
  - `src/core/random/random-rules.test.ts`: one appended unit test for AC#4 (TLH golden values for `int(2 ** 31 + 1)`).
- Not doing (owner in brackets):
  - Deck composition: the choice between due and new cards, Leitner boxes [TASK-7.1, TASK-7.2]; favouring hands near
    the decision edge and the 20% obvious-fold cap (REQ-026) [TASK-7.11]; deck size [TASK-7.13].
  - Dealing only from unlocked levels (REQ-019, REQ-025.5 "allowed levels") [TASK-5.7]; the Focus seat-group/level
    filter [TASK-10.1]; re-raise cards only with hands the open-raise could hold [TASK-5.11].
  - Concrete hole cards and suits for an Advanced card. `dealBasicCard` already does this from a hand class
    (`src/core/deal/basic-deal.ts:18`), so the Advanced card screen can call it [TASK-5.8].
  - Prior action, the story before my seat, legal answers [TASK-5.2–5.5, TASK-5.9, TASK-1.7]. Seat groups and seat
    display names [TASK-1.10].
  - Any UI, route, screen, CSS, e2e, CI, npm script, lint/vite/playwright config, README or tooling change. No new
    dependency. No change to `src/core/chart/**`, `src/core/random/random.ts`, `src/core/cards/**`,
    `src/core/deal/basic-deal.ts` or any locked test (`src/core/random/random.test.ts`,
    `src/core/deal/basic-deal.test.ts`, …). No slow test.
  - A `spots`/`hands` parameter on `drawAdvancedCard`. TASK-5.7 and TASK-7.11 add filters when they need them (A-4).
- Scope budget: files=3, lines=160   (advanced-deal.ts ~35; advanced-deal.test.ts ~100; random-rules.test.ts +~20)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | "The table" is the existing `SEATS` constant (`src/core/chart/chart.ts:37-38`, commented "Preflop acting order (REQ-002.1)"). AC#1 is verified by a new acceptance test on `SEATS`, and that test also checks that every drillable spot's seat is one of them. No new `TABLE_SEATS` alias or `table` module is added | yes | `SEATS` is already exactly the nine seats in order and is the `Seat` type's list. A second constant could drift from it. TASK-1.10 owns seat groups and names and may add a table module | New `src/core/table/table.ts` re-exporting `SEATS` |
| A-2 | The module is `src/core/deal/advanced-deal.ts`, next to `basic-deal.ts`, and exports `DRILLABLE_SPOTS` (task Notes: "consume drillableSpots from here") in `CHART_SPOTS` order, which is TLH `APPLICABLE_SPOTS['full-ring']` order (`limitholdem/src/advice/preflop-chart.ts:83-92` = `src/core/chart/chart.ts:57-66`). The entries are the same `SpotId` objects as in `CHART_SPOTS` (a filter) | yes | Mirrors the Basic deal module. Chart order keeps the TLH order the Notes ask for | `src/core/chart/drillable.ts`; sort by seat |
| A-3 | `drawAdvancedCard` returns `{ spot: SpotId, hand: HandClass }` and nothing else: no suits, no chart cell, no prior action | yes | The AC asks for "spot and hand class". Suits come from `dealBasicCard` (TASK-5.8) | Flat `{seat, situation, hand}`; include hole cards now |
| A-4 | `drawAdvancedCard(random)` takes no filter parameters. It always draws from all 47 spots and (per Q-1) all 169 hand classes | yes | "Keep this draw minimal". With no input it cannot be handed an excluded spot, so it has no error path. TASK-5.7 and TASK-7.11 add the filters they define | `drawAdvancedCard(random, spots = DRILLABLE_SPOTS, hands = HAND_CLASSES)` with validation |
| A-5 | AC#3 uses seed 1 and runs in the normal `npm test` suite, not the slow group | yes | 10,000 draws took 1.4–2.3 ms in a scratch port (seeds 1, 2, 42). Standing rule: only slow checks are opt-in | Seed 0; `*.slow.test.ts` |
| A-6 | AC#4 is a unit test appended to `src/core/random/random-rules.test.ts` (TASK-1.5's unit file, not locked: TASK-1.5 `locked_tests` holds only `random.test.ts` and `seeded-random-lint.test.ts`). Its expected values are literals computed from TLH's `Xoshiro128.nextIntUnbiased`. TLH code is not imported | yes | It pins an internal generator contract, not learner-visible behaviour. A cross-repo import would break CI | New acceptance file `random-tlh.test.ts` |
| A-7 | No README change (DoD#7): nothing a user or developer runs or sees changes | yes | README "Pure modules" (`README.md:72-76`) already covers `src/core/` in general. Module docs live in TSDoc | A line under "Pure modules" naming `DRILLABLE_SPOTS` |

## 3. Current system
- Chart ids (TASK-1.2): `Seat`, `Situation`, `SpotId { seat, situation }`, `SEATS` (9, acting order), `SITUATIONS`,
  `CHART_SPOTS` (52, chart order) in `src/core/chart/chart.ts:3-66`. `FULL_RING_CHART` (parsed bundled chart,
  version 1, `spots` in `CHART_SPOTS` order) in `src/core/chart/full-ring.ts:13`. `parseChart` accepts only
  `version === 1` (`src/core/chart/chart.ts:142`). `chart.test.ts:78-91` pins `CHART_SPOTS` and `SEATS`.
- Hand classes: `HAND_CLASSES` (169, grid order) in `src/core/chart/hand-class.ts:15`.
- Random (TASK-1.5): `createRandom(seed)` → `{ nextUint32, int, pick }`. `pick(items) = items[int(items.length)]`,
  one draw per pick (`src/core/random/random.ts:87-90`). `int` is Lemire multiply-shift with a rejection loop
  (`:71-85`). The existing test draws `int(2 ** 31 + 1)` only for range (`random-rules.test.ts:22-36`), so removing the
  loop passes today. That gap is the TASK-1.5 follow-up behind AC#4.
- Pattern to mirror: `src/core/deal/basic-deal.ts:35-41`. `dealRandomBasicCard(random, hands)` = `random.pick(hands)`
  then the dependent draws, all from one stream. It imports only the type `Random`.
- Lint: `src/core/**` is pure (`eslint.config.js` `pure-modules` block). `Math.random`/`getRandomValues` are barred
  outside `src/core/random/random.ts` (TASK-1.5 D-5), so the new module cannot use them.
- Tests: Vitest in `node`, `src/**/*.test.ts` in `npm test`, `*.slow.test.*` only under `SLOW_TESTS=1`; coverage
  90% lines `src/core/**`, 70% overall. Baseline 2026-12-06 (runner summary, `npx vitest run`):
  `Test Files 18 passed (18)`, `Tests 81 passed (81)`. Tooling (runner summary, `npm run test:tooling`): 19 tests. (`TOOLING_TESTS=1 npx vitest list` shows 27 because it also lists sandbox probe entries; do not use that number.)
- Tooling sandbox copies `src/core` (`tests/tooling/support/sandbox.ts:46`). The coverage probe sizes itself from the
  line count of `src/ui` + `src/core` (`tests/tooling/coverage.test.ts:33-46`), so a new core file needs no tooling
  edit. The builder runs `npm run test:tooling` once before pushing.
- Requirements: REQ-025.5 "Advanced new cards pick a drillable spot uniformly from the allowed levels (and Focus
  filter), then a hand class by REQ-026" (`dreams/limit-flash/requirements.md:464`). REQ-026 (edge-favouring, ≤ 20%
  obvious folds, `requirements.md:476-482`) is TASK-7.11's.
- TLH reference: `limitholdem/src/engine/seeded-random.ts:91-119` (`nextIntUnbiased`, `multiply32`) is identical
  to `random.ts:33-41,72-85`. The values below were computed by running TLH's `Xoshiro128` and this repo's
  `createRandom` side by side (Node 22.18 type stripping, scratch copies) on 2026-12-06.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts:22-25,38,57-66` → `SpotId`, `SEATS`, `CHART_SPOTS` (filter it; do not list 47 spots by hand).
  - `src/core/chart/hand-class.ts:15` → `HAND_CLASSES`.
  - `src/core/random/random.ts:8-15` → `Random` type; `pick` for both draws.
  - `src/core/chart/full-ring.ts:13` → `FULL_RING_CHART` in the AC#2 test (chart version 1).
  - `src/core/deal/basic-deal.test.ts:58-66` → same-seed / twin-stream test pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Spot: `random.pick(DRILLABLE_SPOTS)`, uniform over the 47, drawn first | Weight by seat or situation; uniform over (spot, hand) pairs | REQ-025.5 (`requirements.md:464`) says to pick a drillable spot uniformly, then the hand class. Levels/Focus filters come later (TASK-5.7, TASK-10.1) | no (fixed by REQ-025.5) | n/a |
| D-2 | Hand class: `random.pick(HAND_CLASSES)`, uniform over the 169, drawn second from the same stream. TASK-7.11 replaces it with REQ-026 edge-favouring (hands near the decision edge, at most 20% obvious folds). | (b) uniform over the 1,326 combos (pairs 6, suited 4, offsuit 12 weights); (c) implement REQ-026 now | Recommended (a): one call, same as the Basic deal (TASK-4.1 D-1). REQ-026 needs the edge-hand definition and the 20% cap, which TASK-7.11 owns. No learner sees this draw until E05 | yes (randomness/fairness) | Q-1, auto-accepted in autopilot (recommended option; not a user decision) |
| D-3 | AC#4 pins seed 1: `int(2 ** 31 + 1)` × 5 = `1221072079, 1052310914, 2111768064, 722541297, 1844471809` (TLH `nextIntUnbiased`, same seed) | Seeds 0 / 42 / 4294967295 (also checked, below) | With n = 2^31 + 1 the rejection threshold is 2^31 − 1, so about half of all raw draws are rejected. For seed 1, a copy without the loop returns different values (checked in the scratch port) | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-deal.ts` — create: `AdvancedCard`, `DRILLABLE_SPOTS`, `drawAdvancedCard`.
- `src/core/deal/advanced-deal.test.ts` — create: SPEC-01 … SPEC-04.
- `src/core/random/random-rules.test.ts` — modify: append one test (SPEC-05). The existing 5 tests stay unchanged.

### Components, interfaces and data
`src/core/deal/advanced-deal.ts` (pure; imports only `../chart/chart` (`CHART_SPOTS`, type `SpotId`),
`../chart/hand-class` (`HAND_CLASSES`, type `HandClass`), type `Random` from `../random/random`):
```ts
/** One Advanced card before suits and prior action: a drillable spot and a hand class. */
export interface AdvancedCard {
  readonly spot: SpotId;
  readonly hand: HandClass;
}

/**
 * The 47 drillable spots (REQ-002.2) in chart order: CHART_SPOTS minus UTG raise, UTG raise-and-calls,
 * UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine, which a chart-following
 * 9-handed table never reaches.
 */
export const DRILLABLE_SPOTS: readonly SpotId[];

/** spot = random.pick(DRILLABLE_SPOTS), then hand = random.pick(HAND_CLASSES): exactly two int draws. */
export function drawAdvancedCard(random: Random): AdvancedCard;
```
Invariants: `DRILLABLE_SPOTS.length === 47`. No duplicates. Each entry is an element of `CHART_SPOTS` (same object) in
the same relative order. The excluded set is a module-private constant of the five `"<seat> <situation>"` keys and is
not exported.

### Rules and algorithms
- `DRILLABLE_SPOTS = CHART_SPOTS.filter((s) => !EXCLUDED.has(`${s.seat} ${s.situation}`))`, with
  `EXCLUDED = new Set(['UTG raise', 'UTG raise-and-calls', 'UTG re-raise-not-mine', 'UTG+1 raise-and-calls', 'UTG+1 re-raise-not-mine'])`.
  Counts per situation (`SITUATIONS` order): 52 = `8, 8, 7, 7, 9, 9, 2, 2` → 47 = `8, 8, 6, 5, 9, 7, 2, 2`.
  `UTG unopened` (index 0) and `UTG re-raise` stay.
- `drawAdvancedCard(random)`: `const spot = random.pick(DRILLABLE_SPOTS); const hand = random.pick(HAND_CLASSES); return { spot, hand };`
  The order is fixed (spot first). Two calls with the same seed give equal cards.
- Golden values (scratch port, 2026-12-06), seed 1, three successive `drawAdvancedCard` calls on one stream:
  `BTN raise-and-calls 54s`, `SB re-raise-not-mine T8o`, `MP raise-and-calls 42o`.
- 10,000 draws, seed 1 (scratch port): every one of the 47 spots appears (count 180..249) and every one of the 169
  hand classes appears (count 42..81). Run time about 2 ms.
- AC#4 (D-3). TLH `new Xoshiro128(seed).nextIntUnbiased(2 ** 31 + 1)` × 5 equals `createRandom(seed).int(2 ** 31 + 1)` × 5:
  - seed 1 → `1221072079, 1052310914, 2111768064, 722541297, 1844471809` (pinned)
  - (checked too, not pinned: seed 0 → `1904504364, 26789835, 29060292, 2051016104, 90517026`;
    seed 4294967295 → `1232180949, 1662662510, 1355351015, 1706883151, 811722991`.) With the `while` loop removed, or
    with plain `Math.floor(x * n / 2^32)`, all three seeds give different arrays.

### Error handling and configuration
- None. `drawAdvancedCard` has no input that can be invalid (A-4). A non-`Random` argument is a type error. No config.

## 6. Behaviour specification

### SPEC-01: The table has nine seats in acting order
- Verifies: AC#1
- Behaviour: Given `SEATS` from `src/core/chart/chart.ts`, When listed, Then it equals exactly `['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB']` (length 9, no duplicates), and every `DRILLABLE_SPOTS` entry's `seat` is one of them.
- Verification: acceptance `src/core/deal/advanced-deal.test.ts::the table has exactly nine seats in the order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB`

### SPEC-02: Exactly 47 drillable spots
- Verifies: AC#2
- Behaviour: Given chart version 1 (`FULL_RING_CHART`, 52 spots), When `DRILLABLE_SPOTS` is listed as `"<seat> <situation>"` keys, Then it has 47 unique keys and equals the `CHART_SPOTS` keys (in order) minus exactly `UTG raise`, `UTG raise-and-calls`, `UTG re-raise-not-mine`, `UTG+1 raise-and-calls`, `UTG+1 re-raise-not-mine` (the five are written as literals in the test). None of those five is present. `UTG unopened` and `UTG re-raise` are present. Every key is a spot of `FULL_RING_CHART.spots`. The per-situation counts in `SITUATIONS` order are `[8, 8, 6, 5, 9, 7, 2, 2]`.
- Verification: acceptance `src/core/deal/advanced-deal.test.ts::the 47 drillable spots are the 52 chart spots minus the five unreachable UTG and UTG+1 spots`

### SPEC-03: 10,000 seeded draws never use an excluded spot
- Verifies: AC#3
- Behaviour: Given `createRandom(1)`, When `drawAdvancedCard` runs 10,000 times on that stream, Then no card's spot is any of the five excluded keys, every spot key is in `DRILLABLE_SPOTS`, every hand is in `HAND_CLASSES`, all 47 drillable spots appear at least once, and all 169 hand classes appear at least once.
- Verification: acceptance `src/core/deal/advanced-deal.test.ts::10,000 Advanced cards drawn with a fixed seed never use an excluded spot`

### SPEC-04: The draw takes the spot then the hand class from one stream, reproducibly
- Verifies: AC#3
- Behaviour: Given two `createRandom(5)` streams `a` and `b`, When 50 rounds compare `drawAdvancedCard(a)` with `{ spot: DRILLABLE_SPOTS[b.int(47)], hand: HAND_CLASSES[b.int(169)] }`, Then they are equal every round. And Given `createRandom(1)`, When three cards are drawn, Then they are `BTN raise-and-calls 54s`, `SB re-raise-not-mine T8o`, `MP raise-and-calls 42o` (as `{ spot: { seat, situation }, hand }`).
- Verification: unit `src/core/deal/advanced-deal.test.ts::drawAdvancedCard picks the spot then the hand class from the same stream`

### SPEC-05: int on the rejection path matches TLH Trainer
- Verifies: AC#4
- Behaviour: Given `createRandom(1)`, When `int(2 ** 31 + 1)` is drawn five times, Then the values are exactly `[1221072079, 1052310914, 2111768064, 722541297, 1844471809]`, which TLH Trainer's `nextIntUnbiased` gives for seed 1 (a comment in the test cites `limitholdem/src/engine/seeded-random.ts` `nextIntUnbiased`). Deleting the `while (low < threshold)` loop in `src/core/random/random.ts` makes this test fail.
- Verification: unit `src/core/random/random-rules.test.ts::int(2 ** 31 + 1) on the rejection path matches TLH nextIntUnbiased for seed 1`

### SPEC-06: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:tooling` run, Then each exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 19 passed (19)` and `Tests 86 passed (86)` (81 existing + 4 in `advanced-deal.test.ts` + 1 in `random-rules.test.ts`). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/deal/advanced-deal.ts` at 100% lines. `npm run test:tooling` passes with its pre-change count (19 tests). Read every count from the runner summary. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-07: No screen, control, request, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs, Then the diff against base `a0c2077b32359790c14af60f3f2f97d32cb54b5d` lists no file under UI, e2e, CI, config, tooling tests or the unchanged core modules, and `src/core/deal` contains no network API. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks and DoD#7 needs no README change (A-7). **Orchestrator step**: record this in the task's implementation notes.
- Verification: command `test -z "$(git diff --name-only a0c2077b32359790c14af60f3f2f97d32cb54b5d -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts tests src/core/chart src/core/cards src/core/grade src/core/tier src/core/random/random.ts src/core/random/random.test.ts src/core/deal/basic-deal.ts src/core/deal/basic-deal.test.ts)" && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/deal`

## 7. Edge cases
- Boundary spots: the first chart spot `UTG unopened` and `UTG re-raise` (kept despite UTG), and `UTG+1 raise` (kept;
  only UTG+1 raise-and-calls and re-raise-not-mine go) — SPEC-02 (literal exclusions, per-situation counts).
- Every spot and every hand reachable (no off-by-one in `pick`) — SPEC-03.
- Draw order / stream sharing (a consumer drawing suits next from the same stream gets reproducible output) — SPEC-04.
- Rejection loop really exercised and pinned — SPEC-05.
- Invalid input, empty lists, concurrency, persistence, interruption, permissions, dependency failure: N/A — no
  parameters besides `Random`, constant non-empty lists, synchronous pure code with no I/O.

## 8. Security considerations
- Trust boundary: none. No external input. Seeds are validated by `createRandom` (TASK-1.5).
- Randomness: the seeded stream only (lint-enforced). It is not a CSPRNG, and nothing here needs one: no money,
  opponent or secret. Fairness = each drillable spot exactly equally likely (D-1). The hand class is uniform over the 169 classes (D-2, Q-1 auto-accepted) until TASK-7.11 adds REQ-026.
- No network (SPEC-07), storage, secrets, logging or new dependency.

## 9. Non-functional
- 10,000 draws ≈ 2 ms (scratch measurement). The new tests add well under 100 ms to `npm test`. No slow test.
- Coverage: `advanced-deal.ts` 100% lines (SPEC-06).
- Bundle: nothing in `src/ui` imports the module yet, so the app bundle is unchanged.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/deal src/core/random` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-deal.test.ts` → SPEC-01, SPEC-02, SPEC-03 (acceptance), SPEC-04 (unit). 4 tests; use
    plain `it(...)` with loops inside, not `it.each`, so the count holds.
  - `src/core/random/random-rules.test.ts` → SPEC-05 (1 appended unit test).
  - Expected totals (confirm from runner summaries): `npm test` 18 + 1 = 19 files, 81 + 5 = 86 tests;
    `npm run test:tooling` 19 tests (unchanged, runner summary). Run `npm run test:tooling` once before pushing: the sandbox copies
    `src/core` and the coverage probe scales with it.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily delete the `while (low < threshold) { … }` loop in `src/core/random/random.ts`. SPEC-05 fails
     (`random-rules.test.ts`). Revert.
  3. Temporarily remove `'UTG+1 raise-and-calls'` from the excluded set in `advanced-deal.ts`. SPEC-02 and SPEC-03
     fail. Revert. Temporarily also exclude `'UTG re-raise'`. SPEC-02 fails. Revert.
  4. Temporarily swap the two `pick` calls in `drawAdvancedCard` (hand first). SPEC-04 fails. Revert.

## 11. Open questions
- None. Q-1 (hand-class distribution until TASK-7.11) was auto-accepted in autopilot with the recommended option: uniform over the 169 hand classes via `random.pick(HAND_CLASSES)`, as in the Basic deal (TASK-4.1 D-1). The user did not answer it. It is recorded in D-2 and `qa.md`.

## 12. Clarifications log
See `doit/TASK-1.6/qa.md`.
