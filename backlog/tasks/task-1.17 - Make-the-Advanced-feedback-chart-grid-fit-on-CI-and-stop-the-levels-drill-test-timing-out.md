---
id: TASK-1.17
title: >-
  Make the Advanced feedback chart grid fit on CI and stop the levels drill test
  timing out
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T13:45:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.4
references:
  - doc-71
documentation:
  - doc-72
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
- [x] #1 Given the CI runner (Linux, Playwright container), When the layout sweep runs the tallest Advanced feedback state with the chart grid, deck progress, End deck and the level 6 notice, Then it fits 375x667 with no vertical scroll in Chromium and WebKit, with at least 8 px to spare measured on CI
- [x] #2 Given the TASK-6.4 chart-grid feedback, When it is shown after the fix, Then the grid still has 169 cells with the hand's cell outlined and named '…, your hand', and every other TASK-6.4 acceptance test passes unchanged
- [x] #3 Given src/ui/AdvancedDrill.levels.test.tsx, When it runs on CI, Then its 50-card loop test ends with the bare 30_000 timeout and passes, with every assertion unchanged
- [x] #4 Given main after this story merges, When CI runs, Then every job is green
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Compact grid CSS: 13 px rows, 4 px top margin, 2 px caption gap (Q-1)
2. Sweep: ≥8 px spare check in the TASK-6.4 state (additive)
3. Levels test: bare 30_000 timeout (A-2 comment)
4. README 14→13 px; gates; push branch, prove on CI

Full spec: doit/TASK-1.17/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended). Lock owner of the levels test is TASK-5.7 (task text said 5.6); unlocked under TASK-5.7. CI-only items proven by the branch CI run.

Build: compact grid 13 px rows / 4 px / 2 px (Q-1), sweep spare check ≤659, levels test 30_000 timeout, README; gate PASS (local bottom 623.4).

Judge r1 PASS 6/6 SPEC; branch CI run 47835575963 green. AC#4 (main green after merge) to be ticked after main's run.

AC#4 proven: main CI run 47837314905 green (all jobs incl. deploy and deployed smoke).

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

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
Compact feedback grid tightened (13 px rows, 4 px top margin, 2 px caption gap) so the tallest Advanced chart-grid state fits CI's 375x667 (673 -> about 653, spare check <=659 added to the sweep). The 50-card levels test got a 30_000 ms timeout (5,902 ms on CI); the file was unlocked under TASK-5.7. Verified: 645/645 tests, lint and typecheck clean, judge PASS 6/6, branch CI run 47835575963 green. Assumptions to review: Q-1 layout values, A-1 threshold, A-3 lock owner. Risk: AC#4 (main green) is proven only after the merge. Heavy loop tests without a timeout remain, the closest at 1.8 s; not tracked.
<!-- SECTION:FINAL_SUMMARY:END -->
