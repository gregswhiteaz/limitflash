---
id: TASK-8.1
title: View the chart grid for a chosen seat and situation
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
  - TASK-1.7
  - TASK-2.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-69
parent_task_id: TASK-8
priority: high
type: feature
ordinal: 39000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see the 13x13 chart grid for any drillable spot I pick, so that I can study the exact chart my drills are graded against.

Chart screen, registered in the Home route table (E02) as the Chart entry. The learner picks a seat (UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB) and a situation; only the 47 drillable spots can be picked, so UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine are not offered. Grid layout as in TLH Trainer: rows and columns A..2, pairs on the diagonal, suited above it, offsuit below. Each cell shows its hand class and an action letter (R raise, C call, F fold; K for the chart's call in the BB limpers spot) on a colour per action, and borderline cells carry a mark. Action colours use three palette tokens (raise, call, fold); K uses the call token. Switching seat keeps the situation when it is drillable for the new seat, otherwise falls back to the new seat's first drillable situation in level order (unopened for UTG to SB, limpers for BB).

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-005, REQ-010, REQ-029, REQ-046

## Notes
Reuse drillableSpots (E01-S05) and the legal-answer mapping (E01-S07) for K. A shared 13x13 grid component can later serve E06's spot and tier grids. TLH reference: limitholdem/src/advice/chart-print.ts.

Plan key: E08-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Chart screen, When the learner picks seat CO and situation limpers, Then the 13x13 grid for CO limpers is shown with 169 cells, pairs on the diagonal, suited hands above it and offsuit hands below it [REQ-029.1]
- [x] #2 Given seat MP with situation raise-and-calls shown, When the learner switches seat to UTG, Then the situation choices offer unopened and re-raise but not raise, raise-and-calls or re-raise-not-mine, and the grid falls back to UTG unopened [REQ-029.1]
- [x] #3 Given every seat and situation choice, When all pickable combinations are counted, Then there are exactly 47 and they equal the drillable spots [REQ-029.1]
- [x] #4 Given the CO limpers grid, When the cells are read, Then each shows its hand class and action letter (for example 22 C, AA R, 72o F), R cells use the raise colour token, C cells the call colour token and F cells the fold colour token, and the three tokens are three distinct colours [REQ-029.2]
- [x] #5 Given the CO limpers grid, When the borderline cells are read, Then K9s (fold, also call) and ATo (raise, also fold) carry the borderline mark and 22 does not [REQ-029.2]
- [x] #6 Given the BB limpers grid, When the cells are read, Then a hand whose chart action is call (for example 72o) shows K, and no cell shows C or F [REQ-029.2, REQ-005.3]
- [x] #7 Given any grid, When it is inspected with colours removed, Then each cell's action is still given by its visible letter and its accessible name, not by colour alone [REQ-029.2, REQ-046.2]
- [x] #8 Given the route table, When it is read, Then the Chart screen is registered as the Chart entry with its REQ-010.1 position, and given Home, When the learner picks Chart, Then the Chart screen opens and the learner can return to Home [REQ-010.1]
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
1. chart-grid.ts (pure): chartGrid, situationsFor, switchSeat, letters, first spot
2. ChartGrid (table semantics, tokens, borderline mark) + Chart screen with two selects; Chart route
3. Acceptance (incl. 47-spot loop) + unit tests, locked re-pins (Chart entry), one sweep state, README
4. Gates

Full spec: doit/TASK-8.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#2 reworded under Q-4 (autopilot, auto-accepted): UTG+1 raise-and-calls is not a drillable spot, so the start state is now MP raise-and-calls. AC order unchanged.

Autopilot: Q-1..Q-4 auto-accepted (recommended), see doit/TASK-8.1/qa.md. Re-pins unlocked under TASK-5.8, 7.6, 3.1, 4.1, 6.1 and sweep owners.

Build: chart-grid.ts (pure), ChartGrid table + Chart screen with Seat/Situation selects, action colour tokens, Chart route, acceptance + unit tests, locked re-pins (Chart entry), one sweep state, README; gate PASS.

Follow-up: TASK-2.15 AC#6 added (chart action-token contrast under the TLH palette). REQ-029 tap/fit already owned by TASK-8.2 AC#1.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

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
Added the Chart screen (#/chart, Home position 5): seat and situation selects, a 13x13 table with action letters, colours, borderline marks and spoken cell text. The grid is a separate component that TASK-6.4 can reuse. Verified: npm test 625 passed, Playwright 396 passed, judge PASS 13/13 in Chromium and WebKit at 320/375 px, all 47 spots x 169 cells matched the TSV, axe 0 violations. Assumptions A-1..A-4 to review; AC#2 was reworded (Q-4). Five locked tests were re-pinned by appending the Chart entry only. Follow-ups: re-check action-token contrast under TASK-2.15; the REQ-029 fit criterion belongs to TASK-8.2.
<!-- SECTION:FINAL_SUMMARY:END -->
