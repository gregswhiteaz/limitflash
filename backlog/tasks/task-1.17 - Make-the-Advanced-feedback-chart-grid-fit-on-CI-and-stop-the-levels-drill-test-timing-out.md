---
id: TASK-1.17
title: >-
  Make the Advanced feedback chart grid fit on CI and stop the levels drill test
  timing out
status: To Do
assignee: []
created_date: '2026-12-07T13:45:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.4
references:
  - doc-71
parent_task_id: TASK-1
priority: high
ordinal: 113000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Main CI run 47833144747 went red after TASK-6.4 merged.
1) e2e/layout-sweep.spec.ts state 'Advanced drill feedback with chart grid, deck progress, End deck and level 6 unlocked, longest line' fails in all 6 projects on the Linux CI runner: scrollHeight 673 > clientHeight 667 (the TASK-6.4 spec measured 643 on macOS fonts). The tallest Advanced feedback must fit 375x667 on CI fonts too (REQ-047.3).
2) src/ui/AdvancedDrill.levels.test.tsx (locked, TASK-5.6) 'the drill screen deals 50 unopened cards on a fresh install and limpers cards once 45 of the last 50 level-1 answers are Correct' timed out at the default 5000 ms on CI. It renders 50+ drill screens; it needs the project's 30_000 timeout for heavy loops. No assertion may be weakened.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given the CI runner (Linux, Playwright container), When the layout sweep runs the tallest Advanced feedback state with the chart grid, deck progress, End deck and the level 6 notice, Then it fits 375x667 with no vertical scroll in Chromium and WebKit, with at least 8 px to spare measured on CI
- [ ] #2 Given the TASK-6.4 chart-grid feedback, When it is shown after the fix, Then the grid still has 169 cells with the hand's cell outlined and named '…, your hand', and every other TASK-6.4 acceptance test passes unchanged
- [ ] #3 Given src/ui/AdvancedDrill.levels.test.tsx, When it runs on CI, Then its 50-card loop test ends with the bare 30_000 timeout and passes, with every assertion unchanged
- [ ] #4 Given main after this story merges, When CI runs, Then every job is green
<!-- AC:END -->
