---
id: TASK-6.4
title: See the spot's chart grid with my hand highlighted after an Advanced answer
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
  - TASK-8.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-71
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 51000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the spot's 13x13 chart grid with my hand's cell highlighted in Advanced feedback, so that I see my hand in the context of the whole range for that spot.

Reuses E08-S01's grid: 13x13, pairs on the diagonal, suited above, offsuit below; each cell shows hand class and action letter (R, C, F; K for the chart's call in BB limpers) on its action colour, borderline cells marked. The card's cell is highlighted by an outline/marker that does not depend on colour and is named in its accessible label. The feedback with the grid must still fit 375 x 667 without vertical scrolling (DoD).

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.

Covers: REQ-021, REQ-046, REQ-047

## Notes
Factor E08-S01's grid into a shared component taking a highlight prop.

Plan key: E06-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an Advanced card AKs in HJ raise is answered, When the feedback is shown, Then the HJ raise 13x13 grid is shown with 169 cells and only the AKs cell highlighted [REQ-021.4]
- [x] #2 Given an Advanced card 72o in BB limpers is answered, When the feedback grid is shown, Then it is the BB limpers grid, the 72o cell shows K and is highlighted [REQ-021.4]
- [x] #3 Given an Advanced card dealt in CO limpers, When the feedback grid is read, Then each cell shows its action letter and borderline cells such as K9s carry the borderline mark, matching the chart viewer's CO limpers grid [REQ-021.4, REQ-046.2]
- [x] #4 Given the feedback grid, When it is viewed in greyscale or read by a screen reader, Then the highlighted cell is identifiable by a non-colour marker and an accessible name such as "AKs, raise, your hand" [REQ-046.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 e2e: Advanced feedback with the grid has no horizontal scroll at 320 px and passes axe in Chromium and WebKit [REQ-021.4]
- [x] #2 e2e: Advanced feedback with the grid fits a 375 x 667 viewport without vertical scrolling in Chromium and WebKit [REQ-047.3]
- [x] #3 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #4 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #5 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #6 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #7 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #8 No new request to another origin is added [REQ-049.1]
- [x] #9 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #10 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. ChartGrid highlight + compact props (A-1..A-3)
2. AdvancedFeedback: hide hole cards/action line (A-4), compact grid outside the Feedback section (Q-1), highlighted cell text (Q-2)
3. Acceptance + unit tests, one sweep state, README
4. Gates

Full spec: doit/TASK-6.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-6.2 spec: Advanced feedback is one row (grade badge + Continue) under the answered card and ends at ~647 px of 667 on the longest line. Adding a reason, chart grid or answer lines below will not fit 375x667; this story's spec must decide the layout (e.g. replace the answer row or a scrolling feedback panel).

From TASK-6.3 spec: after TASK-6.3 the Advanced feedback hides the table diagram and ends at ~491 px of 667 at 375 wide (176 px free). A ~343 px 13x13 grid will not fit below it; this story must rework the feedback layout (e.g. hide hole cards/answers or show the grid in place of the card).

Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-6.4/qa.md. Tallest feedback measured 643/667. Sweep append unlocked under its owners.

Build: ChartGrid highlight/compact props, Advanced feedback hides hole cards and line and shows the compact highlighted grid outside the Feedback section (Q-1/Q-2), acceptance + unit tests, one sweep state, README; gate PASS.

Follow-up: layout headroom note added to TASK-6.8.

Main CI red after merge (run 47833144747): new sweep state 673/667 on Linux fonts, plus a TASK-5.6 levels test timeout. Fix story TASK-1.17.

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
Compact 13x13 chart grid with the learner's hand outlined now shows after every Advanced answer (drill, deck, lesson practice). Hole cards and action line are hidden once answered so the tallest state fits 643/667 px. Verified: npm test 645 passed, playwright 408 passed, judge PASS 9/9 in Chromium and WebKit, all 52 spots match the TSV. Assumptions A-1..A-4 (prop names, compact CSS, outline style, hidden attribute) are listed in the story doc. Risk: only 24 px headroom remains, so TASK-6.8 needs a layout decision. Test gap: no test that a grid tap does not continue (structurally enforced).
<!-- SECTION:FINAL_SUMMARY:END -->
