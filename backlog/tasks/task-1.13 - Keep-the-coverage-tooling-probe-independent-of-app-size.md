---
id: TASK-1.13
title: Keep the coverage tooling probe independent of app size
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T07:54:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-2.1
references:
  - doc-10
documentation:
  - doc-11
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
- [x] #1 Given the tooling sandbox copies all of src/ui, When the 'overall below 70%' coverage probe runs, Then it fails the 70% overall threshold regardless of how many covered src/ui lines exist (the probe's uncovered code is sized relative to the app or large enough with a stated margin, and its comments are accurate)
- [x] #2 Given the probe change, When npm run test:tooling runs locally and in the Tooling workflow, Then all tooling tests pass and no assertion is weakened
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. APP_LINES = physical non-test src/ui ts/tsx lines
2. Scale UI_FILLER and gap fixtures by APP_LINES; assertions byte-identical; comments to proven bounds
3. Unlock/re-lock under TASK-1.1 (orchestrator)

Full spec: doit/TASK-1.13/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: coverage probe fixtures scale with APP_LINES (physical src/ui lines); 10 expects byte-identical; gate PASS; runs recorded in doit/TASK-1.13/changes.md.

Step 6a: no follow-ups.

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
The coverage tooling probe now sizes its fixtures from the app's src/ui line count (APP_LINES), so the overall-below-70% probe keeps failing at any app size and the coreLow/met probes stay at 80% or more whatever the app's coverage. Only tests/tooling/coverage.test.ts changed (31 lines). All 10 expects are unchanged and the comments are corrected. Verified: npm test 58 passed, test:tooling 18 passed, lint and typecheck clean, Judge PASS (covered and uncovered 1000-function growth checks), CI and Tooling runs green on 636156b, review round 1 had no findings. Assumptions to review: A-1..A-3 (fixtures scale with APP_LINES, multipliers 2 and 3, no guard assertion). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
