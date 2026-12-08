---
id: TASK-6.5
title: Compare my answer with the chart answer and its also-OK alternative
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-44
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 62000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see my answer next to the chart answer, with any borderline alternative marked "also OK", so that I learn the exact play and where the chart allows a second choice.

Advanced feedback shows 'Your answer: <action>' and 'Chart: <action>'. In the BB limpers spot the chart's call is shown as Check (REQ-005.3). For a borderline cell the alternative is shown as "<action> also OK" whatever the learner answered; non-borderline cells show no "also OK". Basic feedback already shows the picked tier and the hand's tier (E06-S01). Actions are words, not colour alone.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-005, REQ-021, REQ-046

## Notes
Cell action and alternative come from E01-S02's decoded cell; Check mapping from E01-S07.

Plan key: E06-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an Advanced card KQo in LJ unopened (cell raise, not borderline), When the learner answers Call, Then the feedback shows the learner's answer Call and the chart answer Raise, and no "also OK" text [REQ-021.2]
- [x] #2 Given an Advanced card JJ in UTG+1 raise (cell raise, also call), When the learner answers Raise, Then the feedback shows the learner's answer Raise, the chart answer Raise and "Call also OK" [REQ-021.2]
- [x] #3 Given an Advanced card AJo in UTG unopened (cell raise, also fold), When the learner answers Fold, Then the feedback shows the learner's answer Fold, the chart answer Raise and "Fold also OK" [REQ-021.2]
- [x] #4 Given an Advanced card 72o in BB limpers (cell call), When the learner answers Raise, Then the chart answer is shown as Check and the word Call does not appear [REQ-021.2, REQ-005.3]
- [x] #5 Given any Advanced feedback, When the answers are read in greyscale or by a screen reader, Then the learner's answer, the chart answer and any alternative are given as action words, not by colour alone [REQ-046.2]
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
1. Pure chartAnswerText(spot, cell) in answer.ts (Check mapping, '(X also OK)' for borderline)
2. AdvancedDrill passes 'Your answer' and 'Chart' lines to Feedback; lines render before the reason
3. Acceptance + unit tests; one additive sweep state with greyscale words check; README
4. Gates

Full spec: doit/TASK-6.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-6.2 spec: Advanced feedback is one row (grade badge + Continue) under the answered card and ends at ~647 px of 667 on the longest line. Adding a reason, chart grid or answer lines below will not fit 375x667; this story's spec must decide the layout (e.g. replace the answer row or a scrolling feedback panel).

Build: chartAnswerText; 'Your answer'/'Chart' lines in Advanced feedback before the reason; additive sweep state; README; gate PASS

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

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
Advanced feedback now shows 'Your answer' and 'Chart' lines, with the also-OK alternative inside the Chart value (for example 'Raise (Call also OK)'; BB limpers show Check). The pure helper chartAnswerText uses the same chartAnswer as grading. Lines render before the reason; layout-sweep got one additive state. Verified: lint, typecheck, npm test (326 tests), e2e, judge r1 PASS, code review clean (one NIT). Assumptions to review: Q-1 wording 'Raise (Call also OK)', no-colon labels, lines before reason, no colour on lines. Risk: TASK-6.4 grid must fit in the 132 px left free. No new follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
