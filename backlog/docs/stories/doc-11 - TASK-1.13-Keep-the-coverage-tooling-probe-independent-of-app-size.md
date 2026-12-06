---
id: doc-11
title: 'TASK-1.13: Keep the coverage tooling probe independent of app size'
type: other
created_date: '2026-12-06T08:05:00Z'
updated_date: '2026-12-06T08:05:00Z'
---
# TASK-1.13: Keep the coverage tooling probe independent of app size

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-0 · Requirements: n/a (infra follow-up from TASK-2.1 review round 2) · Branch: doit/TASK-1.13

## What was asked
`tests/tooling/coverage.test.ts` runs `npm test` in a sandbox that copies all of `src/ui`. Its "overall below 70%" probe used fixed-size fixtures, so it would stop failing, and the Tooling workflow would go red with no real regression, once covered app UI code passed about 230 lines. AC#1: the probe fails the 70% threshold whatever the app size, and its comments are accurate. AC#2: all tooling tests pass and no assertion is weakened. Spec: doit/TASK-1.13/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Fixtures scale with `APP_LINES`, the physical line count of non-test `src/ui/**/*.{ts,tsx}`. A fixed large constant is not used | yes | A constant only moves the cliff. Physical lines are an upper bound on the coverage lines the app can add | Use `module(400)` with a stated limit |
| A-2 | `UI_FILLER` is 40 + 2·APP_LINES functions, all called. `gap.ts` is 80 + 3·APP_LINES functions, none called | yes | Worst-case overall is at least 80% for the coreLow and met probes and under 46% for the overallLow probe, at any app size | Use other multipliers |
| A-3 | "Keep the check count" means the same 18 tooling tests and 10 `expect` calls. No guard assertion on `APP_LINES` was added | yes | The brief says to keep the count. If `APP_LINES` were 0, the sizes would fall back to today's 40 and 80, and those still pass | Add `expect(APP_LINES).toBeGreaterThan(0)` |

## Clarifications and decisions
No questions were asked (autopilot). D-1: the app's size comes from the physical lines of `REPO_ROOT/src/ui`, read at module load. This avoids an extra baseline run and CLI overrides, so the test still exercises the real config. D-2: both the filler and the gap scale. The filler keeps the coreLow and met probes safe if app coverage drops. The gap keeps overallLow safe if covered app code grows.

## What was built
Only `tests/tooling/coverage.test.ts` changed (31 changed lines, 1 file). It adds `APP_LINES`, then `FILLER_FUNCTIONS = 40 + 2A` and `GAP_FUNCTIONS = 80 + 3A`. The margin comments now state the real bounds: coreLow and met at least 80%, overallLow under 46%, for any app size and coverage. With A = 87 today the fixtures are 214 and 341 functions. All 10 `expect` calls are byte-identical and in order, and the single `it` keeps its name and timeout. No config, sandbox, workflow or dependency changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Tooling test, plus Judge run with a temporary covered 1000-function `src/ui` module | PASS | Stays green. With the gap reverted to `module(80)` it fails |
| SPEC-02 | AC#1 | Tooling test, plus Judge run with a temporary uncovered 1000-function module | PASS | Stays green. With the filler reverted to the old size it fails. Nested-directory variants also pass |
| SPEC-03 | AC#1 | Code review of comments against spec section 5 | PASS | Code review round 1, no findings |
| SPEC-04 | AC#2 | `npm run test:tooling` (18 passed), `npm test` (58 passed), lint, typecheck, diff of `expect` lines | PASS | Gate fix-2 PASS. CI run 47625711477 and Tooling run 47625711625 on 636156b both succeeded |

Runtime of the coverage test: median 1505 ms before and about 1526 ms after (+1.4%, within the +10% budget). Judge round 1 PASS with no failures.

## Review
Round 1: code and security reviewers found nothing, so there were no blocking findings.

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm run test:tooling -- tests/tooling/coverage.test.ts`, or `npm run test:tooling` for all 18 tests.

## Run metrics
Questions 0 · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 31.

## Known limitations and follow-ups
No follow-ups. Fixture size grows with the app (about 6000 and 9000 functions at 3000 `src/ui` lines). That is generated text only, and the runtime was not measured at that size. No real failure was found, so under the no-follow-up-of-a-follow-up rule nothing becomes a task.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
