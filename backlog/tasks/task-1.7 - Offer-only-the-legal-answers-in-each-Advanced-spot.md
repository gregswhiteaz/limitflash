---
id: TASK-1.7
title: Offer only the legal answers in each Advanced spot
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-16
parent_task_id: TASK-1
priority: high
type: task
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want only the actions that are legal in the spot offered as answers, so that I practise real choices, like checking my option in the big blind.

BB limpers: answers Check and Raise; the chart's call action (and a call alternative) is shown and graded as Check. Every other drillable spot: Fold, Call, Raise. Order always Fold, Check or Call, Raise. Pure function from spot to answer list plus a mapping of chart action to displayed answer; buttons are E05's. Enabler (pure logic, no UI): the learner sees this through E05-S10, E08-S01; learner benefit: I practise real choices, like checking my option in the big blind.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.

Covers: REQ-005

## Notes
Same idea as TLH Trainer's 'nothing owed -> check' in recommendPreflop (limitholdem/src/advice/preflop.ts).

Plan key: E01-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the BB limpers spot, When its answers are listed, Then they are exactly Check, Raise in that order [REQ-005.1, REQ-005.4]
- [x] #2 Given each of the other 46 drillable spots (every drillable spot except BB limpers, for example SB unopened), When its answers are listed, Then they are exactly Fold, Call, Raise in that order [REQ-005.2, REQ-005.4]
- [x] #3 Given the BB limpers cell for 72o, whose chart action is call, When its chart answer is derived, Then the chart answer is Check [REQ-005.3]
- [x] #4 Given the BB limpers cell for QJs written `R*/C`, When its chart answer and alternative are derived, Then the chart answer is Raise and the alternative is Check [REQ-005.3]
- [x] #5 Given all 47 drillable spots x 169 hand classes, When each cell's chart answer and alternative are derived, Then every one is among that spot's legal answers [REQ-005.1, REQ-005.2, REQ-005.3]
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
1. src/core/answer: Answer union, ANSWERS order, ANSWER_NAMES
2. legalAnswers(spot): BB limpers Check/Raise, else Fold/Call/Raise
3. answerFor / chartAnswer(spot, cell): call (and fold) to Check in BB limpers; same-answer alternative to null
4. Acceptance tests over all 47x169 cells

Full spec: doit/TASK-1.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: src/core/answer (Answer, ANSWERS, ANSWER_NAMES, legalAnswers, answerFor, chartAnswer). Gate PASS (176 lines, 3 files). SPEC-09: branch CI 47634991148 green on e4e5852. SPEC-10: diff/network check vs b34fef7 exit 0.

Step 6a: no follow-ups.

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
Added pure module src/core/answer/answer.ts: Answer type, legalAnswers (BB limpers = Check/Raise, else Fold/Call/Raise, fixed order), answerFor/chartAnswer (call becomes Check in BB limpers, duplicate alternative collapsed), ANSWER_NAMES. Verified: npm test 94 pass, 100% line coverage, tooling 19 pass, judge PASS 10/10 (matched TLH recommendPreflop on 1,500 engine hands), review no findings. Assumptions A-1..A-6 to review (fold in BB limpers shows as Check; labels in core). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
