---
id: TASK-3.10
title: Open the Focus drill without doing any lesson
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.1
  - TASK-3.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-104
parent_task_id: TASK-3
priority: medium
type: feature
ordinal: 101000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to start a Focus drill on a fresh install before completing any lesson, so that a focused practice session is never held back by the lessons.

Completes REQ-014.1 for Focus drill, which ships in M3 (E10-S05). On a fresh install only level 1 is unlocked, so a Focus drill on any seat group with level 1 is available.

## Requirements covered
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-014

Plan key: E03-S11 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install with no lesson completed (e2e in Chromium and WebKit), When the learner opens Focus drill from Home and chooses seat group Late with level 1, Then a Focus card is dealt and can be answered [REQ-014.1]
- [x] #2 Given a fresh install with no lesson completed, When the Focus drill chooser opens, Then no choice is disabled or prompted because of lessons [REQ-014.1]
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
1. Append a Focus REQ-014.1 test to e2e/drills-without-lessons.spec.ts: fresh install, chooser has no lesson gate, Late + Level 1 deals a Focus card that can be answered
2. No production change

Full spec: doit/TASK-3.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended), see doit/TASK-3.10/qa.md.

Build: independent Focus REQ-014.1 test appended to e2e/drills-without-lessons.spec.ts (fresh install, Late + Level 1 card answered, no lesson gate); can-fail shown; gate PASS.

Judge noted test-integrity TASK-3.9 flags a 2nd env-gated skip in e2e/deployed.spec.ts; that came from TASK-2.8's build (73aabc9, test.skip(!DEPLOYED_URL)), not this story.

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
Added one independent e2e test (Chromium + WebKit) to e2e/drills-without-lessons.spec.ts pinning REQ-014.1 for Focus: on a fresh install Focus drill opens from Home with no lesson gate, all level-1/Any choices and Start are enabled, and a Late + Level 1 card can be dealt and answered. Test-only, no production change. Verified: lint, typecheck, npm test, npm run e2e pass; judge r1 PASS; holdout lesson gates make the test fail. Assumptions to review: A-1 (levels 2-6 not asserted, so it stays green after TASK-10.6), A-2, A-3. Risks: none; the file is locked by TASK-3.9 (Q-1 auto-accepted).
<!-- SECTION:FINAL_SUMMARY:END -->
