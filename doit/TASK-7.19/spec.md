# Spec: TASK-7.19 — Keep Trash folds out of the Advanced edge hands

Status: READY (approved 2026-12-08)
Task: TASK-7.19 · Parent/epic: TASK-7 · Requirements: REQ-026.1, REQ-026.2, REQ-026.3 · Dream: limit-flash

## 1. Summary
TASK-7.18 (user decision Q-1, `doit/TASK-7.18/qa.md`) narrowed REQ-026.1: a Trash hand whose action in the spot is
fold is never an edge hand. This task changes the one classification line in `spotHands`
(`src/core/deal/edge-hands.ts:38`) so those hands become obvious folds and fall under the 20% obvious-fold cap. It
also re-pins the edge/fold tests from TASK-7.11 to the new sets, without dropping any assertion, and updates the
README sentence. Effect: Speculative-weakest spots drop from 169 to 73 edge hands, tight spots stay as they are
(UTG unopened 41), and the number of spots where every candidate is an edge hand drops from 25 to 10.

## 2. Scope
- In scope: the edge predicate in `spotHands` and its doc comment; re-pins in `edge-hands.acceptance.test.ts`,
  `deck-edge.acceptance.test.ts` (both locked by TASK-7.11; unlock needed) and `deck-rules.test.ts` (unlocked);
  one new all-spots oracle test and the CO unopened Trash-fold assertions for AC#3; README lines 170–171.
- Not doing: `buildAdvancedDeck`'s draw/budget loop (`deck.ts:136–165`): unchanged; the spot pick; the
  re-raise candidate rule (`reRaiseHands`); Basic decks; single-card dealers (`dealAdvancedCard`, `dealLevelCard`,
  `dealFocusCard`); Focus "No spots" logic; any UI, e2e or chart/tier change; moving any test into the
  `*.slow.test.ts` group.
- Scope budget: files=5, lines=110

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Implement the predicate as `plays(hand) \|\| (tier(hand) <= weakest + 1 && tierOf(hand, chart) !== 'trash')` (equivalently `tier(hand) < 5`, but name the tier for readability). | yes | Literal REQ-026.1 / AC#1 wording; one-line change, memo untouched. | A separate filter pass after the loop. |
| A-2 | In the BTN uniformity test (`deck-edge.acceptance.test.ts:76`), skip BTN obvious-fold picks so 100,000 *edge* picks are counted. This adds a skip condition and drops no assertion. | yes | BTN now has 96 folds that take up to about 20% of BTN picks. Counting them against `share = 100_000 / 73` fails the bound (prototype: `AA: 1100 > 710`). REQ-026.4 says "uniform within the edge hands". | Lower the 20% tolerance: rejected, it weakens the check. |
| A-3 | The 1,000-deck check stays in the normal suite at `deck-edge.acceptance.test.ts:42` with its `30_000` timeout (prototype: 0.47 s). | yes | It is not in the slow group today, and the user's instruction is to keep it where it is. | — |
| A-4 | The `deck-rules.test.ts:150` setup ("CO/BTN/SB answer all 169") is left as it is. It still answers every candidate there, and the test passes unchanged in the prototype. | yes | Smallest diff; still exercises "folds never fill for missing edge hands". | Rewrite to use `spotHands(spot).edge` everywhere. |

## 3. Current system
- `spotHands` (`src/core/deal/edge-hands.ts:20–43`): memoised per chart+spot; `weakest = max tierNumber of played
  hands` (`:32`); candidates are `reRaiseHands(seat)` for re-raise, else `HAND_CLASSES` (`:33`); the predicate is
  `plays(hand) || tier(hand) <= weakest + 1` (`:38`). `tierNumber('trash') === 5` (`src/core/tier/tier.ts:77–78`).
- Only consumer: `buildAdvancedDeck` (`src/core/deck/deck.ts:132–135`), and through it `buildFocusDeck` (`:174`).
  Grep over `src`: no other non-test import of `edge-hands`.
- **Deck fill (`deck.ts:144–165`).** On the first draw, `left` = the largest N ≤ free slots such that
  `N − min(edges, N) ≤ min(folds, floor(N/5))` (`:149`). The fold budget is `floor(N/5)` (`:150`). Fewer edge hands
  only make N smaller once the unanswered edge hands in the allowed spots run short. When that happens, the
  remaining slots go to the soonest-due fill (`planDeck`, `deck.ts:89–96`). Obvious folds never fill for missing
  edge hands. This is existing, tested behaviour (`deck-rules.test.ts:148–155`).
  - From an empty history, every changed spot still has 73 or more edge hands and 96 or fewer folds out of 169
    candidates. Every Focus seat-group × level choice that contains a changed spot therefore has at least 73 edge
    hands, which is more than the largest deck size of 50, so the deck fills with new cards.
  - A deck can never come out short because of this change. Every answered card is scheduled, so unanswered plus
    scheduled cards cover all 169 candidates of any changed spot.
  - The prototype (change applied in a scratch copy) ran the full vitest suite: 900 passed, and the only 4 failures
    were the pinned values listed in §5.
