---
id: TASK-3.11
title: Answer lesson practice cards without a countdown
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.4
  - TASK-3.7
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-117
parent_task_id: TASK-3
priority: medium
type: feature
ordinal: 95000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want lesson practice cards never to be timed even when the answer timer is on, so that I can think a new concept through before answering.

REQ-034.4: lesson practice cards are never timed. The answer timer and its countdown are E10-S03 (M3); this story makes the lesson practice runner opt out of it for Basic (lesson 1) and Advanced (lessons 2–7) practice cards. A lesson practice record therefore always has timed-out false.

## Requirements covered
- REQ-034 (Should): Answer timer — While the answer timer is on, the app shall show a countdown on each card and time the card out at zero.

Covers: REQ-034

Plan key: E03-S10 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the answer timer is set to 3 s, When a lesson 1 practice card appears, Then no countdown is shown [REQ-034.4]
- [x] #2 Given the answer timer is set to 3 s, When a lesson 5 practice card is left unanswered for 5 s (e2e), Then it is not timed out and the learner can still answer it [REQ-034.4]
- [x] #3 Given the answer timer is set to 3 s and lesson 3's practice is finished, When the stored records are read, Then all 5 have timed-out false and none has answer "Time-out" [REQ-034.4]
- [x] #4 Given the answer timer is set to 3 s and a lesson was just practised, When the learner then starts a Basic drill, Then its cards show the countdown [REQ-034.4]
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
1. jsdom acceptance: lesson 1 shows no timer; lesson 3 records all timedOut false (timer 3s, fake clock)
2. One e2e: lesson 5 unanswered 5 s then answered; Basic drill then shows '3 s left'
3. No product change

Full spec: doit/TASK-3.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no ask items (tests-only story).

Build: tests only — jsdom acceptance (lesson 1 no countdown after 5 s; lesson 3 five records none timed out) and one e2e (lesson 5 left 5 s still answerable; next Basic drill counts down). Mutation check: wiring a countdown into useLessonRun fails both acceptance tests. Gate PASS.

Review r1: 1 MINOR, 1 NIT. NIT fixed inline (pause page clock before the final '3 s left' assertion to remove a flake risk on slow CI; assertion unchanged); gate PASS.

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Tests only: jsdom acceptance test (lesson 1 no countdown after 5 s; lesson 3 stores 5 non-timed-out records) and one e2e (lesson 5 card left 5 s still answerable; next Basic drill shows 3 s left). No production change; LessonPractice was already untimed. Verified by mutation check (countdown in useLessonRun fails both tests), judge r1 PASS with real-browser holdout, CI green. Review r1: 1 MINOR (no jsdom positive control, covered by e2e), 1 NIT fixed. Assumptions to review: A-1 lessons 1/3/5 stand in for all seven; A-2 one journey covers AC#2 and AC#4. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
