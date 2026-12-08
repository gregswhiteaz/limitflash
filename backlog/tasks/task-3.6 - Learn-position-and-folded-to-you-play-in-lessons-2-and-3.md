---
id: TASK-3.6
title: Learn position and folded-to-you play in lessons 2 and 3
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.3
  - TASK-5.4
  - TASK-5.10
  - TASK-6.2
  - TASK-1.10
  - TASK-7.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-54
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 47000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to study lessons 2–3 on position, each ending in 5 Advanced unopened practice cards, so that I learn how my seat changes which hands I open before drilling it.

Adds lessons 2 and 3 as data in the E03-S01 format, checked by the same content test (REQ-012.2 limits, REQ-013 structured examples resolved against the chart). Seats and seat groups as in E01-S06 ("<seat> (<group>)"). Each lesson's practice is 5 Advanced cards in drillable unopened spots (E01-S05), with a concrete prior action from E05-S02 (every seat before the user folds), shown and answered as Advanced cards (E05-S08..S10) with Advanced feedback (E06-S02 onward). Practice cards are drawn from the lesson's scope regardless of which levels are unlocked (lessons never depend on level progress); no card repeats within the 5. Graded, recorded with mode Lesson and the lesson id, and scheduled like Advanced drill cards (E07-S01 key adv:<seat>:<situation>:<class>), exactly as in E03-S02. Completion tick and replay come from E03-S03/S04.

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-013 (Should): Lesson examples match the chart — The app shall state in lessons only chart actions and tiers that match the bundled chart.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.

Covers: REQ-012, REQ-013, REQ-014, REQ-042

## Notes
Lesson practice dealer: give it the list of allowed situations per lesson; it picks a drillable spot in those situations uniformly, a hand class, suits and prior action via the E05 builders and the seeded source.

Plan key: E03-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Learn screen, When it opens, Then it lists "1 Hand tiers", "2 Position and seat groups" and "3 Folded to you" in that order [REQ-012.1]
- [x] #2 Given lessons 2 and 3, When the content test runs, Then each has 3 to 6 pages, no page over 120 words, at least one chart example, and every example is a structured reference whose stated action matches the chart [REQ-012.2, REQ-013.1, REQ-013.2]
- [x] #3 Given a fixed seed, When the practice of lesson 2 and of lesson 3 is each run 1,000 times (property test), Then every run deals 5 Advanced cards, each in a drillable unopened spot, with every seat before the user folding and no card repeated within a run [REQ-012.3]
- [x] #4 Given only level 1 unlocked, When lesson 3's practice runs, Then it deals unopened cards and is not blocked [REQ-012.3]
- [x] #5 Given a lesson 3 practice card AJo in UTG unopened, When the learner answers, Then it is graded as an Advanced card in UTG unopened, the Advanced feedback is shown, the record has mode Lesson, spot UTG unopened and lesson 3's id, and the card's schedule for UTG unopened AJo is updated by the Leitner rules [REQ-014.2, REQ-042.4]
- [x] #6 Given lesson 2 opened (e2e), When the learner reads its pages and answers its 5 practice cards, Then the Learn screen shows lesson 2 with a tick [REQ-012.4]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 The user has reviewed and signed off the text of lessons 2 and 3 (sign-off recorded in the story notes or PR)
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
1. Lessons 2 and 3 as data (seat part, 4 pages each), content test coverage
2. Advanced lesson practice dealer (scope per lesson, no repeated card key, ignores levels)
3. Mode-aware LessonPractice (Basic unchanged, Advanced via AdvancedCardView/AdvancedFeedback)
4. Property test, component tests, one e2e journey, 4 sweep states, locked re-pins, README
5. Gates

Full spec: doit/TASK-3.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: lessons 2-3 data (seat part), Advanced lesson practice dealer and mode-aware LessonPractice, AdvancedFeedback export, Learn hasPractice, property/component tests, one e2e journey, 4 sweep states, locked re-pins per qa.md, README; gate PASS. Full e2e 41 s. DoD#1 (user sign-off on lesson text) pending.

DoD#1 deliberately left unticked: the lesson 2/3 text was auto-accepted in autopilot (qa.md Q-1); it needs the user's own sign-off.

Follow-up: AC added to TASK-3.7 (lesson feedback sweep state must render the real AdvancedFeedback).

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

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
Added lessons 2 (Position and seat groups) and 3 (Folded to you) to Learn: 4 chart-checked pages each, then 5 Advanced unopened practice cards (levels ignored, no repeated card), graded with Advanced feedback, recorded as mode Lesson, scheduled adv:<seat>:unopened:<class>, tick on completion. Added a seat lesson part, Advanced lesson-practice dealer, mode-aware LessonPractice, extracted AdvancedFeedback, README, 4 layout-sweep states. Verified: judge r1 PASS, 11/11 SPEC items, npm test 398 passed (99.72% lines), lint/typecheck clean, Playwright 204 passed, manual Chromium+WebKit check at 375x667. AWAITING USER: DoD#1 (sign-off of lesson 2 and 3 text) is NOT ticked; Q-1 was auto-accepted. Review assumptions A-1..A-10 and the locked re-pins (Learn.test, Learn.practice.test, layout-sweep additions). Follow-up: sweep fixture should render real AdvancedFeedback (suggest AC on TASK-3.7). Doc: doc-54.
<!-- SECTION:FINAL_SUMMARY:END -->
