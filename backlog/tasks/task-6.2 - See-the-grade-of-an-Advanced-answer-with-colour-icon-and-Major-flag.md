---
id: TASK-6.2
title: See the grade of an Advanced answer with colour, icon and Major flag
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.1
  - TASK-5.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-42
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 44000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each grade shown with its own word, colour, icon, so that I can tell at a glance how I did, even without relying on colour.

Extends E06-S01's feedback to Advanced cards (answered via E05-S10, graded by E01-S08) and adds the visual grade: Correct, Acceptable and Wrong each have a distinct colour from the TLH palette and a distinct icon, and the grade word is always shown as text. "Major" appears next to a Major Wrong. Continue behaves as on Basic cards (Continue, tap anywhere, Enter or Space; never automatic).

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-021, REQ-046

## Notes
Grade colours and icons from TLH Trainer's palette (REQ-050.1 is E02's).

Plan key: E06-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an Advanced card AA in UTG unopened, When the learner answers Raise, Then the feedback shows the text "Correct" with the Correct colour and icon [REQ-021.1]
- [x] #2 Given an Advanced card JJ in UTG+1 raise (cell raise, also call), When the learner answers Call, Then the feedback shows the text "Acceptable" with the Acceptable colour and icon [REQ-021.1]
- [x] #3 Given an Advanced card AA in UTG unopened, When the learner answers Fold, Then the feedback shows the text "Wrong" with the Wrong colour and icon and "Major" next to it; and given KQo in LJ unopened answered Call, Then "Wrong" is shown without "Major" [REQ-021.1]
- [x] #4 Given a Basic card and an Advanced card each graded Correct, Acceptable and Wrong, When the feedback is shown, Then the three grades use three different colours and three different icons on both card types [REQ-021.1]
- [x] #5 Given feedback for each grade, When the page is rendered in greyscale and through the accessibility tree, Then the grade word (and "Major" when Major) is present as text and each icon has a text alternative, so the grade is not conveyed by colour alone [REQ-046.2]
- [x] #6 Given Advanced feedback is shown, When 10 seconds pass with no input, Then no new card is dealt; When the learner activates Continue, taps the feedback, or presses Enter or Space, Then the next Advanced card is shown [REQ-021.6]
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
1. Grade badge (word + colour + SVG icon with text alternative, Major) in the shared Feedback, used by Basic and Advanced
2. Advanced: after a pick, a one-row feedback (badge + Continue) under the answered card; Continue/tap/Enter/Space deals the next level-aware card
3. Unit/component tests; additive layout-sweep state with axe + greyscale; README
4. Gates

Full spec: doit/TASK-6.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: grade badge (colour, SVG icon with text alternative, Major) in shared Feedback; Advanced one-row feedback with Continue dealing the next level-aware card; additive layout-sweep state with axe + greyscale; README; gate PASS

Notes added to TASK-6.3/6.4/6.5 about the 375x667 fit budget for more Advanced feedback.

Follow-up: TASK-2.15 AC added (grade colours to palette tokens).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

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

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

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
Advanced answers now show feedback and every grade (Basic and Advanced) is a badge with colour and icon: #2f6fe0 tick Correct, #9a5b00 tilde Acceptable, #a3151c cross Wrong, with the grade word and Major kept as text. Continue, a tap on the feedback, Enter or Space deals the next seeded card, and nothing advances on a timer. Verified: 311 unit tests, 158 e2e passed, layout sweep (axe, fit 647/667, greyscale), judge PASS round 1, code review clean. Assumptions to review: one-row feedback under the card (Q-1) and the colours and icons (Q-2). Risk: the 375x667 fit budget is tight, and notes are on TASK-6.3, 6.4 and 6.5.
<!-- SECTION:FINAL_SUMMARY:END -->