- **Focus drill.** "No spots" and `hasFocusSpots` use only `dealableSpots` (`src/core/focus/focus-filter.ts:52–70`,
  `src/core/deal/level-deal.ts:23–27`), which is a filter over `DRILLABLE_SPOTS` and never reads edge counts.
  `FocusDrill.tsx` does not import `edge-hands`. Nothing else depends on edge counts.
- Tests that pin edge or fold counts or sets (found by grep and confirmed by the prototype run):
  - `src/core/deal/edge-hands.acceptance.test.ts`: **locked, owner TASK-7.11** (`doit/TASK-7.11/state.json`).
    Pins: oracle `:17–19`; CO unopened `:34`, `:38` (`folds = []`), `:39` (`edge = HAND_CLASSES`). UTG `:60` [41, 128]
    is unchanged.
  - `src/core/deck/deck-edge.acceptance.test.ts`: **locked, owner TASK-7.11**. Pins: oracle `:31–33`; BTN
    `:79` (169); BTN tally `:91`.
  - `src/core/deck/deck-rules.test.ts` is not locked. Pins: `:136` (5 level-1 spots with folds), `:182`
    (`noFolds` 25).
  - Checked and needing no change: `deck.test.ts` (locked by TASK-7.2), `focus-deck.acceptance.test.ts` (locked by
    TASK-7.12), `deck-history.acceptance.test.ts` (locked by TASK-9.5), all `src/ui/*deck*` tests, and the e2e
    specs. The e2e specs rebuild their deck with `buildAdvancedDeck`, so they follow the change automatically.
- Tests: vitest. `npm test` runs `vitest run --coverage`. The slow group is `*.slow.test.{ts,tsx}` and runs only with
  `SLOW_TESTS=1` (`vite.config.ts:20–26`).
