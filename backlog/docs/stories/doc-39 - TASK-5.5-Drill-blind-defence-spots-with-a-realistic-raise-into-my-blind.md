---
id: doc-39
title: 'TASK-5.5: Drill blind-defence spots with a realistic raise into my blind'
type: other
created_date: '2026-12-07T00:32:00Z'
updated_date: '2026-12-07T00:32:00Z'
---
# TASK-5.5: Drill blind-defence spots with a realistic raise into my blind

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-016, REQ-017 · Branch: doit/TASK-5.5

## What was asked
When an Advanced card puts the learner in the SB or BB facing a single raise, the app now builds that raise. Early version (blind-defence-early): one of UTG, UTG+1, MP or LJ raises, for SB and BB. Late version (blind-defence): one of HJ, CO or BTN raises for the SB. For the BB, the raiser is HJ, CO, BTN or SB. Every other seat before the learner folds, with no limp and no call. The classifier must read each generated story back as the card's situation, and the drill screen must show one raise marker plus the line "<raiser> raises. You're on the <SB or BB>." Spec: doit/TASK-5.5/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (auto-accepted) | The raiser is one uniform draw from the allowed raisers: 1/4 each early, 1/3 each HJ/CO/BTN for SB, 1/4 each HJ/CO/BTN/SB for BB | yes | Same as TASK-5.3 and 5.4 | Weight the pick by chart open frequency or steal rates in `blindDefenceStory` |
| Q-2 (auto-accepted) | One locked TASK-5.8 assertion in `advanced-card.test.ts` was re-pinned. The "No prior action yet" error no longer exists, so `BB blind-defence` without a random source now expects "A random source is needed for BB blind-defence". The test was renamed and its check count is unchanged. TASK-5.8 was unlocked for this | yes | The old branch became dead code | Revert the test and restore the throw |
| A-1 | Signature unchanged: `priorActionFor(spot, random?)`. A blind spot without `random` throws RangeError like the other generated stories | yes | One entry point for TASK-5.7 | — |
| A-2 | Private helper in `advanced-card.ts`. The early raisers come from `EARLY_RAISERS`, the classifier's own list. No new exports | yes | One source of truth | — |
| A-3/A-6 | No layout-sweep change and no new e2e. The routed screen is unchanged and still deals unopened cards (D-1). The AC#5 check is done in happy-dom | yes | Lean CI rule | Add a fixture-page e2e state |
| A-4/A-5 | "10,000 prior actions" means 10,000 per spot, run in the normal suite with fixed seeds 71–78 | yes | Strictest reading | — |
| A-7/D-6 | Three "unbuilt" lists (raise, reraise and limpers rules tests) were re-pinned to non-blind seats in blind spots, which throw "Not a drillable spot". Counts are 3, 3 and 4 as before | yes | Keeps the checks pointing at a real error path | — |

## Clarifications and decisions
- Q-1 and Q-2: auto-accepted recommendations, listed above.
- D-1: the routed `#/advanced` drill is untouched and still deals only unopened cards. TASK-5.7 will wire the other situations in.
- D-5: the `No prior action yet` throw is removed. `priorActionFor` now uses an exhaustive `switch` with no trailing throw.

## What was built
- `src/core/deal/advanced-card.ts`: new private `blindDefenceStory(random, before, raisers)`, which makes one `random.pick` over the allowed raisers and folds the rest. `priorActionFor` checks the random source for every non-unopened situation, then dispatches through an exhaustive `switch`. Other situations produce the same output and draws as before.
- New tests: `src/core/deal/advanced-card.blind-defence.test.ts` (acceptance, AC#1–4), `src/core/deal/advanced-card-blind-defence-rules.test.ts` (unit) and `src/ui/AdvancedDrill.blind-defence.test.tsx` (AC#5, 50 + 50 rendered cards).
- Re-pinned tests: `advanced-card.test.ts`, `advanced-card-raise-rules.test.ts`, `advanced-card-reraise-rules.test.ts` and `advanced-card-limpers-rules.test.ts`.
- `README.md`: the Advanced drill paragraph now covers blind-defence stories.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 to 03 | AC#1–3 | Acceptance test, then holdout with 20,000 draws per spot | PASS | One raiser in the allowed set, folds elsewhere, and every raiser seen. Shares are within 2 points of uniform |
| SPEC-04 | AC#4 | Classifier round-trip per card | PASS | Round-trip holds for all generated stories and all 4 spots |
| SPEC-05 | AC#5 | happy-dom render, holdout of 400 cards | PASS | One raise marker on the raiser's seat, exact line text |
| SPEC-06 to 10 | Unit | Error paths, draw order, one-draw, ±15% tally, all 47 spots classify back | PASS | The 43 non-blind spots match the base commit's draws |
| SPEC-11, 12 | DoD | lint, typecheck, coverage, layout sweep | PASS | Lint and typecheck clean; 99.63% line coverage; no e2e changes |

- `npm test && npm run e2e`: 285 unit tests passed in 70 files, and 132 Playwright tests passed with 22 skipped (pre-existing) and 0 failed. Gates ran twice (build and fix) and both passed. The diff is 381 lines against a budget of 420, across 9 files.
- Judge round 1: PASS, with no failures to fix. The test-integrity check passed, and `expect()` counts are unchanged in all four re-pinned files.

## Review
Round 1 code review: no findings. Security review was skipped because the change is a pure core module plus tests and README.

### Non-blocking review notes (deliberately not fixed)
None from reviewers. Judge LOW J-1-01 is bookkeeping, covered under "Not tracked" below.

## How to try it
`npm test` (the new tests are `advanced-card*.blind-defence*` and `AdvancedDrill.blind-defence`). The routed drill still shows unopened cards only. Blind-defence cards will appear once TASK-5.7 deals them.

## Run metrics
Questions: 2 (auto-accepted) · assumptions logged: 7 plus decisions · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 381 in 9 files.

## Known limitations and follow-ups
- Blind-defence cards are not reachable from the routed drill yet. That is existing scope of TASK-5.7 (deal Advanced cards from unlocked levels), so no new task is needed.
- Nothing else is tracked.

### Not tracked (infra, below the value bar)
- [infra] TASK-5.8 `state.json` `relock_pending` lists `advanced-card.test.ts` twice (judge J-1-01). It is doit bookkeeping with no behaviour impact and no plausible failure.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs, failures or slowdowns.
