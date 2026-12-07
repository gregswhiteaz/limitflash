---
id: TASK-1.18
title: Make the coverage-threshold tooling test finish within its time limit
status: To Do
assignee: []
created_date: '2026-12-07T21:35:00Z'
labels:
  - follow-up
  - dream-limit-flash
  - infra
milestone: m-1
dependencies: []
parent_task_id: TASK-1
priority: high
ordinal: 115000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Main's Tooling workflow has been red since the scheduled run 47888184843 (2026-12-07 18:14 UTC, ea9a281) and again on push run 47917635125 (37f1aae) and branch runs 47914560864 / 47922099135: tests/tooling/coverage.test.ts 'npm test enforces 90% lines in src/core and 70% overall' times out at TOOLING_TIMEOUT_MS (180 s). It runs the full app npm test three times in a sandbox, with probe modules sized from APP_LINES, so its run time grows with every story. Test/timing problem, not a product bug: make the check reliable without weakening any assertion (keep all three threshold cases and their exit-code/output checks).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given the Tooling workflow runs on main, When tests/tooling/coverage.test.ts runs, Then it passes within its timeout on the CI runner with margin (run time recorded)
- [ ] #2 Given the three threshold cases (src/core below 90%, overall below 70%, both met), When the test runs, Then each still asserts the same exit code and output as before; no assertion is dropped or loosened
- [ ] #3 Given the app keeps growing, When stories add source files and tests, Then the test's run time no longer scales with the size of the app's own test suite
<!-- AC:END -->
