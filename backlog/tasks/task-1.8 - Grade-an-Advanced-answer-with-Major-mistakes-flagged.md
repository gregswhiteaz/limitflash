---
id: TASK-1.8
title: Grade an Advanced answer with Major mistakes flagged
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.4
  - TASK-1.7
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-20
parent_task_id: TASK-1
priority: high
type: task
ordinal: 15000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want my Advanced answer graded against the spot's chart cell, with costly mistakes marked Major, so that my grades follow the chart and I know which mistakes cost the most.

Correct = answer equals the cell's action (call read as Check in BB limpers). Acceptable = answer equals a borderline cell's alternative. Otherwise Wrong. A Wrong answer is Major when the cell's action is raise and the answer is Fold, or when the hand's tier is Trash and the answer is Call or Raise. A Check is never Major. Acceptable and Correct are never Major. Fit examples: AA UTG unopened Fold -> Wrong, Major; 72o BTN unopened Raise -> Wrong, Major; JJ UTG+1 raise Call -> Acceptable; KQo LJ unopened Call -> Wrong, not Major. Enabler (pure logic, no UI): the learner sees this through E05-S10, E07-S01; learner benefit: my grades follow the chart and I know which mistakes cost the most.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-006 (Must): Grading an Advanced answer — When the user answers an Advanced card, the app shall grade the answer against the spot's chart cell.

Covers: REQ-005, REQ-006

## Notes
Share the grade shape with E01-S04. Tier lookup from E01-S03.

Plan key: E01-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given AA in UTG unopened (cell raise), When the learner answers Raise, Then the grade is Correct [REQ-006.1]
- [x] #2 Given JJ in UTG+1 raise (cell `R*/C`), When the learner answers Call, Then the grade is Acceptable; and given AJo in UTG unopened (cell `R*/F`), When the learner answers Fold, Then the grade is Acceptable and not Major [REQ-006.2]
- [x] #3 Given KQo (Playable) in LJ unopened (cell raise), When the learner answers Call, Then the grade is Wrong and not Major [REQ-006.3]
- [x] #4 Given AA in UTG unopened (cell raise), When the learner answers Fold, Then the grade is Wrong and Major [REQ-006.4]
- [x] #5 Given 72o (Trash) in BTN unopened (cell fold), When the learner answers Raise or Call, Then the grade is Wrong and Major [REQ-006.5]
- [x] #6 Given the BB limpers spot, When the learner answers Check with 72o (cell call), Then the grade is Correct; When the learner answers Check with AA (cell raise), Then the grade is Wrong and not Major; When the learner answers Raise with 72o, Then the grade is Wrong and Major [REQ-006.6, REQ-005.3, REQ-006.5]
- [x] #7 Given all 47 drillable spots x 169 hand classes x every legal answer, When each is graded (property test), Then exactly one answer per cell is Correct, Acceptable occurs only for a borderline cell's alternative, Major occurs exactly on Wrong answers that are Fold against a raise cell or Call/Raise with a Trash hand, and no Check is Major [REQ-006.1, REQ-006.2, REQ-006.3, REQ-006.4, REQ-006.5, REQ-006.6]
- [x] #8 Given a synthetic test chart where 72o (Trash) has cell raise in BB limpers, When the learner answers Check, Then the grade is Wrong and not Major (the Trash rule does not apply to Check) [REQ-006.6]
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
1. gradeAdvanced(spot, hand, answer, chart?) in src/core/grade/grade.ts, returning the shared Grade
2. Illegal answer -> RangeError; Correct = chartAnswer.answer; Acceptable = the non-null alternative
3. Wrong is Major when it folds a raise cell or calls/raises a Trash hand; Check is never Major
4. Acceptance tests (AC#1-8, synthetic chart through the chart parameter) and property test over 47x169xlegal
5. TASK-1.4 tidy-ups (pickIndex rename, Unknown tier error test)

Full spec: doit/TASK-1.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-1.4 (below tracking bar): when extending src/core/grade/grade.ts, reuse the Grade union; optionally pin 'unknown tier checked before hand lookup' in a test and rename local p -> pickIndex.

Build: gradeAdvanced in src/core/grade/grade.ts (legal check, Correct/Acceptable via chartAnswer, Major rules). Property test 25 ms, kept in normal suite. Gate PASS. SPEC-12: branch CI 47641000580 green on af90341. SPEC-13: scope/network check exit 0.

Step 6a: J-1-01 is below the bar (non-drillable spots are never dealt; behaviour verified by judge). No follow-ups created.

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
Added gradeAdvanced(spot, hand, answer, chart?) to src/core/grade/grade.ts: Correct/Acceptable/Wrong with Major for Fold vs raise and Call/Raise with Trash; Check never Major; illegal answer throws RangeError. Also TASK-1.4 tidy-ups. Verified: judge PASS 13/13, independent oracle matched all 23,660 gradings, all mutants caught; review 2 rounds (r1 MAJOR on a non-independent property test, fixed). Assumptions A-1..A-8 to review (esp. A-3 RangeError on illegal answer). Follow-up: tighten non-drillable spot test (grade-advanced-rules.test.ts:56).
<!-- SECTION:FINAL_SUMMARY:END -->
