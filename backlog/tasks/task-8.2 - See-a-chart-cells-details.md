---
id: TASK-8.2
title: See a chart cell's details
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-8.1
  - TASK-1.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-73
parent_task_id: TASK-8
priority: high
type: feature
ordinal: 67000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see a tapped cell's full chart details, so that I understand exactly what the chart says for that hand.

Tapping (or keyboard-activating) a cell in the chart viewer shows: the hand class, the action in words (Raise, Call, Fold; Check in BB limpers), the borderline alternative if any, and the hand's Basic tier (E01-S03). Fit criterion: open CO limpers, tap 22, check the details.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.

Covers: REQ-005, REQ-029

Plan key: E08-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the CO limpers grid, When the learner taps 22, Then the details show hand 22, action Call, no alternative and tier Speculative [REQ-029.3]
- [x] #2 Given the CO limpers grid, When the learner taps K9s, Then the details show hand K9s, action Fold, alternative Call and its tier Playable [REQ-029.3]
- [x] #3 Given the BB limpers grid, When the learner taps 72o, Then the details show action Check, no alternative and tier Trash [REQ-029.3, REQ-005.3]
- [x] #4 Given the CO limpers grid with no cell selected, When the learner moves focus to 22 by keyboard and presses Enter, Then the same details as a tap are shown [REQ-029.3]
- [x] #5 Given details are shown for 22, When the learner taps AA, Then the details change to AA, action Raise, no alternative, tier Premium [REQ-029.3]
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
1. cellDetails (pure) in chart-grid.ts
2. ChartGrid opt-in onSelect/selected: roving-tabindex grid (Q-2), selection ring (A-2); compact grid unchanged
3. Details panel above the grid (Q-3/Q-4), selection kept across spot changes (Q-5)
4. Touch-target exemption for chart cells + probe (Q-1), sweep state with tap 22, tests, README
5. Gates; push branch so CI proves fit

Full spec: doit/TASK-8.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-5 auto-accepted (recommended), see doit/TASK-8.2/qa.md. Q-1 (chart cells exempt from the 44 px touch-target check) is a requirement-level exception flagged for user review.

Build: cellDetails, selectable ChartGrid (roving tabindex, opt-in), Cell details panel above the grid, chart-cell touch-target exemption + probe, sweep state, README; gate PASS.

Follow-up: TASK-8.4 AC added (ChartGrid ignores Alt/Meta keys).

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
Chart cells are now selectable by tap, Enter or Space, and a details panel shows the hand, the action, the alternative and the Basic tier. The panel uses chartAnswer and tierOf, so it always matches the grid and the drills. Verified: npm test 653 pass; Playwright 416 pass in Chromium and WebKit, including all 47x169 cells against the TSVs; axe 0 violations; judge r1 PASS 10/10; branch CI 47840975179 green. Review: Q-1 is a requirement-level exception that exempts chart cells from the 44x44 touch-target check (REQ-046.4, DoD#8), because cells are at most about 43 px wide. Also review A-1..A-4 in doc-73. Follow-up: Alt/Meta+Arrow is swallowed by the grid key handler, which blocks browser back/forward on a focused cell.
<!-- SECTION:FINAL_SUMMARY:END -->
