---
id: doc-19
title: 'TASK-1.11: Compute accuracy with its Acceptable count'
type: other
created_date: '2026-12-06T10:45:00Z'
updated_date: '2026-12-06T10:45:00Z'
---
# TASK-1.11: Compute accuracy with its Acceptable count

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-009 · Branch: doit/TASK-1.11

## What was asked
One pure accuracy computation for the whole app: (Correct + Acceptable) / answered cards, shown as a one-decimal percentage with the Acceptable count beside it. A time-out counts as an answered Wrong card. Zero answered cards shows "—". No UI. The deck summary (TASK-7.4) and Progress/rank (TASK-9.x) use it later. Spec: doit/TASK-1.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | New module `src/core/accuracy/accuracy.ts` with `accuracy.test.ts` and `accuracy-rules.test.ts` | yes | Matches the grade/tier/seat folder pattern; gets the core lint and coverage rules | Move into `grade.ts` |
| A-2 | Input is any iterable of `{grade, timedOut?}`. A `Grade` object fits, and so does a stored answer record if it names its fields `grade` and `timedOut` | yes | Callers pass stored records without mapping | Take counts instead |
| A-3 | `timedOut: true` counts as Wrong whatever `grade` says | yes | REQ-009.2 holds even if a caller passes a time-out with another grade | Trust `grade` only |
| A-4 | `ratio` is the unrounded (correct + acceptable) / answered, or `null` when nothing is answered | yes | Rank thresholds compare the raw ratio, so rounding never decides a rank | Use NaN or 0 |
| A-5 | Counts have no thousands separator ("1234 Acceptable") | yes | Windows are at most 200 cards | `toLocaleString()` |
| A-6 | Three formatters: `formatPercent`, `formatAcceptable`, and `formatAccuracy`, which joins them | yes | UI can style the two parts apart | Keep only one |
| A-7 | An unknown grade throws `RangeError('Unknown grade <value>')`, with the value cut to 20 characters plus `...` | yes | Fails closed, like `gradeBasic` | Count it as Wrong, or skip it |
| A-8 | No README change | yes | Nothing a user or developer runs changes | Add a line under "Pure modules" |

## Clarifications and decisions
- Q-1 (auto-accepted in autopilot, not a user decision): `formatAccuracy` joins as `"95.0% (1 Acceptable)"`, matching the `"UTG+1 (Early)"` label style.
- Q-2 (auto-accepted in autopilot, not a user decision): with zero answered cards `formatAccuracy` is `"— (0 Acceptable)"` and `formatPercent` alone is `"—"`. Both AC#4 and AC#5 hold literally.
- D-2: rounding uses exact integer arithmetic, not `toFixed` or `Math.round`. Those give 28.7% for 23/80 (should be 28.8%) and 50.2% for 201/400 (should be 50.3%).
- A note was added to TASK-1.9 about the record field names (`grade`, `timedOut`).

## What was built
`src/core/accuracy/accuracy.ts` (pure, imports only the `GradeLevel` type):
- `accuracyOf(answers)` returns `{answered, correct, acceptable, wrong, ratio}`.
- `formatPercent(acc)` returns "95.0%" or "—".
- `formatAcceptable(acc)` returns "1 Acceptable".
- `formatAccuracy(acc)` returns "95.0% (1 Acceptable)".

Tests: `accuracy.test.ts` (AC#1–5) and `accuracy-rules.test.ts` (rounding, raw ratio, input shapes, errors). 230 changed lines in 3 files (budget 260). No new dependency and no existing file touched.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1–5 | `accuracy.test.ts` (locked) | pass | Judge round 1 |
| SPEC-06..09 | rounding, ratio, input shapes, errors | `accuracy-rules.test.ts`; rounding checked against a BigInt reference for every a ≤ 400 | pass | Judge round 1 |
| SPEC-10, 11 | DoD (lint, typecheck, format, coverage, no network) | Gates | pass | `gates/fix-2.json` |

- `npm test`: 25 files, 106 tests pass. Coverage thresholds pass (100% lines). `npm run test:tooling`: 20 tests pass.
- Judge round 1: PASS, 11/11, no unproven AC or DoD. Its independent BigInt rounding check covered over 1M cases, and every mutant was caught.
- Gate runs: 2, both PASS (build, fix).

## Review
Round 1 had no blocking findings.

### Non-blocking review notes (deliberately not fixed)
- SPEC-07 test: the expected-false ratio lines would also pass with a null ratio. Other lines catch it.
- `String()` on an object or null-prototype grade throws TypeError, not RangeError (also judge J-1-02). It still fails closed, and JSON input can't produce it.
- A time-out with a corrupt grade counts as Wrong. This matches A-3.
- Judge J-1-01 (LOW): the echo of an exactly-20-character bad grade is not pinned by a test. The product is correct.

## How to try it
`npm test -- src/core/accuracy`

## Run metrics
Questions: 2 (auto-accepted) · assumptions: 8 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 230.

## Known limitations and follow-ups
- [trainer] TASK-1.9 must name its answer-record fields `grade` and `timedOut` (note already added there). Nothing new to create.

Not tracked (below the bar): the four non-blocking items above. None is a bug, a user-visible issue, or a test that can't fail for what it claims.

## Lessons for the factory (proposals — not applied)
- Autopilot took TASK-1.11 before TASK-1.8, which was listed first. Both were independent HIGH tasks, so there was no harm. If order matters, autopilot should say why it skipped the first listed task.
