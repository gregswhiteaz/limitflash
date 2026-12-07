---
id: doc-48
title: 'TASK-1.16: Keep the answer-record grading sweep inside CI''s time limit'
type: other
created_date: '2026-12-07T03:35:00Z'
updated_date: '2026-12-07T03:35:00Z'
---
# TASK-1.16: Keep the answer-record grading sweep inside CI's time limit

Status: Done (AC#3 pending main CI after merge) · Completed: 2026-12-06 · Epic: TASK-1 · Milestone: m-1 · Branch: doit/TASK-1.16

## What was asked
Main CI run 47742207036 timed out the answer-record grading sweep at vitest's 5,000 ms default under coverage. It took 1,933 ms on re-run. Give it and the 100-card raise test a 30_000 ms timeout, with no assertion loosened. Spec: doit/TASK-1.16/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | 30,000 ms for both tests | yes | Task text, TASK-1.15 precedent | Change the literal |
| A-2 | Comment on the line above each `it`, citing run 47742207036 | yes | AC#1 | Edit the comment |

## What was built
- `src/core/record/answer-record-rules.test.ts`: comment plus `}, 30_000);` on the grading sweep.
- `src/ui/AdvancedDrill.raise.test.tsx`: comment plus `}, 30_000);` on the 50 raise / 50 raise-and-calls test. The file was locked by TASK-5.2, and the orchestrator unlocked it for this edit only.
- No assertions, loop bounds or inputs changed, and the test count is the same.

## How it was verified
Gates passed on both runs (build-1, fix-2). Judge round 1 was PASS. The diff is 2 files with a comment and a closer change in each. AC#3 (main CI green) is checked by the orchestrator after merge.

## Review
Round 1 was clean. The security review was skipped because the change is test-only.

### Non-blocking review notes
None.

## Run metrics
0 questions · 0 assumptions logged · 1 review round · 1 judge round · 2 gate runs · 0 escalations · 6 changed lines.

## Known limitations and follow-ups
None.

## Lessons for the factory
None.
