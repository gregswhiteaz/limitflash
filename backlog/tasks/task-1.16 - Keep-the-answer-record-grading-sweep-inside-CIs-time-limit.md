---
id: TASK-1.16
title: Keep the answer-record grading sweep inside CI's time limit
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T03:31:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies: []
documentation:
  - doc-48
parent_task_id: TASK-1
priority: high
ordinal: 109000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Main CI run 47742207036 (merge of TASK-3.2, head 1078033) failed: src/core/record/answer-record-rules.test.ts > 'grades every Basic and Advanced answer exactly as gradeBasic and gradeAdvanced' timed out at vitest's default 5,000 ms under coverage; the re-run passed in 1,933 ms. The same run shows src/ui/AdvancedDrill.raise.test.tsx '50 raise and 50 raise-and-calls cards…' at 846 ms, also on the default timeout. Same fix as TASK-1.15: a bare 30_000 timeout on each heavy it, with no assertion loosened.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the exhaustive grading test in answer-record-rules.test.ts and the 100-card test in AdvancedDrill.raise.test.tsx, When they run under coverage on CI, Then each has a 30_000 ms timeout written as a bare '}, 30_000);' closer and a comment citing the CI timings (run 47742207036)
- [x] #2 Given the changed test files, When compared with main, Then no assertion, loop bound or input set is removed or reduced, and the test count is unchanged
- [x] #3 Given the change is merged, When main's CI runs, Then the Unit tests with coverage job passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Bare 30_000 timeouts + run-id comments on the two heavy its
2. npm test; merge; watch main CI

Full spec: doit/TASK-1.16/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: bare 30_000 timeouts + run-id comments on the two heavy its; gate PASS

AC#3 proven: main CI run 47743452742 green on 6cf42c1.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a bare 30_000 ms timeout and a comment citing CI run 47742207036 to the answer-record grading sweep and the AdvancedDrill 100-card raise test. No assertion, loop or input changed. Gates and judge r1 passed, and review was clean. Assumptions to review: A-1 (30 s), A-2 (comment wording). AC#3 (main CI green) is checked after merge. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
