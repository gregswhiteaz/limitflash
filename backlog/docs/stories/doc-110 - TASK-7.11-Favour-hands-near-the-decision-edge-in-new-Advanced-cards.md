---
id: doc-110
title: 'TASK-7.11: Favour hands near the decision edge in new Advanced cards'
type: other
created_date: '2026-12-08T09:07:00Z'
updated_date: '2026-12-08T09:07:00Z'
---
# TASK-7.11: Favour hands near the decision edge in new Advanced cards

Status: Done · Completed: 2026-12-08 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Requirements: REQ-026.1–.4, REQ-018.1, REQ-018.2 · Branch: doit/TASK-7.11

## What was asked
New Advanced and Focus deck cards should stop picking the hand class uniformly from all 169. Each spot's hands split into edge hands (call/raise, or tier equal to or one weaker than the weakest tier the spot plays) and obvious folds. Obvious folds are capped at floor(N/5) of the deck's new cards. Re-raise cards come only from `reRaiseHands`. Spec: doit/TASK-7.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | New `spotHands(spot, chart)` in `src/core/deal/edge-hands.ts`, memoised per chart and spot | yes | 47 spots x 169 `tierOf` calls per deck is too slow uncached | Move into deck.ts |
| A-2 | "Weakest tier played" is the max tier among call/raise cells over all 169 hands | yes | Matches task text; every v1 spot plays at least 7 hands | — |
| A-3 | `planDeck`'s `drawNew` receives the free slot count; Basic ignores it | yes | Smallest change | Separate pre-planning pass |
| A-4 | Heavy ACs run in the normal suite (about 4 s core) rather than the opt-in slow group | yes | They run in seconds | Rename to `*.slow.test.ts` |
| A-5 | Acceptance tests use their own oracle (`chartCell` + `tierOf`), not `spotHands` | yes | A `spotHands` bug must not hide itself | — |

## Clarifications and decisions
Q-1..Q-6 were auto-accepted at the recommended answers.
- Q-1/D-1: fold budget B = floor(N/5), N = new-card count.
- Q-2/D-2: fold iff `random.int(r) < b`, which spreads folds through the deck.
- Q-3/D-3: classify over the spot, then keep only `reRaiseHands(seat)` in both pools. This closes the TASK-5.11 Q-3 deferral.
- Q-4/D-4: when edge hands run out, deal fewer new cards and fill with the soonest-due cards. Never add more folds.
- **Q-5/D-5 (please review):** the literal edge rule makes every hand an edge hand in 21 of 47 spots, or 25 counting the re-raise restriction. That includes CO and BTN unopened, so the feature does nothing there. Narrowing the rule would be a requirement change, so it was not done.
- Q-6/D-6: three other-story tests were re-pinned with every assertion kept (see below).

## What was built
- `src/core/deal/edge-hands.ts` (new): `spotHands(spot, chart = FULL_RING_CHART)` returns `{ edge, folds }` in `HAND_CLASSES` order. Re-raise spots keep only `reRaiseHands(seat)`.
- `src/core/deck/deck.ts`: `buildAdvancedDeck` draws new cards from the per-spot edge and fold pools with the budget. `buildFocusDeck` inherits this through its filter. Spot choice stays uniform. Due cards, retry and resume are unchanged.
- `README.md`: one sentence on the Advanced deck.
- Re-pins:
  - `src/ui/deck-progress.acceptance.test.tsx` (TASK-7.3): seed 18 to 7.
  - `src/ui/deck-drill.acceptance.test.tsx` (TASK-7.15): S1 5 to 1. The hidden precondition is now an explicit `expect`. The S2 loop has a bound so it fails instead of hanging.
  - `src/ui/deck-discard.test.tsx` (TASK-7.9): case (e) clicks the chart-correct answer.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 02 | Classification | `edge-hands.acceptance.test.ts` (16 asserts) | Pass | locked test |
| SPEC-03..06 | Fold budget, uniform edges, re-raise reachability, edges running out | `deck-edge.acceptance.test.ts` (11 asserts) | Pass | locked test |
| SPEC-07, 08 | Unit rules | `deck-rules.test.ts` | Pass | gates |
| SPEC-09 | README | Read | Pass | judge |
| SPEC-10 | Existing suites | Full suite with re-pins | Pass | gates/fix-2.json |

- Judge round 1 passed 10/10. The holdout used different seeds, narrow Focus filters and a mid-history deck.
- Branch CI is green. 2 gate runs.

## Review
Round 1 had no blocking findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR: the lazy-init sentinel `left = -1` in `deck.ts` needs a comment. This is below the value bar and no task was created.

## How to try it
`npm test`. For only this story, run `npx vitest run src/core/deal/edge-hands.acceptance.test.ts src/core/deck/deck-edge.acceptance.test.ts`.

## Run metrics
Questions asked 0 (6 auto-accepted) · assumptions logged 5 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0.

## Known limitations and follow-ups
- In 21 spots (25 with the re-raise restriction), including CO and BTN unopened, every hand is an edge hand, so the feature changes nothing there (Q-5). Follow-up for the user: decide whether to narrow the edge rule. That is a requirement change.
- Not changed: the single-card dealers (`dealAdvancedCard`, `dealLevelCard`, `dealFocusCard`) and lesson practice still pick uniformly.

### Not tracked (infra, below the value bar)
- test-integrity reports a false-positive ERROR about the env-gated skips in `e2e/deployed.spec.ts` when run for older owner tasks (TASK-3.9, 5.3, 7.3, 7.15). The skips date from TASK-2.8 and have caused no failure.

## Lessons for the factory (proposals — not applied)
- test-integrity should ignore skips that existed before the task's base commit, to avoid the false positive above. It caused no failure, so this is low priority.
