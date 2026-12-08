---
id: doc-123
title: 'TASK-7.19: Keep Trash folds out of the Advanced edge hands'
type: other
created_date: '2026-12-08T15:55:00Z'
updated_date: '2026-12-08T15:55:00Z'
---
# TASK-7.19: Keep Trash folds out of the Advanced edge hands

Status: Done · Completed: 2026-12-08 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Requirements: REQ-026.1, REQ-026.2, REQ-026.3 · Branch: doit/TASK-7.19

## What was asked
TASK-7.18 decided that a Trash hand whose action in the spot is fold is never an edge hand. This task applies that rule to the Advanced deck. Those hands become obvious folds under the 20% cap. The task has three acceptance criteria:
1. The edge rule holds in every drillable spot.
2. CO unopened has 73 edge hands, and the 96 folding Trash hands are obvious folds. UTG unopened stays at 41.
3. The seeded 1,000-deck check keeps obvious folds at 20% or less, CO unopened Trash folds included.

Spec: doit/TASK-7.19/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The predicate is `plays(hand) \|\| (tier <= weakest + 1 && tierOf(hand) !== 'trash')`, with the tier named for readability. | yes | It follows the REQ-026.1 / AC#1 wording literally. It is a one-line change and the memo is untouched. | Use a separate filter pass after the loop. |
| A-2 | The BTN uniformity test skips BTN obvious-fold picks, so it counts 100,000 edge picks. No assertion is dropped. | yes | BTN now has 96 folds that take up to about 20% of BTN picks. Counted against `100_000 / 73`, they fail the bound (prototype: `AA: 1100 > 710`). REQ-026.4 asks for uniformity within the edge hands. | Loosen the 20% tolerance. The spec rejected this because it weakens the check. |
| A-3 | The 1,000-deck check stays in the normal suite with its `30_000` timeout (prototype: 0.47 s). | yes | It was not in the slow group before, and the user said to keep it there. | Move it to `*.slow.test.ts`. |
| A-4 | The `deck-rules.test.ts` setup ("CO/BTN/SB answer all 169") is unchanged. | yes | Smallest diff. It still exercises "folds never fill for missing edge hands" and passes unchanged. | Rewrite it to use `spotHands(spot).edge`. |

## Clarifications and decisions
- **Q-1 (answered by the user, 2026-12-08).** BB blind-defence is the only spot whose weakest played tier is Trash. It calls 9 Trash hands and folds 87. Should the 87 folding Trash hands be obvious folds too? The user said yes, matching the literal REQ-026.1 and AC#1. That gives **10** all-edge spots, which corrects the **11** stated in TASK-7.18.
- **D-1.** The edge rule is REQ-026.1 as amended by TASK-7.18 Q-1 (user decision).
- **D-2.** A folding Trash hand is an obvious fold even when the spot's weakest tier is Trash. BB blind-defence goes from 169 / 0 to 82 / 87. The other reading, where Trash is excluded only as the "one tier weaker" extension, would leave 169 / 0 and 11 all-edge spots. The user rejected that reading in Q-1.
- **Unlocks.** Two tests locked by TASK-7.11 were unlocked and re-pinned: `src/core/deal/edge-hands.acceptance.test.ts` and `src/core/deck/deck-edge.acceptance.test.ts`. Their pinned counts followed the old rule. The spec says no assertion was dropped. The new hashes are in `state.json` `locked_tests`.

## What was built
- `src/core/deal/edge-hands.ts` → `spotHands` predicate now excludes folding Trash hands, and the doc comment is updated. The signature, memo, ordering and re-raise candidate list are unchanged. Only the membership of `edge` and `folds` changes.
- `src/core/deal/edge-hands.acceptance.test.ts` → the oracle is amended. A new all-47-spots test covers SPEC-01 and BB blind-defence `[82, 87]`. The CO unopened test is renamed and re-pinned to 73 / 96.
- `src/core/deck/deck-edge.acceptance.test.ts` → the `obviousFolds` oracle counts folding Trash hands. The 1,000-deck test adds CO unopened Trash-fold assertions and a check that it is not vacuous. The BTN test uses a 73-hand edge set and skips obvious folds (A-2).
- `src/core/deck/deck-rules.test.ts` → level-1 spots with folds go from 5 to 8, and spots with no folds go from 25 to 10.
- `README.md` → the edge-hand sentence adds "except a Trash hand the spot folds".

