---
id: doc-64
title: 'TASK-3.12: Keep lesson practice out of counted figures'
type: other
created_date: '2026-12-07T10:29:00Z'
updated_date: '2026-12-07T10:29:00Z'
---
# TASK-3.12: Keep lesson practice out of my accuracy, levels, mastery, rank and totals

Status: Done · Completed: 2026-12-07 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Branch: doit/TASK-3.12

## What was asked
Answers given during lesson practice must not count toward accuracy, levels, mastery, rank or the cards-answered total, but must still move the review schedule. Spec: doit/TASK-3.12/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The selector's input type widens to `{ mode?: string; retry?: boolean }` | yes | All current callers and fixtures compile unchanged | Make `mode: RecordMode` required and fix the TASK-7.5 fixtures |
| A-2 | The "cards-answered total" is asserted as `countedAnswers(history).length`; no total function exists yet | yes | The selector's output is what every total reads | Add a `cardsAnswered()` helper |
| A-3 | `level.ts` already skips non-Advanced/Focus modes, so lesson records were already out of level unlocks; left unchanged | yes | Avoids a redundant edit and a change to TASK-5.6 behaviour | Drop the mode check in level.ts |

## What was built
- `src/core/record/counted-answers.ts`: `isCounted` now drops `mode === 'lesson'` as well as retries.
- `src/core/record/counted-answers.test.ts`: re-pinned for the lesson rule.
- `src/storage/lesson-counted.acceptance.test.ts`: new acceptance tests for the four ACs.
- `README.md`: one sentence on the rule.

Mastery, rank and the cards-answered total belong to the TASK-9.x stories that consume the selector, so they are not built here. Review scheduling is unchanged and still sees lesson answers.

## How it was verified
Locked acceptance test (25 asserts) plus unit tests, all green at the gates (2 gate runs). Judge round 1: PASS 7/7.

## Review
No blocking findings. Security review skipped (pure logic).

### Non-blocking review notes (deliberately not fixed)
- MINOR / judge LOW (J-1-01): the AC#2 test cannot attribute its result to the selector, because `level.ts` also skips lesson mode. The judge showed it is still a real guard: it fails only if both rules are removed.

## Run metrics
Questions 0 · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0.

## Known limitations and follow-ups
- None needed. Mastery, rank and total wiring is owned by TASK-9.x.
- Not tracked: J-1-01 (test attribution), below the value bar.

## Lessons for the factory
None; the run was clean.
