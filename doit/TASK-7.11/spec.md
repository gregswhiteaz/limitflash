# Spec: TASK-7.11 — Favour hands near the decision edge in new Advanced cards

Status: READY (approved 2026-12-08)
Task: TASK-7.11 · Parent/epic: TASK-7 · Requirements: REQ-026.1–.4, REQ-018.1, REQ-018.2 · Dream: limit-flash

## 1. Summary
New Advanced and Focus deck cards stop picking the hand class uniformly from all 169 classes. Each spot's hands
split into edge hands (action call/raise, or tier = the weakest tier the spot plays or one weaker) and obvious
folds; obvious folds are capped at floor(20%) of the deck's new cards, edge hands are uniform within the spot, and
re-raise spots draw only from `reRaiseHands(seat)` (closing the TASK-5.11 Q-3 deferral).

## 2. Scope
- In scope: a pure classifier `spotHands(spot, chart)`; the new-card draw in `buildAdvancedDeck` (so
  `buildFocusDeck` too); tests; README sentence; the three test re-pins in Q-6 if approved.
- Not doing: due cards, the soonest-due fill, retries, resume (`src/core/deck/retry.ts`, `resume.ts`); Basic decks;
  single-card dealers `dealAdvancedCard`/`dealLevelCard`/`dealFocusCard` and lesson practice (uniform pick kept);
  the spot pick rule (still uniform, REQ-025.5); any screen, sweep state or e2e; changing the chart or tiers.
- Scope budget: files=9, lines=380

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | New module `src/core/deal/edge-hands.ts` exports `spotHands(spot: SpotId, chart: Chart = FULL_RING_CHART): { edge: readonly HandClass[]; folds: readonly HandClass[] }`, both in `HAND_CLASSES` order, memoised per chart object (WeakMap) and spot. | yes | Same shape/default as `tierOf` (`tier.ts:58`) and `reRaiseHands` (`advanced-card.ts:147`); 47 spots × 169 `tierOf` calls per deck is too slow uncached. | Put it in `deck.ts`; precomputed table. |
| A-2 | "Weakest tier the spot plays" is computed over all 169 hands of the spot (max `tierNumber` among call/raise cells); a spot that plays nothing would have no tier edges (Math.max of none = −∞), no special branch. | yes | Task text "(weakest tier among hands with call/raise)"; every chart v1 spot plays ≥ 7 hands. | — |
| A-3 | `planDeck`'s `drawNew` gets the free slot count (`size - deck.length`); Basic ignores it. | yes | Smallest change at `deck.ts:74,84`. | A separate pre-planning pass. |
| A-4 | All heavy ACs stay in the normal suite ending `}, 30_000);` — prototype: 1,000 decks 8.6 s, 100,000 BTN picks 1.2 s, 10,000 re-raise cards 5.9 s, uncached; core suite with the change 4 s. | yes | Correctness tests that run in seconds. | `*.slow.test.ts` opt-in group (`vite.config.ts:20`). |
| A-5 | Acceptance tests classify with their own oracle from `chartCell` + `tierOf`, not `spotHands`. | yes | A builder bug in `spotHands` must not hide. | — |

## 3. Current system
- AC → code, smallest gap:
  - AC#1, AC#2 (classification): nothing exists. Tiers: `tierOf`, `tierNumber` (`src/core/tier/tier.ts:58,77`);
    actions: `chartCell` (`src/core/chart/chart.ts:197`). Gap: new `spotHands`.
  - AC#3, AC#4 (fold budget): `buildAdvancedDeck` picks `random.pick(open)` spot then `takeFrom(hands)` uniform
    over all unanswered classes (`src/core/deck/deck.ts:125-140`); new cards are drawn after the due share in
    `planDeck` (`deck.ts:82-87`). Gap: per-spot edge/fold pools and the budget in the `drawNew` closure.
  - AC#5 (uniform edges): `takeFrom` (`deck.ts:63`) is already uniform; keep it on the edge pool.
  - AC#6 (re-raise reachability): `reRaiseHands(seat, chart)` (`src/core/deal/advanced-card.ts:147-150`) — the
    deck ignores it today (TASK-5.11 Q-3, `doit/TASK-5.11/story-doc.md`). Gap: intersect both pools with it.
  - Focus: `buildFocusDeck` → `buildAdvancedDeck({ filter })` (`deck.ts:149-154`); filter narrows spots via
    `dealableSpots` (`src/core/deal/level-deal.ts:23`). Inherits the change, no extra code.