- Existing code to reuse:
  - `src/core/tier/tier.ts` → `tierOf`, `TIERS` (already imported in both acceptance tests).
  - `src/core/deal/advanced-deal.ts` → `DRILLABLE_SPOTS` for the all-spots test.
  - `deck-edge.acceptance.test.ts:18–37` → `playsIn`, `obviousFolds`, `isObviousFold` (extend, don't duplicate).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Edge rule = REQ-026.1 as amended by TASK-7.18 Q-1 | keep old rule; "drop one tier weaker" | User decision | yes | user (TASK-7.18 Q-1) |
| D-2 | A folding Trash hand is an obvious fold even in a spot whose weakest played tier is Trash (BB blind-defence: 82 edge / 87 folds; 10 all-edge spots) | spike reading: Trash only excluded as the "one tier weaker" extension (BB blind-defence stays 169 / 0; 11 all-edge spots) | Literal REQ-026.1 and AC#1 text. Approved by Q-1 (user, 2026-12-08: folding Trash hands are obvious folds in BB blind-defence too; 10 all-edge spots) | yes | approved |

## 5. Design

### Files to create / modify
- `src/core/deal/edge-hands.ts` — predicate at `:38` plus the doc comment at `:15–16` (about 4 lines)
- `src/core/deal/edge-hands.acceptance.test.ts` — oracle and CO re-pin, plus one new all-drillable-spots test (about 35 lines) [unlock: TASK-7.11]
- `src/core/deck/deck-edge.acceptance.test.ts` — oracle, BTN 73, BTN edge-only tally, CO-unopened Trash-fold assertions (about 25 lines) [unlock: TASK-7.11]
- `src/core/deck/deck-rules.test.ts` — `:136` 5→8, `:182` 25→10 (2 lines)
- `README.md` — lines 170–171: add "except a Trash hand the spot folds" (about 2 lines)

### Components, interfaces and data
- `spotHands(spot, chart = FULL_RING_CHART): SpotHands`: the signature, memo, ordering (`HAND_CLASSES` order) and
  re-raise candidate list stay the same. Only the membership of `edge` and `folds` changes.

### Rules and algorithms
- `weakest` = the largest `tierNumber` among the spot's call/raise hands, taken over all 169 hands (unchanged).
- For each candidate: **edge** ⇔ `action ≠ fold` ∨ (`tierNumber ≤ weakest + 1` ∧ `tier ≠ trash`). Every other
  candidate is an obvious **fold**.
- Worked examples (chart v1, values from the prototype):
  - CO unopened: plays 51 hands, weakest tier Speculative. The 22 folding Speculative hands are edge hands and the
    96 folding Trash hands are folds, giving 73 / 96 (previously 169 / 0).
  - UTG unopened: weakest tier Strong, so one tier weaker is Playable. 41 / 128, unchanged.
  - BB blind-defence: plays 9 Trash hands with call, so the weakest tier is Trash. The 87 folding Trash hands are
    folds, giving 82 / 87 (previously 169 / 0). See D-2 and Q-1.
  - BB limpers: every hand plays, so 169 / 0. Re-raise spots: every reachable hand plays, so they are unchanged
    (for example BB re-raise is 18 / 0).
- Per-spot counts after the change (edge / folds):
  - 73 / 96: UTG+1, MP, LJ, HJ, CO, BTN and SB unopened; UTG+1 to SB limpers; MP to BTN raise-and-calls;
    BB blind-defence-early.
  - 41 / 128: UTG unopened, all raise spots, all re-raise-not-mine spots, SB blind-defence-early, SB blind-defence.
  - 82 / 87: BB blind-defence.
  - 169 / 0: BB limpers.
  - Re-raise spots keep their reachable sets with 0 folds.
  - Spots with no folds: 9 re-raise spots plus BB limpers, 10 in total.
  - Level-1 spots with folds: all 8 unopened spots.

### Error handling and configuration
- No new errors. `spotHands` still throws whatever `chartCell` throws for a spot that is not in the chart.

## 6. Behaviour specification

### SPEC-01: Every drillable spot follows the amended edge rule
- Verifies: AC#1
- Behaviour: Given each of the 47 `DRILLABLE_SPOTS`, When `spotHands(spot)` is computed, Then `edge` equals, in
  `HAND_CLASSES` order, the candidates where (the chart action is not fold) or (`TIERS.indexOf(tierOf(hand))` ≤
  weakest + 1 and `tierOf(hand) !== 'trash'`), and `folds` equals the rest of the candidates. Candidates are all
  169 hands, except in re-raise spots, where they are the hands whose source cell (`limpers` for the BB, otherwise
  `unopened`) is `raise`. The oracle is built from `chartCell` and `tierOf` only, never `spotHands` or
  `reRaiseHands`. In the same test, no spot has a folding Trash hand in `edge`, and BB blind-defence is
  `[82, 87]`.
- Verification: acceptance `src/core/deal/edge-hands.acceptance.test.ts::every drillable spot: call or raise hands, and folded hands of its weakest tier or one weaker except folding Trash hands, are edge hands`

### SPEC-02: CO unopened has 73 edge hands and its 96 folding Trash hands are obvious folds
- Verifies: AC#1, AC#2
- Behaviour: Given CO unopened, When `spotHands` is computed, Then all 51 played hands and all 22 folding
  Speculative hands are in `edge`, every folding Trash hand is in `folds`, `folds` equals exactly the 96 folding Trash
  hands, `[edge.length, folds.length]` is `[73, 96]`, and both lists equal the updated oracle. The test keeps all of its
  existing assertions: the 51 played hands, the weakest tier being Speculative, and the oracle equality. Two
  assertions change: `:38` (`folds = []`) becomes the 96-hand equality and `:39` (`edge = HAND_CLASSES`) becomes
  `[73, 96]`. The test is renamed to `CO unopened: call or raise hands and folded Speculative hands are edge hands,
  the 96 folding Trash hands are obvious folds`.
- Verification: acceptance `src/core/deal/edge-hands.acceptance.test.ts::CO unopened: call or raise hands and folded Speculative hands are edge hands, the 96 folding Trash hands are obvious folds`

### SPEC-03: UTG unopened still has 41 edge hands
- Verifies: AC#2
- Behaviour: Given UTG unopened, When `spotHands` is computed with the new oracle, Then the folding Playable hands
  are edge hands, the folding Speculative and Trash hands are folds, and the counts are `[41, 128]`. The test is
  unchanged except for the shared oracle.
- Verification: acceptance `src/core/deal/edge-hands.acceptance.test.ts::UTG unopened: folded Playable hands are edge hands, folded Speculative and Trash hands are obvious folds`

### SPEC-04: 1,000 seeded decks keep obvious folds, CO unopened Trash folds included, within 20%
- Verifies: AC#3
- Behaviour: Given seeds 7110–8109 with sizes cycling through 10, 20, 30 and 50, all levels unlocked and an empty
  history, When `buildAdvancedDeck` runs, Then:
  - Each deck's new cards hold at most `floor(new/5)` obvious folds, using the oracle `obviousFolds`, which now also
    counts every folding Trash hand.
  - Each new CO unopened card whose hand is a folding Trash hand is counted by `isObviousFold`.
  - Each deck's count of such CO unopened Trash folds is at most `floor(new/5)`.
  - Across the whole run, at least one CO unopened Trash fold is dealt, so the check is not vacuous (the prototype
    dealt 160 of 617 CO unopened new cards).
  - The test name, the seeds and the `30_000` timeout stay the same, and the test stays in the normal suite.
- Verification: acceptance `src/core/deck/deck-edge.acceptance.test.ts::1,000 Advanced decks from an empty history hold at most 20 percent obvious folds among their new cards`

### SPEC-05: BTN unopened edge hands stay uniform over the new 73-hand edge set
- Verifies: AC#1, AC#3
- Behaviour: Given seeds from 7200 with Focus late level 1, size 50 and an empty history, When 100,000 new BTN
  unopened *edge* picks are counted, skipping BTN obvious folds (A-2), Then the edge set has 73 hands (previously 169)
  and every edge hand's count is within ±20% of `100_000 / 73`. The CO/BTN and unopened assertions stay, as do the
  20,000-seed guard and the `30_000` timeout.
- Verification: acceptance `src/core/deck/deck-edge.acceptance.test.ts::100,000 new BTN unopened picks cover every edge hand, each within 20 percent of its uniform share`

### SPEC-06: Spot-split invariants and fold budget re-pinned
- Verifies: AC#1
- Behaviour: Given `DRILLABLE_SPOTS`, When `spotHands` runs over all of them, Then the existing invariants still
  hold: ascending order, disjoint lists, union equal to the candidates, re-raise spots equal to `reRaiseHands` with no
  folds, and the memo. The count of spots with no folds is 10 (previously 25). For `dealableSpots([1])`, 8 spots have
  folds (previously 5). The fold-budget test is otherwise unchanged: at most 4 folds per 20 new cards, more than 500
  decks reach 4, and the zero-new soonest fill still applies.
- Verification: unit `src/core/deck/deck-rules.test.ts::spotHands splits each spot's candidates into edge hands and obvious folds`

## 7. Edge cases
- Spot whose weakest played tier is Trash (BB blind-defence, BB limpers): covered by SPEC-01 and D-2/Q-1.
- Re-raise spots, where candidates are the reachable hands only: covered by SPEC-01 and SPEC-06, unchanged.
- Deck fill when the edge hands run out: N shrinks and the soonest-due fill covers the rest. This is existing
  behaviour covered by `deck-rules.test.ts:134–156`, which still passes (SPEC-06).
- A deck with only 4 new cards (budget 0): `deck-edge.acceptance.test.ts:55`, which passes unchanged.
- Empty or invalid input: N/A, because the signature is unchanged.

## 8. Security considerations
No trust boundary, storage, network or dependency change. Randomness: the same seeded non-CSPRNG `Random`
(TASK-1.5, by design).

## 9. Non-functional
- `deck-edge.acceptance.test.ts` stays under 5 s in total. In the prototype it takes 2.5 s; the BTN test needs
  about 25% more seeds and takes 1.6 s.
- The memo makes the per-deck cost unchanged.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx vitest run src/core/deal/edge-hands.acceptance.test.ts src/core/deck/deck-edge.acceptance.test.ts src/core/deck/deck-rules.test.ts`; as a user: `npm run dev` → Advanced drill
- New/changed tests: `edge-hands.acceptance.test.ts` → SPEC-01, 02, 03; `deck-edge.acceptance.test.ts` → SPEC-04,
  05; `deck-rules.test.ts` → SPEC-06. No new e2e (Lean CI).
- Judge scenario: run the Run command, then temporarily restore the old predicate at `edge-hands.ts:38`. SPEC-01,
  SPEC-02 and SPEC-04 must fail; for SPEC-04 the expected failure is the CO Trash fold counted against the cap, or
  the oracle mismatch. Then restore the new predicate. Finally, in `npm run dev` with a fresh profile, play a
  20-card Focus deck (Late, Level 1) and count the folding Trash hands (for example 72o in CO or BTN unopened):
  there should be at most 4.

## 11. Open questions
None — Q-1 answered by the user; see qa.md.

## 12. Clarifications log
See `doit/TASK-7.19/qa.md`.
