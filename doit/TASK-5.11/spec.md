# Spec: TASK-5.11 — Deal re-raise cards only with hands my open-raise could hold

Status: READY (approved 2026-12-08)
Task: TASK-5.11 · Parent/epic: TASK-5 · Requirements: REQ-018.1, REQ-018.2 · Dream: limit-flash

## 1. Summary
A re-raise card's hand class is now drawn only from the hands the learner's earlier raise could come from:
for UTG..SB, the hands whose action is raise in that seat's unopened spot; for the BB, the hands whose action is
raise in the BB limpers spot. The rule is one exported function, `reRaiseHands(seat)`, so TASK-7.11 (E07-S13) can
pick new re-raise deck cards from the same set. Re-raise-not-mine and every other situation are unchanged.

## 2. Scope
- In scope: `reRaiseHands` in `src/core/deal/advanced-card.ts`; `dealAdvancedCard` uses it for `re-raise` spots;
  the tests; one README sentence; the TASK-5.3 draw-order re-pin if Q-2 is approved.
- Not doing: the deck builder's new-card pick (`buildAdvancedDeck`, `src/core/deck/deck.ts:120-145`), which TASK-7.11
  AC#6 owns (see Q-3); `drawAdvancedCard` (`src/core/deal/advanced-deal.ts:29`, no caller deals from it); any
  change to stories, grading, the chart, schedules, UI, layout sweep or e2e; re-raise-not-mine hands.
- Scope budget: files=4, lines=190

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Signature `reRaiseHands(seat: Seat, chart: Chart = FULL_RING_CHART): readonly HandClass[]`, result in `HAND_CLASSES` order, computed per call (no cache). Lives in `advanced-card.ts`, which `deck.ts:3` already imports. | yes | Matches `tierOf(hand, chart = FULL_RING_CHART)` (`src/core/tier/tier.ts:58`); 169 lookups per deal is cheap (prototype full suite 18 s). | New `reachable-hands.ts` module; a per-seat cache. |
| A-2 | The rule reads `cell.action` only: a borderline cell with action raise counts (UTG AJo, 66), a borderline fold whose alternative is raise does not (UTG KTs). | yes | Task Notes say so. | — |
| A-3 | The 10,000-deal ACs stay in the normal suite with `}, 30_000);` (9 spots × 10,000 deals; the TASK-5.3 suite already does the same per spot). | yes | Runs in seconds (prototype). | Slow opt-in group. |
| A-4 | No README change beyond one sentence in the lesson 6 / Advanced paragraph; no screen change, so no sweep state. | yes | Only lesson 6 practice deals through `dealAdvancedCard` on a route (`src/core/lesson/practice.ts:24,52`). | — |

## 3. Current system
- Dealer: `dealAdvancedCard` picks `spot = random.pick(spots)`, then `hand = random.pick(HAND_CLASSES)` — uniform over
  the 169 classes, not combos — then suits, then the story (`src/core/deal/advanced-card.ts:143-151`). No reachable-hand
  rule exists anywhere in `src/` (grep for `reachable`/`HAND_CLASSES` pickers: `advanced-card.ts:148`,
  `advanced-deal.ts:31`, `deck.ts:127`, `basic-deal.ts:43`, `practice.ts`).
- Re-raise stories: UTG–SB learner raises first in (`advanced-card.ts:57-63`); BB raises over 1–3 limpers
  (`advanced-card.ts:75-84`) — hence the BB source spot is `BB limpers`.
- Callers of `dealAdvancedCard`: `dealLevelCard` (`src/core/deal/level-deal.ts:30-38`) → the test-only seeded stream
  (`src/ui/AdvancedDrill.tsx:152-165,319,356`) and `dealFocusCard` (`src/core/focus/focus-filter.ts:41-47`); lesson
  practice (`src/core/lesson/practice.ts:41-58`; lesson 6 = re-raise + re-raise-not-mine, `practice.ts:24`). The routed
  Advanced and Focus drills deal decks via `buildAdvancedDeck` (`src/ui/AdvancedDrill.tsx:233`), which picks hands
  itself (`src/core/deck/deck.ts:127,135-138`) — untouched here (Q-3).
- E07-S13 is TASK-7.11 (Plan key E07-S13), status To Do, depends on TASK-5.11; its AC#6 pins the same rule for deck
  building. Nothing built needs updating. (TASK-7.13 is E07-S11, deck size, unrelated.)
- Chart access: `chartCell(chart, seat, situation, hand).action` (`src/core/chart/chart.ts:197-212`),
  `FULL_RING_CHART` (`src/core/chart/full-ring.ts:14`).