- Chart v1 facts (prototype): by the rule alone 21 of 47 drillable spots have 0 obvious folds (CO/BTN/SB unopened,
  all limpers, HJ/CO/BTN raise-and-calls, CO/BTN/SB re-raise, BB blind-defence(-early)); with the re-raise
  restriction 25 spots deal none; UTG unopened 41 edge / 128 folds;
  UTG+1–HJ unopened 73/96; every `raise` and `re-raise-not-mine` spot 41/128. In every re-raise spot, all reachable
  hands are edge hands, so re-raise spots never deal an obvious fold.
- Tests: Vitest (`npm test` = `vitest run --coverage`); slow group `SLOW_TESTS=1` `*.slow.test.*` (`vite.config.ts:20`).
- Prototype of D-1..D-4 against the suite: all 90 core/tests files pass unchanged (incl. locked `deck.test.ts`
  TASK-7.2, `focus-deck.acceptance.test.ts` TASK-7.12, `focus-deal.acceptance.test.ts` TASK-10.1,
  `advanced-card.reachable.test.ts` TASK-5.11). UI: 3 failures, see Q-6. e2e not run in the prototype.
- Existing code to reuse:
  - `src/core/deal/advanced-card.ts` `reRaiseHands` → re-raise reachable set (AC#6).
  - `src/core/tier/tier.ts` `tierOf`, `tierNumber` → tiers and their order.
  - `src/core/chart/chart.ts` `chartCell` → cell action.
  - `src/core/deck/deck.ts` `takeFrom`, `planDeck` → uniform removal and deck phases.
  - `src/core/random/random.ts` `Random.pick`, `Random.int` → every draw.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Fold budget per deck: N = new-card count, B = floor(N/5) (Q-1) | see Q-1 | REQ-026.3 | yes | pending Q-1 |
| D-2 | Edge-vs-fold draw: fold iff `random.int(r) < b` (Q-2) | see Q-2 | spread folds | yes | pending Q-2 |
| D-3 | Re-raise: classify over the spot, then keep only `reRaiseHands(seat)` in both pools (Q-3) | see Q-3 | REQ-018 | yes | pending Q-3 |
| D-4 | Edges run out: fewer new cards, never more folds (Q-4) | see Q-4 | REQ-026.3 "every deck" | yes | pending Q-4 |
| D-5 | Literal edge rule, even where it leaves no folds (Q-5) | see Q-5 | REQ-026.1 confirmed | yes | pending Q-5 |
| D-6 | Re-pin three other-story tests, no assertion dropped (Q-6) | see Q-6 | prototype failures | yes | pending Q-6 |

## 5. Design

### Files to create / modify
- `src/core/deal/edge-hands.ts` — new: `spotHands` (A-1, A-2, D-3).
- `src/core/deck/deck.ts` — `planDeck` passes free slots (A-3); `buildAdvancedDeck` edge/fold pools and draw (D-1, D-2, D-4).
- `src/core/deal/edge-hands.acceptance.test.ts` — new: SPEC-01, SPEC-02.
- `src/core/deck/deck-edge.acceptance.test.ts` — new: SPEC-03..06.
- `src/core/deck/deck-rules.test.ts` — append unit tests SPEC-07, SPEC-08.
- `README.md` — one or two sentences in the Advanced deck paragraph (line ~164) (SPEC-09).
- `src/ui/deck-progress.acceptance.test.tsx`, `src/ui/deck-drill.acceptance.test.tsx`, `src/ui/deck-discard.test.tsx` — re-pins only if Q-6 approved.

### Components, interfaces and data
- `spotHands(spot, chart = FULL_RING_CHART)`: `plays(h)` = `chartCell(chart, spot.seat, spot.situation, h).action !== 'fold'`;
  `w` = max `tierNumber(tierOf(h, chart))` over playing hands; candidates = `HAND_CLASSES`, or
  `reRaiseHands(spot.seat, chart)` when `spot.situation === 're-raise'`; edge = candidates with `plays(h)` or
  `tierNumber(tierOf(h)) <= w + 1`; folds = the rest. Throws only what `chartCell` throws.
- `buildAdvancedDeck`: pool per dealable spot = `{ spot, edge, folds }`, each minus already-scheduled keys.

### Rules and algorithms (recommended answers to Q-1..Q-4)
- On the first `drawNew(slots)` call: E, F = totals of unanswered edge / fold hands over the pools;
  N = largest n ≤ slots with `n − min(E, n) ≤ min(F, floor(n/5))`; b = floor(N/5). After N cards, return null
  (the soonest-due fill takes the rest, `deck.ts:88-95`).
- Each new card, r = N − drawn so far: (1) `open` = pools with an edge left, or a fold left while b > 0; none → null.
  (2) `pool = random.pick(open)`. (3) both kinds left and b > 0 → fold iff `random.int(r) < b`; else fold iff no edge
  left. (4) `hand = takeFrom(fold ? pool.folds : pool.edge, random)`; fold → b −= 1. Phase 2 (suits, story) unchanged.
- Examples: 20 free slots, fresh history → N=20, b=4; 8 → b=1; 4 → b=0; 20 slots but only 10 edges left (F=100)
  → N=12, b=2, 8 soonest-due fill; 0 edges left → N=0.

### Error handling and configuration
- None new. No settings.

## 6. Behaviour specification

### SPEC-01: CO unopened classification
- Verifies: AC#1, DoD#1
- Behaviour: Given chart v1 and the CO unopened spot, When `spotHands` classifies it, Then every call/raise hand
  (51) is in `edge`, every folded hand whose tier is the weakest tier CO unopened plays (speculative) or one weaker
  (trash) is in `edge`, every other hand is in `folds` — computed by an independent oracle — and so `folds` is empty
  and `edge` has all 169 classes.
- Verification: acceptance `src/core/deal/edge-hands.acceptance.test.ts::CO unopened: call or raise hands and folded hands of its weakest tier or one weaker are edge hands, the rest obvious folds`

### SPEC-02: UTG unopened classification
- Verifies: AC#2, DoD#1
- Behaviour: Given UTG unopened (asserted to raise only premium and strong hands), When classified, Then the folded
  Playable hands are edge hands and every folded Speculative or Trash hand is an obvious fold (chart v1: 41 edge, 128 folds).
- Verification: acceptance `src/core/deal/edge-hands.acceptance.test.ts::UTG unopened: folded Playable hands are edge hands, folded Speculative and Trash hands are obvious folds`

### SPEC-03: At most 20% obvious folds in 1,000 decks
- Verifies: AC#3, DoD#1
- Behaviour: Given seeds 7110..8109, all 6 levels unlocked, empty history, sizes cycling 10/20/30/50, When 1,000
  Advanced decks are built, Then in every deck the new cards that are oracle obvious folds number ≤ floor(new/5);
  the failure message names seed and size. Ends `}, 30_000);`.
- Verification: acceptance `src/core/deck/deck-edge.acceptance.test.ts::1,000 Advanced decks from an empty history hold at most 20 percent obvious folds among their new cards`

### SPEC-04: 4 new cards, no obvious fold
- Verifies: AC#4, DoD#1
- Behaviour: Given a deck of 10 with 6 eligible due UTG unopened cards (due share 6, so exactly 4 new), levels 1–6
  unlocked, When built for 200 seeds, Then each deck has exactly 4 `origin: 'new'` cards and none is an oracle
  obvious fold.
- Verification: acceptance `src/core/deck/deck-edge.acceptance.test.ts::a deck with 4 new Advanced cards holds no obvious fold`

### SPEC-05: BTN unopened edge picks are uniform
- Verifies: AC#5, DoD#1
- Behaviour: Given Focus filter `{ group: 'late', level: 1 }` (CO and BTN unopened), decks of 50 from seed 7200
  upward, When new BTN unopened cards are collected until 100,000, Then every oracle edge hand of BTN unopened (all
  169) appears and each count is within ±20% of 100,000 / edge count. Ends `}, 30_000);`.
- Verification: acceptance `src/core/deck/deck-edge.acceptance.test.ts::100,000 new BTN unopened picks cover every edge hand, each within 20 percent of its uniform share`

### SPEC-06: Re-raise deck cards hold only reachable hands
- Verifies: AC#6, DoD#1
- Behaviour: Given all levels unlocked, empty history, decks of 50 from seed 7300 upward, When new cards in
  `re-raise` spots are collected until 10,000, Then each UTG..SB card's hand has action raise in
  `chartCell(FULL_RING_CHART, seat, 'unopened', hand)` and each BB card's in `('BB', 'limpers')` (oracle reads the
  chart, not `reRaiseHands`); all 9 re-raise seats occur. Ends `}, 30_000);`.
