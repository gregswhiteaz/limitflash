File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-1.16 - Keep-the-answer-record-grading-sweep-inside-CIs-time-limit.md

Task TASK-1.16 - Keep the answer-record grading sweep inside CI's time limit
==================================================

Status: ○ To Do
Priority: High
Ordinal: 109000
Created: 2026-12-07 03:31 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-1 - Trust every answer to the chart

Description:
--------------------------------------------------
Main CI run 47742207036 (merge of TASK-3.2, head 1078033) failed: src/core/record/answer-record-rules.test.ts > 'grades every Basic and Advanced answer exactly as gradeBasic and gradeAdvanced' timed out at vitest's default 5,000 ms under coverage; the re-run passed in 1,933 ms. The same run shows src/ui/AdvancedDrill.raise.test.tsx '50 raise and 50 raise-and-calls cards…' at 846 ms, also on the default timeout. Same fix as TASK-1.15: a bare 30_000 timeout on each heavy it, with no assertion loosened.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the exhaustive grading test in answer-record-rules.test.ts and the 100-card test in AdvancedDrill.raise.test.tsx, When they run under coverage on CI, Then each has a 30_000 ms timeout written as a bare '}, 30_000);' closer and a comment citing the CI timings (run 47742207036)
- [ ] #2 Given the changed test files, When compared with main, Then no assertion, loop bound or input set is removed or reduced, and the test count is unchanged
- [ ] #3 Given the change is merged, When main's CI runs, Then the Unit tests with coverage job passes

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

