---
id: TASK-2.13
title: Use every screen with assistive technology
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.9
  - TASK-2.7
  - TASK-2.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-101
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 85000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every LimitFlash screen to pass an accessibility scan, so that I can use the app with VoiceOver, zoom or keyboard on either device.

REQ-046.1: an axe scan of every screen reports zero violations (WCAG 2.1 AA). Each story scans its own screens through the global DoD; this story adds one route-table-driven e2e that walks every screen registered in the route table, plus the states E02 owns (storage error messages, update notice), in one run so a regression anywhere fails CI. Proven with stub screens; later screens join the run when registered.

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Reuse the axe helper from E02-S01 and the exported route table from E02-S03.

Plan key: E02-S13 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given every screen registered in the route table plus the storage error messages and the update notice, When the all-screen axe scan runs in Chromium and WebKit, Then it reports zero violations [REQ-046.1]
- [x] #2 Given a stub screen with one deliberate axe violation registered in a test route table, When the all-screen scan runs, Then the run fails and names the screen and rule [REQ-046.1]
- [x] #3 Given a stub screen registered in a test route table, When the all-screen scan runs, Then that screen is scanned without any change to the scan [REQ-046.1]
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
1. e2e/support/layout.ts: generic checkScreens; expectTouchTargetsOnScreens rebuilt on it (same messages)
2. e2e/support/axe.ts: expectNoAxeViolations returns passed rule ids; expectNoAxeViolationsOnScreens names screen and rule
3. Sweep (additive): route-driven axe over Home + ROUTES (AC#1), E02 state guard, Bad stub violation test (AC#2), stub-scan test (AC#3)
4. README sentence

Full spec: doit/TASK-2.13/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no ask items.

Build: checkScreens + route-driven axe scan helpers; sweep gains route axe test, E02 state guard, Bad stub and stub-scan tests (additive); README. Gate PASS.

Follow-up: TASK-1.19 (flaky base-path e2e, real red CI run on this branch).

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
Added a route-driven axe scan of Home and all 7 routes in Chromium and WebKit (zero violations); failures name the screen and rule. Test-only: e2e/support/axe.ts, layout.ts, layout-sweep.spec.ts, README. E02 storage/update states guarded in SWEEP_STATES. Verified: judge r1 PASS 7/7, code review clean, injected violations fail as expected. Review assumptions A-1..A-4. Follow-up: TASK-1.19 (flaky base-path e2e). WebKit incomplete-contrast results are ignored (Chromium covers).
<!-- SECTION:FINAL_SUMMARY:END -->
