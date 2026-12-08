---
id: doc-117
title: 'TASK-3.11: Answer lesson practice cards without a countdown'
type: other
created_date: '2026-12-08T12:06:00Z'
updated_date: '2026-12-08T12:06:00Z'
---
# TASK-3.11: Answer lesson practice cards without a countdown

Status: Done · Completed: 2026-12-08 · Epic: TASK-3 — Learn the chart · Milestone: m-2 · Requirements: dreams/limit-flash/requirements.md · Branch: doit/TASK-3.11

## What was asked
Lesson practice cards must have no countdown and no timeout, in all seven lessons. Basic drill timing must stay unchanged. Spec: doit/TASK-3.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Lessons 1, 3 and 5 stand in for all seven lessons. | Yes | All lessons share LessonPractice, so one code path is exercised. | Add the other lessons to the test loop. |
| A-2 | One e2e journey covers both AC#2 and AC#4. | Yes | A lesson 5 card left for 5 s is still answerable, and the next Basic drill shows "3 s left". | Split into two tests. |

## Clarifications and decisions
No questions asked.

## What was built
Tests only. No production code changed, because LessonPractice already never uses useDeckRun or useCountdown.
- src/ui/lesson-untimed.acceptance.test.tsx (jsdom): lesson 1 shows no countdown after 5 s; lesson 3 stores 5 records and none timed out.
- e2e/lesson-untimed.spec.ts (browser): a lesson 5 card left for 5 s is still answerable, and the next Basic drill shows "3 s left".

## How it was verified
| SPEC item | Verification | Result |
|---|---|---|
| SPEC-01..04 | The two locked acceptance tests above | Pass |
- Mutation check: wiring a countdown into useLessonRun fails both acceptance tests.
- Judge r1: PASS, including a real-browser holdout.
- Branch CI green.
- Security review skipped (no production code changed).

## Review
Round 1 found no blocking issues.

### Non-blocking review notes (deliberately not fixed)
- MINOR: jsdom has no positive control. The e2e test covers it.
- NIT (fixed inline): clock race in the final countdown assertion. The fix pauses the clock first.

## How to try it
`npm test` and the Playwright e2e suite (`e2e/lesson-untimed.spec.ts`).

## Run metrics
Questions 0 · assumptions 2 · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · changed lines about 220 across 2 test files.

## Known limitations and follow-ups
None.

Not tracked: a jsdom positive control (MINOR above). The e2e test already covers it.

## Lessons for the factory (proposals — not applied)
None. The run was smooth.
