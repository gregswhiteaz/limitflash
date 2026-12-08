---
id: TASK-3.9
title: Open the Basic and Advanced drills without doing any lesson
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.5
  - TASK-7.3
  - TASK-5.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-61
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 61000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to start the Basic or Advanced drill on a fresh install before completing any lesson, so that I decide when to learn and when to just get reps.

Lessons never block drills (REQ-014.1). This story adds the e2e guard for Basic and Advanced; Focus drill ships in M3 and is guarded by E03-S11. No drill shows a lock, gate or prompt that requires a lesson; Home's "Start here" marker (E03-S05) is a hint only.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-010, REQ-014

Plan key: E03-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install with no lesson completed (e2e in Chromium and WebKit), When the learner opens Basic drill from Home, Then a Basic card is dealt and can be answered [REQ-014.1]
- [x] #2 Given a fresh install with no lesson completed (e2e in Chromium and WebKit), When the learner opens Advanced drill from Home, Then a level 1 Advanced card is dealt and can be answered [REQ-014.1]
- [x] #3 Given Learn marked "Start here" on Home, When the learner picks Basic drill instead, Then no prompt or block about lessons appears before the first card [REQ-014.1, REQ-010.4]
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
1. e2e/drills-without-lessons.spec.ts: fresh install → Basic answered with no lesson gate → Advanced level-1 card answered
2. Gates (no src change)

Full spec: doit/TASK-3.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: e2e/drills-without-lessons.spec.ts (fresh install → Basic and Advanced level-1 cards answered with no lesson gate); no src change; gate PASS; full e2e 49 s.

TASK-7.9 Q-1 (autopilot): locked test re-pinned to answer the new discard question with 'Yes, discard it'; no assertion dropped.

TASK-3.10 Q-1 (auto-accepted): e2e/drills-without-lessons.spec.ts gains an independent Focus test; this story's test unchanged.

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
Added e2e/drills-without-lessons.spec.ts (Chromium + WebKit): a fresh install opens and answers the Basic and Advanced drills with no lesson gate, dialog or lesson text. Test-only, no src change. Judge r1 PASS 2/2, including a mutation check (the guard fails when a lesson gate or alert dialog is injected). Code review found nothing; security review skipped. Review assumptions A-1..A-3 in the story doc. Follow-up: the Focus drill guard belongs to E03-S11 (M3).
<!-- SECTION:FINAL_SUMMARY:END -->