- Chart v1 reachable counts (prototype): UTG 20, UTG+1 23, MP 29, LJ 34, HJ 41, CO 51, BTN 73, SB 51, BB 18.
- Tests: Vitest (`npm test` = `vitest run --coverage`); long loops end `}, 30_000);` (`advanced-card.reraise.test.ts:9`).
- Prototype of this design against the full suite: 823 pass, 1 fails — `advanced-card-reraise-rules.test.ts:47`
  (TASK-5.3, unlocked unit test) mirrors the draw order with `b.pick(HAND_CLASSES)` at line 55. Locked TASK-5.3 tests
  (`advanced-card.reraise.test.ts`, `AdvancedDrill.reraise.test.tsx`) and all TASK-5.4/5.7/5.8 deal tests pass unchanged.
- Existing code to reuse:
  - `src/core/chart/chart.ts` `chartCell` → read the action; do not re-parse the chart.
  - `src/core/chart/hand-class.ts` `HAND_CLASSES` → candidate order.
  - `src/core/random/random.ts` `Random.pick` → the single draw.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Re-raise hand = `random.pick(reRaiseHands(spot.seat))`: one int draw, uniform over classes in the set; draw order spot, hand, suits, story unchanged. | Redraw `pick(HAND_CLASSES)` until reachable (same distribution, variable draws); combo-weighted. | Mirrors the existing class-uniform dealer. | yes | pending Q-1 |
| D-2 | Re-pin TASK-5.3's draw-order mirror (`advanced-card-reraise-rules.test.ts:55`) to pick from `reRaiseHands(spot.seat)` for re-raise spots; all assertions kept. | Leave failing (impossible). | Only test the new stream breaks. | yes | pending Q-2 |
| D-3 | Deck builder untouched; TASK-7.11 applies the rule to new deck cards. | One-line pool filter in `deck.ts:127` now. | Task scope names E07-S13 as the consumer. | yes | pending Q-3 |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-card.ts` — add `reRaiseHands`; `dealAdvancedCard` picks from it for `re-raise` spots; doc comment.
- `src/core/deal/advanced-card.reachable.test.ts` — new acceptance tests (SPEC-01..03).
- `src/core/deal/advanced-card-reraise-rules.test.ts` — re-pin line 55 (Q-2); append unit tests SPEC-04..06.
- `README.md` — one sentence (SPEC-07).

### Components, interfaces and data
- `export function reRaiseHands(seat: Seat, chart: Chart = FULL_RING_CHART): readonly HandClass[]` — the hand classes
  that may appear in `seat`'s re-raise spot, in `HAND_CLASSES` order. Source spot: `(seat, 'unopened')` for UTG..SB,
  `('BB', 'limpers')` for BB. Includes `hand` iff `chartCell(chart, seat, source, hand).action === 'raise'`. Throws
  only what `chartCell` throws (`RangeError('Chart has no spot …')` for a seat/spot not in the chart).
- `dealAdvancedCard(random, spots)`: `hand = random.pick(spot.situation === 're-raise' ? reRaiseHands(spot.seat) :
  HAND_CLASSES)`; everything else unchanged.

### Rules and algorithms
- UTG re-raise: 20 classes, includes AJo and 66 (borderline raise), excludes KTs (borderline fold, alternative raise)
  and 72o. BB re-raise: the 18 raise cells of BB limpers.

### Error handling and configuration
- None new. A non-empty set per seat is guaranteed by chart v1 (smallest: BB 18).

## 6. Behaviour specification

### SPEC-01: UTG..SB re-raise cards hold only hands that raise in that seat's unopened spot
- Verifies: AC#1, DoD#1
- Behaviour: Given each re-raise spot UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB (from `DRILLABLE_SPOTS`, asserted to be
  exactly these 8 in order) and `createRandom(1811)`, When `dealAdvancedCard(random, [spot])` is called 10,000 times per
  spot, Then for every card `chartCell(FULL_RING_CHART, spot.seat, 'unopened', card.hand).action === 'raise'` and
  `card.spot` equals the spot; failure names include seat, draw index and hand. Oracle reads the chart directly, not
  `reRaiseHands`. Ends `}, 30_000);`.
- Verification: acceptance `src/core/deal/advanced-card.reachable.test.ts::10,000 re-raise cards per seat from UTG to SB hold only hands that raise in that seat's unopened spot`

### SPEC-02: BB re-raise cards hold only hands that raise in the BB limpers spot
- Verifies: AC#2, DoD#1
- Behaviour: Given the BB re-raise spot and `createRandom(1812)`, When 10,000 cards are dealt with
  `dealAdvancedCard(random, [spot])`, Then every `chartCell(FULL_RING_CHART, 'BB', 'limpers', card.hand).action` is
  `'raise'`. Ends `}, 30_000);`.
- Verification: acceptance `src/core/deal/advanced-card.reachable.test.ts::10,000 BB re-raise cards hold only hands that raise in the BB limpers spot`

