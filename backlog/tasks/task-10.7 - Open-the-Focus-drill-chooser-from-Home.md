---
id: TASK-10.7
title: Open the Focus drill chooser from Home
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:30:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.9
  - TASK-5.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-3
  - doc-95
parent_task_id: TASK-10
priority: high
type: feature
ordinal: 97000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to open the Focus drill chooser from Home, so that I can pick the weak area I want to target.

Ships the Focus drill chooser and adds its Home entry (REQ-010.1 order: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings; one registration in E02-S03's route table). Seat groups: Any, Early, Middle, Late, Blinds (groups from E01-S06). Levels: Any unlocked level, then levels 1-6 (levels from E05-S06). Defaults: Any group, Any unlocked level. Starting the drill with the chosen filter is E10-S05; disabled locked levels and "No spots" combinations are E10-S06.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-020 (Should): Focus drill — When the user starts a Focus drill, the app shall deal Advanced cards only from the chosen seat group and situation level.

Covers: REQ-010, REQ-020

Plan key: E10-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Focus drill screen is registered, When Home opens, Then Focus drill is listed after Advanced drill and before Chart, and picking it opens the Focus drill chooser from which the learner can return to Home [REQ-010.1]
- [x] #2 Given the Focus drill chooser, When the learner reads the choices, Then the seat groups are Any, Early, Middle, Late and Blinds, and the levels are Any unlocked level followed by levels 1 to 6 [REQ-020.1]
- [x] #3 Given the learner opens the Focus drill chooser, When it appears, Then seat group Any and level Any unlocked level are selected [REQ-020.1]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #6 No new request to another origin is added [REQ-049.1]
- [x] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. src/core/focus/focus-filter.ts: FocusFilter, FOCUS_GROUPS, FOCUS_LEVELS, DEFAULT_FOCUS_FILTER, labels
2. src/ui/FocusDrill.tsx chooser (two wrapping radio groups, defaults Any / Any unlocked level) + /focus route at order 4
3. Re-pin home-list tests Q-2..Q-10 (no assertion dropped); App.test and deck-drill count
4. CSS .focus-options; append sweep entry with 375x667 fit; README

Full spec: doit/TASK-10.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-10 auto-accepted (recommended), see doit/TASK-10.7/qa.md; owners noted.

Build: focus-filter module, FocusDrill chooser at /focus (order 4), home-list re-pins Q-2..Q-10, .focus-options CSS, sweep entry, README. Fit 375x667: 490.9. Gate PASS (~358 lines vs 330, warning).

Locked test FocusDrill.acceptance.test.tsx re-pinned by TASK-10.1 Q-5 (auto-accepted): no buttons -> exactly one Start button; stricter, nothing dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3 (auto-accepted): FocusDrill.acceptance.test.tsx:141 re-pinned — locked levels 2-6 are now disabled radios; no assertion dropped.

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-10.6 Q-4 (auto-accepted): FocusDrill.acceptance.test.tsx:152-154 re-pinned to Late + Level 1 (Level 2 now disabled while locked); no assertion dropped.

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the Focus drill entry to Home (after Advanced drill) and a chooser at /focus with Seat group and Level radios. Defaults are Any / Any unlocked level and reset on every open. Verified: judge r1 PASS 7/7 in Chromium and WebKit, fits 375x667, CI run 47960667123 green. Review to check: assumptions A-1..A-4. Q-2..Q-10 re-pinned 9 locked Home-list tests plus home.html. Risks: no Start button yet (TASK-10.1); locked levels are not disabled (TASK-10.6).
<!-- SECTION:FINAL_SUMMARY:END -->
