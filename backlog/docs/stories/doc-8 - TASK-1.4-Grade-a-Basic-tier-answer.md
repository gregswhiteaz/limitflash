---
id: doc-8
title: 'TASK-1.4: Grade a Basic tier answer'
type: other
created_date: '2026-12-06T07:12:00Z'
updated_date: '2026-12-06T07:12:00Z'
---
# TASK-1.4: Grade a Basic tier answer

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-0 · Requirements: REQ-004.7, REQ-007.1-.4 · Branch: doit/TASK-1.4

## What was asked
Add pure logic that (a) finds the "boundary hands" (hand classes borderline in at least one of the 11 tier-setting spots, REQ-004.7) and (b) grades a Basic tier pick against the hand's chart-derived tier (REQ-007): Correct for an exact match, Acceptable only for a one-step miss on a boundary hand, otherwise Wrong, and Major when two or more tiers off. Chart v1 must give exactly 20 boundary hands matching a golden list (JJ, 88, K8o in; AA, 72o out). Spec: doit/TASK-1.4/spec.md.

## Assumptions made without asking — please review
Autopilot run: no questions asked, no ask items. All assumptions are reversible.
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Boundary hands and Basic grading live in a new `src/core/grade/grade.ts`, which TASK-1.8 will extend | yes | `src/core/**` has the pure-module lint boundary and 90% coverage threshold; matches the one-folder-per-concept layout; avoids touching finished `tier.ts` | Move boundary logic to `src/core/tier/boundary.ts` and grading to `grade/basic.ts` |
| A-2 | Grade ids are lowercase `'correct' \| 'acceptable' \| 'wrong'` plus boolean `major`; `Grade` is a discriminated union so only `wrong` can be `major: true` | yes | Task note fixes the shape; lowercase matches `Tier`/`ChartAction`; encodes "Correct/Acceptable are never Major" at compile time | Use a plain `{grade, major}` interface |
| A-3 | `isBoundaryHand`, `boundaryHands`, `gradeBasic` take the chart as an optional last parameter defaulting to `FULL_RING_CHART` | yes | Same convention as `tierOf`/`computeTiers`; lets tests use synthetic charts | Separate pure and bundled-wrapper functions |
| A-4 | The 20-hand golden list is a literal array in the acceptance test, derived independently with `awk` from `full-ring.expected.tsv` | yes | Short enough to review inline; independent of the implementation | A `full-ring.boundary.tsv` data file |
| A-5 | `gradeBasic` throws `RangeError('Unknown tier <pick>')` for a pick not in `TIERS`; unknown hand class propagates the chart reader's `RangeError` | yes | `indexOf` would return -1 and silently give a wrong distance; same error style as `chartCell` | Return `wrong` for an unknown pick |
| A-6 | The unit test copies the small `chartWith` synthetic-chart helper from `tier-rules.test.ts` | yes | Extracting a shared helper would modify finished TASK-1.3 tests | Shared `src/core/chart/test-chart.ts` helper |
| A-7 | No README change | yes | No command, setting or user-visible behaviour changed; README already lists grading as pure logic in `src/core/` | Add a "Grading" README section |

## Clarifications and decisions
No questions (Q) were asked. Timed-out cards (REQ-008) were deliberately left to the card-timer stories; no Time-out helper was added. The boundary-hand definition was checked against REQ-004.7 (any tier-setting spot only) and grading against REQ-007.1-.4.

## What was built
Created (no existing files modified, no new dependencies):
- `src/core/grade/grade.ts` (48 lines, pure) — `GradeLevel`, `Grade`, `isBoundaryHand(hand, chart?)`, `boundaryHands(chart?)`, `gradeBasic(hand, pick, chart?)`.
- `src/core/grade/grade.test.ts` — acceptance tests SPEC-01..07, including the golden 20-hand list and an exhaustive 169 x 5 loop.
- `src/core/grade/grade-rules.test.ts` — unit tests SPEC-08..11 (tier-setting spots only, synthetic charts, chart parameter, errors).

