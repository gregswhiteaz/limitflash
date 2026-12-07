File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-8.1 - View-the-chart-grid-for-a-chosen-seat-and-situation.md

Task TASK-8.1 - View the chart grid for a chosen seat and situation
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 39000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-8 - Browse the chart
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 7 total):
├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
└─ TASK-2.9 - Choose any shipped activity from Home [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (6 direct, 9 total):
├─ TASK-6.4 - See the spot's chart grid with my hand highlighted after an Advanced answer [To Do]
│  └─ TASK-6 - Learn from each answer [To Do]
├─ TASK-8 - Browse the chart [To Do]
├─ TASK-8.2 - See a chart cell's details [To Do]
│  └─ TASK-8 - Browse the chart [To Do] (shown above)
├─ TASK-8.3 - Read the chart's justification for a spot [To Do]
│  └─ TASK-8 - Browse the chart [To Do] (shown above)
├─ TASK-8.4 - View all 169 hands coloured by tier [To Do]
│  ├─ TASK-6.7 - See the tier grid with my hand highlighted after a Basic answer [To Do]
│  │  └─ TASK-6 - Learn from each answer [To Do] (shown above)
│  ├─ TASK-8 - Browse the chart [To Do] (shown above)
│  └─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
│     └─ TASK-9 - Track mastery and rank [To Do]
└─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)

Description:
--------------------------------------------------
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

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the Chart screen, When the learner picks seat CO and situation limpers, Then the 13x13 grid for CO limpers is shown with 169 cells, pairs on the diagonal, suited hands above it and offsuit hands below it [REQ-029.1]
- [ ] #2 Given seat UTG+1 with situation raise-and-calls shown, When the learner switches seat to UTG, Then the situation choices offer unopened and re-raise but not raise, raise-and-calls or re-raise-not-mine, and the grid falls back to UTG unopened [REQ-029.1]
- [ ] #3 Given every seat and situation choice, When all pickable combinations are counted, Then there are exactly 47 and they equal the drillable spots [REQ-029.1]
- [ ] #4 Given the CO limpers grid, When the cells are read, Then each shows its hand class and action letter (for example 22 C, AA R, 72o F), R cells use the raise colour token, C cells the call colour token and F cells the fold colour token, and the three tokens are three distinct colours [REQ-029.2]
- [ ] #5 Given the CO limpers grid, When the borderline cells are read, Then K9s (fold, also call) and ATo (raise, also fold) carry the borderline mark and 22 does not [REQ-029.2]
- [ ] #6 Given the BB limpers grid, When the cells are read, Then a hand whose chart action is call (for example 72o) shows K, and no cell shows C or F [REQ-029.2, REQ-005.3]
- [ ] #7 Given any grid, When it is inspected with colours removed, Then each cell's action is still given by its visible letter and its accessible name, not by colour alone [REQ-029.2, REQ-046.2]
- [ ] #8 Given the route table, When it is read, Then the Chart screen is registered as the Chart entry with its REQ-010.1 position, and given Home, When the learner picks Chart, Then the Chart screen opens and the learner can return to Home [REQ-010.1]

Definition of Done:
--------------------------------------------------
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

