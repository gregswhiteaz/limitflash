---
id: doc-38
title: 'TASK-5.4: Drill limpers spots with a realistic limp story before my seat'
type: other
created_date: '2026-12-06T23:54:00Z'
updated_date: '2026-12-06T23:54:00Z'
---
# TASK-5.4: Drill limpers spots with a realistic limp story before my seat

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-016.4, REQ-017.2, REQ-017.9 (DoD: REQ-046.1, 046.4, 047.2, 048.2, 048.4, 049.1) · Branch: doit/TASK-5.4

## What was asked
`priorActionFor` gets its limpers branch. For a limpers spot (UTG+1 to BB) it returns a random, realistic prior action: 1 to 3 seats limp, the other seats before the learner fold, and nobody raises. The TLH-rules classifier must read the result back as `limpers`, and dealt limpers cards must render as markers plus one line of text. Spec: doit/TASK-5.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (a) | Limper count is uniform over 1..min(3, L), where L is the number of seats before the learner. Limping seats are uniform among those seats. An SB limp before the BB is `complete` and counts as a limper (auto-accepted) | yes | Same rule as the TASK-5.3 BB re-raise limp round | Change `limpRound` draws |
| Q-2 | Re-pinned one assertion in TASK-5.8's locked `advanced-card.test.ts:123-125`. `CO limpers` with no random source no longer throws "No prior action yet". The assertion now uses `BB blind-defence`, and the check count is unchanged (auto-accepted) | yes | Once limpers is built, the old assertion cannot hold | Re-pin to another unbuilt spot |
| A-1 | `priorActionFor(spot, random?)` keeps its signature. A limpers spot without `random` throws `RangeError('A random source is needed for <seat> limpers')` | yes | One entry point, same as raise and re-raise | Add a second entry point |
| A-2 | The generator is a private helper that reuses `chooseInOrder`. No new exports | yes | Smallest surface | Move it to its own module |
| A-3 | No layout-sweep change. The routed `#/advanced` drill still deals unopened cards only (D-1) | yes | The reachable screens are unchanged | Add a sweep state once TASK-5.7 deals limpers |
| A-4 | AC#1 runs 10,000 draws per spot, AC#2 runs 10,000 for BB, and AC#3 deals 10,000 cards across the 8 spots. All run in the normal suite with a 30 s timeout | yes | Strictest reading of the ACs | Reduce the counts |
| A-5 | Fixed seeds 61–66, plus seeds 0–99 for the shared-round check | yes | Any fixed seed meets the ACs | Use other seeds |
| A-6 | No new e2e journey. AC#4 is checked in happy-dom. `e2e/raise-action.spec.ts` and `e2e/prior-action.spec.ts` already cover real-browser rendering of the same marker code | yes | Lean CI rule | Add a fixture-page e2e |

## Clarifications and decisions
- Q-1 and Q-2 were auto-accepted at the recommended option (see the table).
- D-1: The routed Advanced drill keeps dealing unopened cards until TASK-5.7. Only the generator is built here.
- D-3: `limpRound` is shared with `bbReRaiseStory`. Its draw order is unchanged (`int(min(3, 8))`, then `chooseInOrder`), so the TASK-5.3 results are identical.

## What was built
- `src/core/deal/advanced-card.ts`: private `limpRound(random, before)` (1 to min(3, L) limpers, SB `complete`, the rest `fold`). The `priorActionFor` limpers branch calls it. `bbReRaiseStory` now calls it too. The doc comment names limpers.
- `src/core/deal/advanced-card.limpers.test.ts`: acceptance tests for AC#1–#3 (new).
- `src/core/deal/advanced-card-limpers-rules.test.ts`: unit tests for error paths, draw order, reproducibility, the shared round, shape coverage and the Q-1 distributions (new).
- `src/ui/AdvancedDrill.limpers.test.tsx`: happy-dom test of 50 dealt limpers cards through `AdvancedCardView` (new).
- `advanced-card-raise-rules.test.ts` and `advanced-card-reraise-rules.test.ts`: the "not built yet" lists swap `CO limpers` for `BB blind-defence-early` and `SB blind-defence`.
- `advanced-card.test.ts`: the Q-2 re-pin.
- `README.md`: the Advanced drill paragraph mentions limpers stories.
- Example: `priorActionFor('CO limpers', createRandom(7))` returns a list such as `[{seat:'UTG',kind:'fold'},{seat:'UTG+1',kind:'limp'},…]`. `dealAdvancedCard(random, spots)` deals full limpers cards.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 to SPEC-03 | AC#1–#3 | `advanced-card.limpers.test.ts`: 10,000 draws per spot, 10,000 for BB, 10,000 dealt cards. Every result classifies as `limpers` | Pass | judge round 1 |
| SPEC-04 | AC#4 | `AdvancedDrill.limpers.test.tsx`: 50 cards show the markers and the one line of text | Pass | judge round 1 |
| SPEC-05 to SPEC-09 | Unit behaviours | `advanced-card-limpers-rules.test.ts` | Pass | gates/fix-2.json |
| SPEC-10, SPEC-11 | Locked tests and DoD | Existing locked tests unchanged. Layout-sweep e2e passes | Pass | gates |

- `npm test`: 67 files, 275 tests passed, coverage 99.63% lines. `npm run e2e`, lint and typecheck pass.
- Gate runs: build-1 and fix-2 both PASS. Scope was 338 changed lines against a budget of 430, and 8 files against a budget of 8.
- Judge round 1: PASS, with no failed or unproven ACs or DoD items.

## Review
Round 1 code review: no findings. Security review skipped because the change is pure core logic with no parsing, storage, network or HTML rendering.

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm test` and `npm run e2e`. The routed app does not show limpers cards yet (D-1). In a test, call `dealAdvancedCard(createRandom(1), spots)` with limpers spots.

## Run metrics
Questions asked: 0 (2 auto-accepted) · assumptions logged: 6 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 338.

## Known limitations and follow-ups
- Limpers cards are not shown in the routed drill until TASK-5.7.
- Blind-defence and blind-defence-early prior actions are still unbuilt (TASK-5.5). Its notes now say to plan re-pinning the "unbuilt situation" assertions (the list entries swapped here), so no new task is needed.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
