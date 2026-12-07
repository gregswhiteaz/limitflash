File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-8.3 - Read-the-charts-justification-for-a-spot.md

Task TASK-8.3 - Read the chart's justification for a spot
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 68000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-8 - Browse the chart
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 8 total):
└─ TASK-8.1 - View the chart grid for a chosen seat and situation [completed]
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

Dependents (1 direct, 1 total):
└─ TASK-8 - Browse the chart [To Do]

Description:
--------------------------------------------------
As a learner, I want to read why the chart plays a spot the way it does, so that I learn the reasoning, not just the answers.

Each spot in the bundled chart has a justification text (the `justification` field of the spot in full-ring.json). It is shown under the grid and changes when another spot is picked.

## Requirements covered
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.

Covers: REQ-029

Plan key: E08-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the CO limpers grid, When it is shown, Then the CO limpers justification text from the bundled chart appears under the grid, starting "In the cutoff, with only the button and blinds behind" [REQ-029.4]
- [ ] #2 Given the CO limpers grid is shown, When the learner picks UTG unopened, Then the text under the grid changes to the UTG unopened justification [REQ-029.4]
- [ ] #3 Given all 47 drillable spots, When each is shown, Then each has a non-empty justification text read from the bundled chart [REQ-029.4]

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

