File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-1.15 - Keep-the-10000-story-raise-test-inside-CIs-time-limit.md

Task TASK-1.15 - Keep the 10,000-story raise test inside CI's time limit
==================================================

Status: ○ To Do
Ordinal: 108000
Created: 2026-12-06 22:47 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-1 - Trust every answer to the chart
References: doc-35

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 11 total):
└─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │  │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
      └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
         ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
         ├─ TASK-1.10 - Name every seat with its seat group [completed]
         │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
         ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
         │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
         │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
         └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)

Description:
--------------------------------------------------
Main CI run 47711748297 (e4db672) failed once: src/core/deal/advanced-card.raise.test.ts '10,000 prior actions per raise spot...' took 5623 ms under coverage, past vitest's 5000 ms default; the re-run passed. The test is locked by TASK-5.2. Fix the timing without weakening any assertion or lowering the 10,000-per-spot count (e.g. a per-test timeout, or a faster check).

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given main CI's unit job with coverage, When the TASK-5.2 raise acceptance tests run, Then none can exceed its time limit at the current 10,000-stories-per-spot count (a per-test timeout with at least 3x headroom over the slowest CI time seen, or a faster implementation)
- [ ] #2 Given the change, When the test file is diffed, Then no assertion is removed or loosened and the draw counts are unchanged (unlock under TASK-5.2 with a reason)

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

