---
id: TASK-3.2
title: Practise 5 Basic cards at the end of lesson 1
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.1
  - TASK-4.2
  - TASK-6.1
  - TASK-1.9
  - TASK-2.5
  - TASK-7.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-47
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to answer 5 Basic practice cards after the last page of the Hand tiers lesson, so that I check straight away that I can name the tiers I just read about.

After lesson 1's last page the learner starts its practice: 5 Basic cards (REQ-012.3, lesson 1 scope), each answered with the five tier answers (E04-S01) and shown the same feedback as a Basic drill card (E06-S01 and later E06 Basic feedback). The 5 hand classes are drawn with the seeded random source (E01-S12) from the 169-class Basic card set (E04-S02), with no class repeated within the 5. Lesson practice cards are graded, recorded and scheduled like drill cards (REQ-014.2): graded by E01-S04; an answer record is built by E01-S10 with mode Lesson and the lesson id (REQ-042.4) and stored through E02-S04; the card's Leitner schedule (E07-S01, key basic:<class>) is updated exactly as for a Basic drill card. Lessons have no retry cards (REQ-023.4 is a deck rule); lesson records are never retry-flagged (E07-S06). A progress count "<answered> / 5" shows during practice. Lesson practice is not a deck: no deck record is written. Keeping lesson answers out of accuracy, levels, mastery, rank and totals (REQ-014.3) is E03-S12.

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.

Covers: REQ-012, REQ-014, REQ-042

## Notes
Reuse the drill card and feedback components; the lesson practice runner is a thin wrapper that supplies 5 cards and the lesson id.

Plan key: E03-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given lesson 1's last page, When the learner continues, Then a Basic practice card is shown with the five tier answers and a count "1 / 5" [REQ-012.3]
- [x] #2 Given a fixed seed, When lesson 1's practice is run 1,000 times (property test), Then every run deals exactly 5 Basic cards from the 169 hand classes with no hand class repeated within a run [REQ-012.3]
- [x] #3 Given a practice card AA (Premium, not a boundary hand), When the learner answers Strong, Then the grade is Wrong and not Major, exactly as in a Basic drill, and the Basic feedback is shown before the next card [REQ-014.2]
- [x] #4 Given a practice card in lesson 1 answered in 2,300 ms, When the answer is saved, Then the stored record has mode Lesson, lesson id of lesson 1, no deck id, the hand class, cards, answer, grade, Major flag, answer time 2300 and timed-out false [REQ-014.2, REQ-042.4]
- [x] #5 Given Basic card 72o never answered, When it is answered Wrong as a lesson 1 practice card, Then its Basic schedule is box 1 and due at once; and Given Basic card QQ in box 2, When it is answered Correct as a practice card, Then it moves to box 3, due after 3 days [REQ-014.2]
- [x] #6 Given lesson 1 practice with a card answered Wrong, When the 5th card is answered and the learner continues, Then no retry card is dealt and the practice ends after 5 cards [REQ-012.3]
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
1. Shared writer src/storage/store-answer.ts: storeAnswer(store, record) appends the record and updates the card's Leitner schedule
2. Extract BasicCardView from BasicDrill; LessonPractice runner (5 seeded distinct Basic cards, count, Basic feedback, records mode lesson)
3. Learn: 'Start practice' on lesson 1's last page, practice heading 'Hand tiers practice'; back to the list after card 5
4. Component tests (fake-indexeddb), property test, 2 additive sweep states, README
5. Gates

Full spec: doit/TASK-3.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: shared storeAnswer writer (record + Leitner schedule), LessonPractice (5 distinct seeded Basic cards, count, Basic feedback), Learn 'Start practice'; additive sweep states; README; gate PASS. Recorded deviation: SPEC-07's Acceptable-over-box-4 case uses JJ picked Strong instead of QQ (QQ can never grade Acceptable; same behaviour checked).

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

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
Lesson 1's last page now has Start practice: 5 distinct seeded Basic cards using the shared BasicCardView, count 1 / 5 to 5 / 5, each answer stored as a lesson record (lesson-1, no deck) and its basic:<hand> Leitner schedule updated through new shared storeAnswer; no retry, back to the lesson list after card 5. Verified: lint, typecheck, npm test (99.69% lines), playwright with 2 additive layout-sweep states; judge r1 PASS, reviews clean. Review the 9 assumptions (no end screen, background saves, whole-store schedule read). Follow-ups: TASK-7.15/7.3 reuse storeAnswer; StoredAnswersContext refresh is TASK-7.15 AC#4.
<!-- SECTION:FINAL_SUMMARY:END -->
