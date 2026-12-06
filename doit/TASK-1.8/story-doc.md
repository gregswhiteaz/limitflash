# TASK-1.8: Grade an Advanced answer with Major mistakes flagged

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-005.3, REQ-006.1–006.6 · Branch: doit/TASK-1.8

## What was asked
Add a pure function that grades an Advanced answer against the chart cell. Correct is the cell's action, with call or fold read as Check in BB limpers. Acceptable is a borderline cell's alternative. Anything else is Wrong. A Wrong answer is Major when it is Fold against a raise cell, or Call or Raise with a Trash hand. A Check is never Major. There is no UI. Spec: doit/TASK-1.8/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `gradeAdvanced` lives in `src/core/grade/grade.ts` beside `gradeBasic`, with new test files | yes | TASK-1.4 planned to extend grade.ts; one `Grade` source | Move to `grade/advanced.ts` |
| A-2 | Signature `gradeAdvanced(spot, hand, answer, chart = FULL_RING_CHART): Grade` | yes | Same convention as `gradeBasic`; synthetic charts go in through `chart` | Take a cell and a tier |
| A-3 | An answer that is not in `legalAnswers(spot)` throws `RangeError` (echo capped at 20 chars), before any chart lookup | yes | The UI offers only legal answers, so this is a programming error. Grading it Wrong would hide bugs | Grade as Wrong |
| A-4 | Any spot in the chart is graded, including the 5 non-drillable ones. A missing spot or unknown hand propagates `chartCell`'s `RangeError` | yes | Same as TASK-1.7 A-2 | Throw outside `DRILLABLE_SPOTS` |
| A-5 | "Cell's action is raise" reads the raw chart action | yes | Equivalent to the mapped answer in every chart | none needed |
| A-6 | The synthetic chart is a copy of `FULL_RING_CHART` with one cell replaced, built in the test | yes | Six lines; no shared helper | Shared helper file |
| A-7 | TASK-1.4 tidy-ups done here: `p` renamed `pickIndex`, shared `echo` helper, new test that `gradeBasic` rejects an unknown tier | yes | Recorded in the task's notes; tiny | Leave for later |
| A-8 | No README change | yes | Nothing user-visible changes | Add a line |

## Clarifications and decisions
No questions were asked (autopilot). The orchestrator accepted A-1..A-8 (qa.md).

## What was built
- `src/core/grade/grade.ts`: new `gradeAdvanced`, a private `echo` helper shared by both error messages, and the `pickIndex` rename (no behaviour change).
- `src/core/grade/grade-advanced.test.ts` (new): acceptance tests SPEC-01..08, including a property test over all 23,660 drillable spot, hand and legal-answer combinations.
- `src/core/grade/grade-advanced-rules.test.ts` (new): SPEC-09 and SPEC-10 (illegal answers, rules on synthetic cells).
- `src/core/grade/grade-rules.test.ts`: SPEC-11, unknown tier rejected before hand lookup.
- No new dependency, UI, config or README change. Consumers are TASK-1.9 (answer record) and TASK-5.10/6.x (UI).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | Correct, Acceptable, Wrong, both Major rules, BB limpers Check | Acceptance tests | Pass | judge round 1 |
| SPEC-07 | Whole chart | Property test, expected answers derived from the cell | Pass | judge oracle built from the TSV files matched all 23,660 gradings |
| SPEC-08, 10 | Trash rule excludes Check; synthetic cells | Tests | Pass | mutants caught |
| SPEC-09, 11 | Illegal input and unknown tier | Unit tests | Pass | judge |
| SPEC-12, 13 | Gates, coverage, no UI change | 4 gate runs | Pass | gates/*.json; CI run 47641000580 |

- Judge round 1: PASS 13/13, and every mutant was caught.
- Judge note: the spec predicted that the "Trash includes Check" mutant fails SPEC-07 and SPEC-08. Only SPEC-08 fails, because chart v1 has no Trash raise cell in BB limpers.

## Review
- Round 1, MAJOR (SPEC-07 test strength): the property test took its expected Correct answer from `gradeAdvanced`, so a swap mutant could pass. The test was unlocked (strengthen only) and now derives the expected answers from the cell. The swap mutant now fails.
- Round 2: no blocking findings. Security review: none in either round.

### Non-blocking review notes (deliberately not fixed)
- J-1-01 (MINOR/LOW): the non-drillable spot case in `grade-advanced-rules.test.ts:56` asserts only `toHaveProperty('grade')`. The judge verified the behaviour itself.

## How to try it
`npm test -- src/core/grade`

## Run metrics
Questions 0 · assumptions 8 · review rounds 2 · judge rounds 1 · gate runs 4 · escalations 0 · sendbacks 0.

## Known limitations and follow-ups
- [trainer] Tighten the non-drillable spot test at `grade-advanced-rules.test.ts:56` to assert the actual grade (level and major) against the expected cell. At present a wrong grade for non-drillable spots would not fail any test. Owner: TASK-1.8 (reopen as a small AC) or TASK-1.9.

## Lessons for the factory (proposals — not applied)
- Spec writers should dry-run the predicted mutant outcomes. The "Trash includes Check fails SPEC-07 and SPEC-08" claim was wrong: only SPEC-08 fails, because the bundled chart has no such cell.
- Property tests must compute their expected value independently of the code under test. This caused review round 1's MAJOR. Add this to the test-writer checklist.

## Orchestrator triage (Step 6a)
- J-1-01 (non-drillable spot test asserts only `grade` exists) is **not tracked, below the value bar**. Those 5 spots are never dealt, so no user can see a wrong grade there. The test does what it claims (A-4: grading them does not throw), and the judge verified the actual grades.
