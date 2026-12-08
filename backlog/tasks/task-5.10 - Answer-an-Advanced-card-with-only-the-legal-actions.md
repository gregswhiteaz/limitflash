---
id: TASK-5.10
title: Answer an Advanced card with only the legal actions
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.8
  - TASK-1.7
  - TASK-1.8
  - TASK-1.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-40
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 43000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to pick my action from only the actions that are legal in the spot, so that I practise real choices and never a Fold that a free check makes pointless.

Answer buttons come from TASK-1.7: BB limpers -> Check, Raise; every other drillable spot -> Fold, Call, Raise; always in the order Fold, Check or Call, Raise. The picked answer is graded with TASK-1.8, the answer record is built with TASK-1.9, and both are handed to the feedback step, which E06 renders (TASK-6.2 shows the grade); this story's observable outcome is the picked answer and the graded record handed over.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.

Covers: REQ-005, REQ-016, REQ-047

## Notes
Single-answer-per-card behaviour is an implementation choice shared with Basic cards, not a requirement here.

Plan key: E05-S10 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a BB limpers card is shown, When the learner reads the answers, Then there are exactly two buttons, Check then Raise, and no Fold or Call [REQ-016.5, REQ-005.1, REQ-005.4]
- [x] #2 Given an SB unopened card is shown, When the learner reads the answers, Then there are exactly three buttons, Fold, Call, Raise in that order [REQ-016.5, REQ-005.2, REQ-005.4]
- [x] #3 Given an AA card in UTG unopened, When the learner answers Raise, Then the card marks Raise as the picked answer and the record handed to the feedback step has answer Raise and grade Correct; and given 72o in BB limpers, When the learner answers Check, Then the handed-over record has answer Check and grade Correct [REQ-016.5, REQ-005.3]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 An Advanced card with the table diagram and all its answer buttons fits a 375 x 667 viewport without vertical scrolling in Chromium and WebKit [REQ-047.3]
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
1. AdvancedDrill renders legalAnswers as one row of buttons (group 'Your action'); pick marks and locks; grades with gradeAdvanced and builds the answer record; onAnswered hand-off {card, grade, record}
2. Acceptance tests AdvancedDrill.answers.test.tsx (AC#1–3 via card fixture prop); unit rules tests over all 47 spots
3. One e2e journey (Chromium+WebKit), layout-sweep registration, README, CSS
4. Gates

Full spec: doit/TASK-5.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: legal answer row on the Advanced card, pick marks+locks, grade + record handed to onAnswered; one e2e journey; layout sweep states; README; gate PASS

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
Advanced drill card now offers only the legal answers (Check/Raise in BB limpers; Fold/Call/Raise elsewhere). A tap grades via gradeAdvanced, builds the answer record, marks the pick, locks the card and hands {card, grade, record} to onAnswered. Feedback and next card remain with TASK-6.2. Verified: 292 unit tests (99.64% coverage), 140 e2e passed, layout sweep with 2 states; judge and review round 1 PASS (one NIT). Assumptions to review: Q-1 mark+lock with no feedback, Q-2 one-row buttons with no visible prompt, deckId advanced-<seed>, clock read at click, aria-disabled lock. Risk: dead end after answering until TASK-6.2; later e2e must click locked buttons with force.
<!-- SECTION:FINAL_SUMMARY:END -->
