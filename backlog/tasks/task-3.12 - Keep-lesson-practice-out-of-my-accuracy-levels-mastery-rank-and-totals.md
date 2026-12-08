---
id: TASK-3.12
title: Keep lesson practice out of my accuracy, levels, mastery, rank and totals
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:30:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.2
  - TASK-7.5
  - TASK-5.6
  - TASK-7.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-3
  - doc-64
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 54000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want lesson practice answers left out of the figures that measure my drill progress, so that my accuracy, levels and rank reflect drills, not the guided practice inside lessons.

REQ-014.3: lesson practice cards (answer records with mode Lesson, written by E03-S02) count for scheduling only. They are left out of accuracy figures, level unlocks, mastery, rank and the cards-answered total. All of those read the answer history through the shared counted-answers selector introduced with retry exclusion (E07-S06); this story makes the selector also drop mode Lesson records, so every consumer (E05-S06 levels, E07 summaries, E09 Progress, mastery and rank) inherits the rule. A lesson card answered Wrong still counts toward missed-card recall when it is next reviewed in a drill: the lesson record stays in the full answer history (not deleted, not retry-flagged) and the card's Leitner schedule makes it due, so the next deck reviews it. The recall figure itself is computed and shown by E09-S03 (its AC8 covers a lesson Wrong event); this story proves the inputs it needs. Accuracy is E01-S09: (Correct + Acceptable) / answered, one decimal.

## Requirements covered
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-014

## Notes
The recall query (E09-S03) reads the full history, not the counted-answers selector. Exclude by mode, not by a separate flag.

Plan key: E03-S12 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given 10 stored Basic drill records (8 Correct, 2 Wrong) and 5 stored lesson 1 practice records all Correct, When the counted-answers selector reads the answer history, Then it returns exactly the 10 drill records, so Basic accuracy computes to 80.0% over 10 cards and the cards-answered total is 10 [REQ-014.3]
- [x] #2 Given level 1 is newest with 49 counted Advanced answers all Correct, When 5 lesson 2 practice cards in unopened spots are answered Correct and levels are computed, Then level 2 stays locked [REQ-014.3]
- [x] #3 Given 3 stored lesson 1 practice records and 2 retry-flagged drill records and no other answers, When the counted-answers selector reads the answer history, Then it returns no records, so every accuracy, mastery and rank input is empty and the cards-answered total is 0 [REQ-014.3]
- [x] #4 Given Basic card 72o answered Wrong as a lesson 1 practice card and never answered since, When the full answer history is read and the next Basic deck is built, Then the lesson record is present with grade Wrong and no retry flag, and 72o is dealt in that deck as a due card [REQ-014.3, REQ-014.2]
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
1. isCounted drops mode 'lesson' as well as retry
2. counted-answers unit test re-pin; acceptance tests AC#1-4; README sentence
3. Gates

Full spec: doit/TASK-3.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: isCounted drops mode 'lesson' (and retry); counted-answers unit re-pin; acceptance tests AC#1-4; README; gate PASS.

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
Lesson-mode answers are now excluded by the shared countedAnswers selector (src/core/record/counted-answers.ts), so accuracy, levels, mastery, rank and totals ignore them while review scheduling still sees them. Verified: locked acceptance test + unit tests green, judge r1 PASS 7/7, code review one MINOR. Assumptions to review: A-1 widened selector input type, A-2 total asserted as selector length, A-3 level.ts left unchanged. Follow-up: mastery/rank/total wiring is owned by TASK-9.x.
<!-- SECTION:FINAL_SUMMARY:END -->
