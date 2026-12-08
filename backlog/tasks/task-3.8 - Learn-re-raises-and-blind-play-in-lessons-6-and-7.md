---
id: TASK-3.8
title: Learn re-raises and blind play in lessons 6 and 7
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.6
  - TASK-3.7
  - TASK-5.3
  - TASK-5.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-56
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 49000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to study the last lessons, 6 Re-raises then 7 Playing the blinds, each ending in 5 practice cards from its situations, so that I learn the hardest spots before meeting them in drills.

Adds lessons 6 and 7 as data in the E03-S01 format, completing the 7 lessons of REQ-012.1, checked by the same content test. Practice scope: lesson 6 = re-raise and re-raise-not-mine (prior actions from E05-S04); lesson 7 = blind-defence-early and blind-defence (prior actions from E05-S05; the user is SB or BB). Drillable spots only (never UTG re-raise-not-mine or UTG+1 re-raise-not-mine). Drawn regardless of unlocked levels, no repeat within the 5; graded, recorded and scheduled as in E03-S06.

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-013 (Should): Lesson examples match the chart — The app shall state in lessons only chart actions and tiers that match the bundled chart.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-012, REQ-013, REQ-014

Plan key: E03-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Learn screen, When it opens, Then it lists exactly 7 lessons in this order: 1 Hand tiers, 2 Position and seat groups, 3 Folded to you, 4 Behind limpers, 5 Facing a raise, 6 Re-raises, 7 Playing the blinds [REQ-012.1]
- [x] #2 Given lessons 6 and 7, When the content test runs, Then each has 3 to 6 pages, no page over 120 words, at least one chart example, and every example is a structured reference whose stated action matches the chart [REQ-012.2, REQ-013.1, REQ-013.2]
- [x] #3 Given a fixed seed, When lesson 6's practice is run 1,000 times (property test), Then every run deals 5 Advanced cards, all in drillable re-raise or re-raise-not-mine spots, and both situations appear across the runs [REQ-012.3]
- [x] #4 Given a fixed seed, When lesson 7's practice is run 1,000 times (property test), Then every run deals 5 Advanced cards, each with the user in SB or BB in a blind-defence-early or blind-defence spot, and both situations appear across the runs [REQ-012.3]
- [x] #5 Given only level 1 unlocked, When lesson 7's practice is finished (e2e), Then its answers are recorded with lesson 7's id and the Learn screen shows lesson 7 with a tick [REQ-012.3, REQ-012.4, REQ-014.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 The user has reviewed and signed off the text of lessons 6 and 7 (sign-off recorded in the story notes or PR)
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Lessons 6 and 7 as data; scopes 6: re-raise + re-raise-not-mine, 7: blind-defence-early + blind-defence
2. Property/acceptance tests; locked re-pins (Q-2)
3. Sweep: 6 appended states; one e2e (lesson 7, AC#5); README
4. Gates

Full spec: doit/TASK-3.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: lessons 6-7 data + scopes, property/acceptance tests, locked re-pins (Q-2), 6 appended sweep states, one e2e (lesson 7), README; gate PASS; full e2e 47 s. DoD#1 pending user.

Judge r1: SPEC-01..10 PASS, no findings; SPEC-11 (DoD#1 user sign-off on lesson 6/7 text) NOT PROVEN by design (post-merge user item). Verdict 'FAIL' is solely that item; no send-back. DoD#1 left unticked for the user.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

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
Lessons 6 (Re-raises) and 7 (Playing the blinds) added as data with Advanced practice scopes, so Learn lists all 7 lessons. Verified: npm test 412 passed, full e2e 298 passed, 6 new layout-sweep states, judge r1 SPEC-01..10 PASS, code review no findings. AWAITING USER: DoD#1 sign-off on lesson text (auto-accepted Q-1). Assumptions A-1..A-9 to review (lesson 6 re-raise about 56%, lesson 7 50/50; locked re-pins incl. fake no-practice lesson to 99, Q-2). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
