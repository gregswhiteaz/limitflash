---
id: TASK-6.9
title: Keep card and feedback motion short and off when I ask for reduced motion
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-6.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-108
parent_task_id: TASK-6
priority: medium
type: feature
ordinal: 91000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want short drill transitions that switch off with my reduced-motion setting, so that drilling stays fast and comfortable.

Only two kinds of motion are allowed in the app: the card deal transition (Basic and Advanced cards) and the feedback transition. Each lasts at most 200 ms. When the system's prefers-reduced-motion is reduce, both are off (instant). No other screen animates.

## Requirements covered
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.

Covers: REQ-050

## Notes
Use CSS transitions with a single duration token and a prefers-reduced-motion media query; Playwright can emulate reducedMotion and read document.getAnimations().

Plan key: E06-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given default motion settings, When a card is dealt and when feedback appears, Then each transition's total duration (delay + duration) is at most 200 ms [REQ-050.4]
- [x] #2 Given the browser emulates prefers-reduced-motion: reduce, When a card is dealt and feedback appears, Then no transition or animation runs (computed durations are 0) [REQ-050.4]
- [x] #3 Given every screen other than the drill card and feedback, When the page's running animations are listed, Then there are none [REQ-050.4]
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
1. app.css: 150ms opacity fade on .hole-cards > li and .feedback inside prefers-reduced-motion: no-preference
2. e2e/support: expectOnlyDrillMotion; axe waits for running animations
3. Layout sweep: motion check per screen, drill motion test (default + reduced), probe
4. README Look and feel

Full spec: doit/TASK-6.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-6.9/qa.md.

Build: 150ms opacity fade on hole cards and feedback under prefers-reduced-motion: no-preference; motion check in the shared sweep loop, drill motion test and probe; axe waits for animations; README. Gate PASS.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a 150 ms opacity fade on hole cards and feedback, only under prefers-reduced-motion: no-preference. Added e2e helpers expectOnlyDrillMotion and finishAnimations, made axe wait for animations, and added a motion check on every swept screen plus a drill motion test and probe. Updated README. Verified: judge r1 passed 6/6 (Chromium and WebKit holdouts), CI green on Linux. Review r1 had 2 MINOR and 1 NIT (201 lines vs 170 budget), not fixed. Assumptions A-1 to A-3 to review. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
