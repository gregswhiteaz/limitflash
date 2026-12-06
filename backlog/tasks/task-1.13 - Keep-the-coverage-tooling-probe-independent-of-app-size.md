---
id: TASK-1.13
title: Keep the coverage tooling probe independent of app size
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T07:54:00Z'
updated_date: '2026-12-06T07:59:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-2.1
references:
  - doc-10
parent_task_id: TASK-1
priority: high
type: task
ordinal: 104000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: TASK-2.1 made the tooling sandbox copy all of src/ui. tests/tooling/coverage.test.ts's 'overall below 70%' probe computes (50 + X)/(170 + X) with X = covered src/ui lines, so it stops failing (and the tooling test goes red without a real regression) once covered UI code passes ~230 lines — TASK-4.1/6.1 will get there. Found in TASK-2.1 review round 2 (MINOR, infra, would plausibly cause red Tooling).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given the tooling sandbox copies all of src/ui, When the 'overall below 70%' coverage probe runs, Then it fails the 70% overall threshold regardless of how many covered src/ui lines exist (the probe's uncovered code is sized relative to the app or large enough with a stated margin, and its comments are accurate)
- [ ] #2 Given the probe change, When npm run test:tooling runs locally and in the Tooling workflow, Then all tooling tests pass and no assertion is weakened
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. APP_LINES = physical non-test src/ui ts/tsx lines
2. Scale UI_FILLER and gap fixtures by APP_LINES; assertions byte-identical; comments to proven bounds
3. Unlock/re-lock under TASK-1.1 (orchestrator)

Full spec: doit/TASK-1.13/spec.md
<!-- SECTION:PLAN:END -->