### SPEC-03: UTG re-raise never deals 72o and deals every UTG raising hand
- Verifies: AC#3, DoD#1
- Behaviour: Given the UTG re-raise spot and `createRandom(1813)`, When 10,000 cards are dealt, Then no card's hand is
  `72o`, and the set of dealt hands equals `HAND_CLASSES.filter(h => chartCell(FULL_RING_CHART, 'UTG', 'unopened',
  h).action === 'raise')` (chart v1: 20 classes). Ends `}, 30_000);`.
- Verification: acceptance `src/core/deal/advanced-card.reachable.test.ts::10,000 UTG re-raise cards never hold 72o and hold every hand that raises UTG unopened`

### SPEC-04: reRaiseHands reads the source spot's action, borderline included
- Verifies: AC#1, AC#2
- Behaviour: Given chart v1, When `reRaiseHands(seat)` runs for each of the 9 seats, Then it equals the raise cells of
  the source spot in `HAND_CLASSES` order, with lengths UTG 20, UTG+1 23, MP 29, LJ 34, HJ 41, CO 51, BTN 73, SB 51,
  BB 18; `reRaiseHands('UTG')` contains `AJo` and `66` and not `KTs` or `72o`; `reRaiseHands('BB')` contains `QJs`
  and `88`.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::reRaiseHands lists the raise cells of the seat's unopened spot, or BB limpers, borderline raises included`

### SPEC-05: Draw order kept, only the re-raise pick narrows (re-pin)
- Verifies: AC#1, AC#2
- Behaviour: Given the existing TASK-5.3 test at `advanced-card-reraise-rules.test.ts:47`, When line 55 becomes
  `const hand = b.pick(spot.situation === 're-raise' ? reRaiseHands(spot.seat) : HAND_CLASSES);`, Then all its
  assertions (16 spots, 200 cards equal to the mirrored draws, seed-11 reproducibility) still hold — proving
  re-raise-not-mine still picks from all 169 classes with one draw.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::re-raise cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed`

### SPEC-06: Uniform over classes within the reachable set
- Verifies: AC#2
- Behaviour: Given the BB re-raise spot and `createRandom(1814)`, When 18,000 cards are dealt, Then each of the 18
  reachable classes appears within ±20% of 1,000 times. Ends `}, 30_000);`.
- Verification: unit `src/core/deal/advanced-card-reraise-rules.test.ts::BB re-raise hands are uniform over the reachable classes`

### SPEC-07: Gates, coverage, no network, docs
- Verifies: DoD#2, DoD#3, DoD#6, DoD#7
- Behaviour: Given the change, When lint, typecheck and `npm test` run, Then zero warnings/errors, coverage ≥ 90% lines
  for pure modules and ≥ 70% overall; no `fetch`/URL/remote import is added; README line ~345 (lesson 6) or the
  Advanced paragraph (~177) states that a re-raise card holds only a hand the learner would have raised first (the
  seat's unopened raises; for the BB, its raises behind limpers).
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-08: No screen, state or control changes
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given no screen, screen state or control changes, When `npm run e2e` runs, Then the existing layout
  sweep passes unchanged (axe 0, no horizontal scroll 320–1440 px, card fits 375 × 667, 44 × 44 px controls) and
  `e2e/layout-sweep.spec.ts` is untouched.
- Verification: command `npm run e2e`

## 7. Edge cases
- Smallest set (BB, 18) and largest (BTN, 73): SPEC-04. Borderline cells: SPEC-04. Not-mine unaffected: SPEC-05.
- Lesson 6 practice dedupe loop (`practice.ts:46-56`): 5 cards from 16 spots, sets ≥ 18 — cannot stall. N/A.
- Invalid seat: type-checked `Seat`; `chartCell` throws. N/A for runtime input (no untrusted input).

## 8. Security considerations
No trust boundary, input, storage, network or dependency change. Randomness: same seeded `Random` (non-CSPRNG
by design, TASK-1.5); fairness question raised as Q-1.

## 9. Non-functional
The new acceptance file (90,000 deals) runs well under its 30 s timeouts; full `npm test` was 18 s in the prototype.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx vitest run src/core/deal/advanced-card.reachable.test.ts src/core/deal/advanced-card-reraise-rules.test.ts`; as a user: `npm run dev` → Learn → lesson 6 → practice cards (re-raise cards there now hold only raising hands)
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-card.reachable.test.ts` → SPEC-01, SPEC-02, SPEC-03 (acceptance)
  - `src/core/deal/advanced-card-reraise-rules.test.ts` → SPEC-04, SPEC-05 (re-pin), SPEC-06 (unit)
- End-to-end scenario for the Judge: run the Run command; temporarily make `dealAdvancedCard` pick from
  `HAND_CLASSES` and confirm SPEC-01..03 fail naming a seat and hand; restore. Then in `npm run dev`, finish lesson 6
  and check each re-raise practice card's hand raises in that seat's unopened spot (BB: in BB limpers) via the chart view.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-5.11/qa.md`.