Effect, per spot (edge / folds):
- **73 / 96** in UTG+1 to SB unopened, UTG+1 to SB limpers, MP to BTN raise-and-calls, and BB blind-defence-early. This was 169 / 0 before.
- **41 / 128** in UTG unopened, the raise spots, the re-raise-not-mine spots and SB blind-defence. This is unchanged.
- **82 / 87** in BB blind-defence.
- **169 / 0** in BB limpers.
- Re-raise spots are unchanged.

The deck fill loop in `deck.ts` is untouched. From an empty history every changed spot still has at least 73 edge hands, which is more than the largest deck of 50, so decks still fill with new cards.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Acceptance test over all 47 drillable spots, using an oracle built from `chartCell` and `tierOf`. BB blind-defence is `[82, 87]`. | Pass | `edge-hands.acceptance.test.ts` |
| SPEC-02 | AC#1, AC#2 | CO unopened gives 73 / 96, with the 96 folding Trash hands in `folds`. | Pass | same file |
| SPEC-03 | AC#2 | UTG unopened gives `[41, 128]`. | Pass | same file |
| SPEC-04 | AC#3 | 1,000 seeded decks have at most `floor(new/5)` obvious folds, and the same cap holds for CO unopened Trash folds. | Pass | `deck-edge.acceptance.test.ts` |
| SPEC-05 | AC#1, AC#3 | 100,000 BTN edge picks, each hand within ±20% of `100_000 / 73`. | Pass | same file |
| SPEC-06 | AC#1 | Spot-split invariants, with 10 spots with no folds and 8 level-1 spots with folds. | Pass | `deck-rules.test.ts` |

- Gate build-1: PASS. `npm test` ran 206 files and 905 tests, all passing. `npm run e2e` had 648 passed and 68 skipped. Lint and typecheck were clean.
- Mutation check: with the old predicate restored, SPEC-01, SPEC-02, SPEC-04 and the 4-new-card test fail. SPEC-05 does not fail (see NIT 1 below).
- Judge round 1: PASS. All three ACs were proven, with no failed items and no escalation.

## Review
Round 1 had no blocking findings from the code review or the security review.

### Non-blocking review notes (deliberately not fixed)
- NIT: the SPEC-05 BTN uniformity test uses its own oracle, so it cannot catch a revert of the predicate. SPEC-01, SPEC-02 and SPEC-04 do catch one.
- NIT: README lines 170–172 wrap unevenly.

## How to try it
- `npx vitest run src/core/deal/edge-hands.acceptance.test.ts src/core/deck/deck-edge.acceptance.test.ts src/core/deck/deck-rules.test.ts`
- Full run: `npm test && npm run e2e`
- As a user, run `npm run dev` and open the Advanced drill. Unopened late-position cards now show far fewer obvious Trash folds.

## Run metrics
Questions asked: 1 (Q-1) · assumptions logged: 4 · review rounds: 1 · judge rounds: 1 · gate runs: 1 · escalations: 0 · send-backs: 0 · changed lines: 90 (gate figure; 72 insertions and 18 deletions across 5 files in src and README).

## Known limitations and follow-ups
No follow-ups. Out of scope per the spec: the `buildAdvancedDeck` draw loop, Basic decks, the single-card dealers, Focus "No spots" logic, and any UI or chart change.

### Not tracked (below the value bar)
- SPEC-05's own oracle cannot catch a revert of the predicate. SPEC-01, 02 and 04 already catch it.
- README lines 170–172 wrap unevenly (cosmetic).

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs, escalations or rework. The one question (Q-1) was found during spec work and answered once.