How it works: a hand is a boundary hand if any of the 11 `TIER_SETTING_SPOTS` (imported from `tier.ts`, not restated) reads borderline for it via `chartCell`. `gradeBasic` takes the hand's tier from `tierOf` and the step distance from `TIERS` order (strongest first). Distance 0 is Correct; distance 1 on a boundary hand is Acceptable; everything else is Wrong, Major when distance is 2 or more. An unknown tier is rejected before any chart lookup. Chart v1 yields 20 boundary hands (1 Premium, 5 Strong, 6 Playable, 7 Speculative, 1 Trash).

```ts
gradeBasic('JJ', 'strong')   // { grade: 'acceptable', major: false }
gradeBasic('AA', 'playable') // { grade: 'wrong', major: true }
```

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Acceptance: exactly the 20 golden boundary hands | pass | exact `toEqual` plus per-hand check for all 169; judge's independent awk gives the same 20 |
| SPEC-02..06 | AC#2-6 | Acceptance: AA Premium Correct; JJ Strong and K8o Speculative Acceptable; AA Strong Wrong not Major; AA/JJ Playable Wrong and Major | pass | exact grade objects asserted |
| SPEC-07 | AC#7 | Acceptance: 845-case exhaustive loop | pass | one Correct per hand; Acceptable only at distance 1 on boundary hands; Major iff distance >= 2 |
| SPEC-08..10 | AC#1, 4, 5 | Unit: non-tier-setting borderline cells give no boundary status; each of the 11 spots alone counts and the other 41 do not; chart parameter honoured | pass | synthetic charts |
| SPEC-11 | AC#7 | Unit: unknown hand or tier throws RangeError (class and message) | pass | |
| SPEC-12 | DoD#1-3 | `npm run lint && npm run typecheck && npm test` | pass | 43 tests in 9 files (32 existing + 11 new), 100% line coverage; CI run 47621317697 success on build commit 15c7200 |
| SPEC-13 | DoD#4-8 | No out-of-scope files changed, no network APIs in `src/core/grade`, `npm run e2e` | pass | 24 e2e passed, grep no matches |

Gates: build-1 and fix-2 both PASS (216 changed lines; budget was 3 files, 360 lines). Judge round 1: PASS. Test-integrity check clean. The judge also ran mutations in a scratch copy: scanning all 52 spots instead of 11 failed SPEC-01/07/08/09; "distance 1 always Acceptable" failed SPEC-05/07/08/10. Its holdout checks also confirmed the unknown-tier check runs before the hand lookup. No item failed at any point (all item_failures 0, sendbacks 0).

## Review
Round 1: code and security reviewers found nothing blocking. Security: pure synchronous module, no I/O or dependencies, fixed work per call, bad inputs fail closed with RangeError.

### Non-blocking review notes (deliberately not fixed)
- MINOR: `grade-rules.test.ts:86` — no test pins that the unknown-tier check runs before the chart lookup (SPEC-11 cases never combine an unknown hand and an unknown tier). The judge's holdout did confirm the actual order is correct. Suggested test: `gradeBasic('XYz', 'gold' as Tier)` throws `Unknown tier gold`.
- NIT: `grade.ts:34` — single-letter `p` for the pick's tier index; rename to `pickIndex`.

## How to try it
```
npm test -- src/core/grade
npm run lint && npm run typecheck && npm test && npm run e2e
```

## Run metrics
Questions 0 · assumptions logged 7 (A-1..A-7) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 216 (3 files created).

## Known limitations and follow-ups
- [trainer] Pin the "unknown tier is rejected before any hand lookup" order with a test (`gradeBasic('XYz', 'gold' as Tier)` throws `Unknown tier gold`); owner: TASK-1.8, which extends `grade.ts` and its tests (or an AC on it).
- [trainer] Rename `p` to `pickIndex` in `src/core/grade/grade.ts` when TASK-1.8 next edits that file (NIT, optional).
- Out of scope by design: Advanced grading (TASK-1.8), Time-out grading (REQ-008, card timer stories), answer record (TASK-1.9), feedback and accuracy.

Not tracked (infra, below the value bar): none identified; no infra issues occurred in this run.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs, failures or escalations. The one gap (unpinned check order) was caught by the code reviewer, and the judge's holdout covered it.