- Verification: acceptance `src/core/deck/deck-edge.acceptance.test.ts::10,000 new re-raise deck cards hold only hands the learner's earlier raise could hold`

### SPEC-07: Budget arithmetic and exhaustion (Q-1, Q-4)
- Verifies: AC#3, AC#4
- Behaviour: Given level 1 only (5 of 8 spots have folds), When 1,000 decks of 20 are built (seeds 9000..9999), Then
  none has more than 4 obvious folds and most have exactly 4 (prototype: 717 of 1,000; assert > 500); Given every UTG..HJ unopened edge hand plus every CO/BTN/SB unopened
  hand scheduled not due (only obvious folds unanswered), When a deck of 20 is built, Then it has 0 new cards and
  20 `soonest` cards.
- Verification: unit `src/core/deck/deck-rules.test.ts::the fold budget is floor of 20 percent of the new cards and folds never fill for missing edge hands`

### SPEC-08: Classifier details and re-raise pools
- Verifies: AC#1, AC#6
- Behaviour: Given chart v1, When `spotHands` runs on all 47 drillable spots, Then edge ∪ folds = candidates,
  disjoint, both in `HAND_CLASSES` order; 25 spots have no folds; for every re-raise seat, edge equals
  `reRaiseHands(seat)` and folds is empty; repeated calls return the same (memoised) arrays.
