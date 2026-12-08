---
id: TASK-2.12
title: Tap every control comfortably on an iPhone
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
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-100
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 84000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every control large enough to tap accurately, so that I don't mis-tap answers on my phone.

REQ-046.4: touch targets are at least 44 x 44 CSS px, on every screen. This story builds a route-table-driven e2e that visits every screen registered in the route table at 375 x 667 and measures every interactive element; it is proven with stub screens. Screens shipped later are covered automatically once registered, and each screen story's own checks run under the global DoD. The helper also supports registered fixture states (stub states) so screens that need setup are measured; this story proves it with stubs of the drill card, feedback, deck summary and resume prompt. The global DoD item (every new or changed control, answer buttons, Continue, summary and resume actions included, measures at least 44 x 44 CSS px [REQ-046.4]) makes each later screen story register and pass its real states.

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Inline text links inside sentences are exempt under WCAG 2.5.8 only if the requirement owner agrees; the clause says every touch target, so prefer padding. Later stories replace the stub states with their real fixture states and the global DoD item binds them to the 44 px check.

Plan key: E02-S12 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given every screen registered in the route table (Home included), When the touch-target e2e runs at 375 x 667, Then every interactive element on each screen measures at least 44 x 44 CSS px [REQ-046.4]
- [x] #2 Given a stub screen with one interactive element of 40 x 40 CSS px registered in a test route table, When the touch-target e2e runs, Then it fails and names the screen and the element [REQ-046.4]
- [x] #3 Given a stub screen registered in a test route table, When the touch-target e2e runs, Then that screen is visited and measured without any change to the check [REQ-046.4]
- [x] #4 Given fixture screen states registered as stub states with the helper (a dealt Basic drill card with its 5 answer buttons, a dealt Advanced card with Fold, Call and Raise and a BB limpers card with Check and Raise, feedback with Continue, a deck summary with its actions, and the resume prompt with its actions), When the touch-target e2e runs at 375 x 667, Then each state is visited and every interactive element in it measures at least 44 x 44 CSS px [REQ-046.4]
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
1. e2e/support/layout.ts: routeScreens + expectTouchTargetsOnScreens (expectTouchTargets returns its count)
2. Sweep: route-driven test over real ROUTES at 375x667 (AC#1); stub-table fail test 'Tiny stub' 40x40 (AC#2); stub-table visit test (AC#3)
3. New state 'Advanced drill BB limpers card, Check and Raise' + guard test listing AC#4 states
4. README sentence

Full spec: doit/TASK-2.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no ask items. A-1 keeps the TASK-8.2 chart-cell exemption (still pending user decision).

Build: route-driven touch-target helpers in e2e/support/layout.ts; sweep gains route/stub tests, BB limpers Check/Raise state and AC#4 guard (additive); README. Used ACTION_FIXTURES['BB limpers'] (spec named LAYOUT_FIXTURES). Gate PASS.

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
Added a route-driven touch-target check (e2e/support/layout.ts, e2e/layout-sweep.spec.ts, README sentence; no src change): Home plus all 7 ROUTES at 375x667 must be >=44x44, failures name the screen and element, new routes are picked up automatically, and the missing BB limpers Check/Raise state was added with a guard listing the 9 AC#4 states. Verified: judge round 1 PASS 7/7 (stub routes, 40x40/43.5 fail, 44 pass, injected 30px Basic buttons fail), CI run 47990376665 green. Review: 2 NITs. Assumptions A-1..A-5 to review; A-1 keeps the chart-cell exemption, so if the user rejects TASK-8.2 Q-1 this check fails on #/chart until the grid is redesigned. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
