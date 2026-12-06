File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-1.13 - Keep-the-coverage-tooling-probe-independent-of-app-size.md

Task TASK-1.13 - Keep the coverage tooling probe independent of app size
==================================================

Status: ○ To Do
Priority: High
Type: task
Ordinal: 104000
Created: 2026-12-06 07:54 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-0
Parent: TASK-1 - Trust every answer to the chart
References: doc-10

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 2 total):
└─ TASK-2.1 - Open Home and start a Basic drill [completed]
   └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]

Description:
--------------------------------------------------
Why: TASK-2.1 made the tooling sandbox copy all of src/ui. tests/tooling/coverage.test.ts's 'overall below 70%' probe computes (50 + X)/(170 + X) with X = covered src/ui lines, so it stops failing (and the tooling test goes red without a real regression) once covered UI code passes ~230 lines — TASK-4.1/6.1 will get there. Found in TASK-2.1 review round 2 (MINOR, infra, would plausibly cause red Tooling).

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the tooling sandbox copies all of src/ui, When the 'overall below 70%' coverage probe runs, Then it fails the 70% overall threshold regardless of how many covered src/ui lines exist (the probe's uncovered code is sized relative to the app or large enough with a stated margin, and its comments are accurate)
- [ ] #2 Given the probe change, When npm run test:tooling runs locally and in the Tooling workflow, Then all tooling tests pass and no assertion is weakened

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