- Verification: unit `src/core/deck/deck-rules.test.ts::spotHands splits each spot's candidates into edge hands and obvious folds`

### SPEC-09: Gates, coverage, no network, docs
- Verifies: DoD#2, DoD#3, DoD#6, DoD#7
- Behaviour: Given the change, When lint, typecheck and `npm test` run, Then zero warnings/errors, coverage ≥ 90%
  pure / ≥ 70% overall; no new `fetch`/URL/remote import; README's Advanced deck paragraph says new cards favour
  hands near the decision edge with at most 20% obvious folds, and new re-raise cards hold only hands the
  learner's first raise could hold.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-10: No screen, state or control changes
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given no screen/state/control change, When `npm run e2e` runs, Then the layout sweep and every e2e
  pass with `e2e/layout-sweep.spec.ts` untouched; any e2e that fails because of the new draw is escalated as a
  question, not edited.
- Verification: command `npm run e2e`

## 7. Edge cases
- 0 or few free slots (deck all due): N=0..4, b=0 — SPEC-04, SPEC-07.
- Edge hands exhausted (long history, narrow Focus filter): SPEC-07 (Q-4).
- Spots with no folds (25 spots, all re-raise among them): SPEC-08; folds never drawn there.
- Spot with only folds left while budget remains: picked, fold drawn (rule step 3); covered by SPEC-03's bound.
- Untrusted input, concurrency, storage: N/A — pure function of seed and schedules.

## 8. Security considerations
No trust boundary, storage, network or dependency change. Randomness: the same seeded non-CSPRNG `Random`
(TASK-1.5, by design); the fairness choices are Q-1..Q-4.

## 9. Non-functional
New acceptance file < 15 s in total (A-4); `buildAdvancedDeck` per deck no slower than 2× today thanks to A-1's memo.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx vitest run src/core/deal/edge-hands.acceptance.test.ts src/core/deck/deck-edge.acceptance.test.ts src/core/deck/deck-rules.test.ts`; as a user: `npm run dev` → Advanced drill
- New tests: `edge-hands.acceptance.test.ts` → SPEC-01, 02; `deck-edge.acceptance.test.ts` → SPEC-03..06;
  `deck-rules.test.ts` → SPEC-07, 08.
- Judge scenario: run the Run command; temporarily restore the uniform `takeFrom(hands)` pick and confirm SPEC-03,
  05 or 06 fail naming a seed; restore. In `npm run dev` with a fresh profile, play a 20-card Advanced deck and
  count obvious folds (UTG..HJ unopened hands of tier Speculative/Trash, e.g. 72o in UTG): at most 4.

## 11. Open questions
None — Q-1..Q-6 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.11/qa.md`.
