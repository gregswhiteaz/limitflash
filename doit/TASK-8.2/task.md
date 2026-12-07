File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-8.2 - See-a-chart-cells-details.md

Task TASK-8.2 - See a chart cell's details
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 67000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-8 - Browse the chart
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 9 total):
├─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
└─ TASK-8.1 - View the chart grid for a chosen seat and situation [completed]
   ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   └─ TASK-2.9 - Choose any shipped activity from Home [completed]
      └─ TASK-2.1 - Open Home and start a Basic drill [completed]
         └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-8 - Browse the chart [To Do]

Description:
--------------------------------------------------
As a learner, I want to see a tapped cell's full chart details, so that I understand exactly what the chart says for that hand.

Tapping (or keyboard-activating) a cell in the chart viewer shows: the hand class, the action in words (Raise, Call, Fold; Check in BB limpers), the borderline alternative if any, and the hand's Basic tier (E01-S03). Fit criterion: open CO limpers, tap 22, check the details.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.

Covers: REQ-005, REQ-029

Plan key: E08-S02 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the CO limpers grid, When the learner taps 22, Then the details show hand 22, action Call, no alternative and tier Speculative [REQ-029.3]
- [ ] #2 Given the CO limpers grid, When the learner taps K9s, Then the details show hand K9s, action Fold, alternative Call and its tier Playable [REQ-029.3]
- [ ] #3 Given the BB limpers grid, When the learner taps 72o, Then the details show action Check, no alternative and tier Trash [REQ-029.3, REQ-005.3]
- [ ] #4 Given the CO limpers grid with no cell selected, When the learner moves focus to 22 by keyboard and presses Enter, Then the same details as a tap are shown [REQ-029.3]
- [ ] #5 Given details are shown for 22, When the learner taps AA, Then the details change to AA, action Raise, no alternative, tier Premium [REQ-029.3]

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

