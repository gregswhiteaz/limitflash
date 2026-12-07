File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-8.4 - View-all-169-hands-coloured-by-tier.md

Task TASK-8.4 - View all 169 hands coloured by tier
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 69000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 14:32 (UTC)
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

Dependents (3 direct, 5 total):
├─ TASK-6.7 - See the tier grid with my hand highlighted after a Basic answer [To Do]
│  └─ TASK-6 - Learn from each answer [To Do]
├─ TASK-8 - Browse the chart [To Do]
└─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
   └─ TASK-9 - Track mastery and rank [To Do]

Description:
--------------------------------------------------
As a learner, I want a Tiers view of the 169 hands coloured by their Basic tier, so that I can study the tiers my Basic drill grades me on.

A 'Tiers' view in the chart viewer shows the 13x13 grid of 169 hands, each cell coloured by its tier (E01-S03), with a legend of the five tiers and their one-line definitions: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere". Tiers must also be conveyed by text, not colour alone: each cell shows a visible tier number 1-5 (1 = Premium ... 5 = Trash, the Basic keyboard shortcuts) beside the hand class, and its accessible name includes the tier name; the legend pairs each number with its tier.

## Requirements covered
- REQ-004 (Must): Tiers derived from the chart — The app shall assign each of the 169 hand classes exactly one tier computed from the chart by the rules in this requirement.
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-004, REQ-029, REQ-046

## Notes
E06's Basic feedback tier grid (REQ-021.5) can reuse this view's grid.

Plan key: E08-S04 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the Chart screen, When the learner opens the Tiers view, Then a 13x13 grid of all 169 hands is shown with each cell coloured by its tier, for example AA Premium, 22 Speculative, 72o Trash [REQ-029.5]
- [ ] #2 Given the Tiers view, When the cells are counted by tier, Then there are 6 Premium, 14 Strong, 21 Playable, 32 Speculative and 96 Trash [REQ-029.5]
- [ ] #3 Given the Tiers view, When the legend is read, Then it lists 1 Premium, 2 Strong, 3 Playable, 4 Speculative and 5 Trash with their colours and the definitions "re-raises even an early raise", "opens from under the gun", "opens from the middle seats", "plays only from late seats or behind limpers" and "folds everywhere" [REQ-029.5, REQ-004.8]
- [ ] #4 Given the Tiers view, When a cell is inspected, Then it shows a visible tier number beside the hand class (1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash, matching the Basic shortcuts; for example AA 1, 22 4, 72o 5) and its accessible name includes the tier name, so the tier is not conveyed by colour alone [REQ-046.2, REQ-029.5]
- [ ] #5 Given the Tiers view is shown, When the learner picks a seat and situation, Then the spot grid replaces it, and the Tiers view can be reopened [REQ-029.5]
- [ ] #6 Given a focused cell in the Chart screen's selectable grid (ChartGrid from TASK-8.2), When the learner presses Alt+ArrowLeft, Cmd+ArrowRight or Ctrl+Enter, Then the key is not default-prevented (browser back/forward still work), the active cell does not move and nothing is selected [REQ-046.3]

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

Implementation Notes:
--------------------------------------------------
AC added from TASK-8.2 follow-up (doc-73): ChartGrid onKeyDown must ignore keys with Alt/Meta (code review MINOR ChartGrid.tsx:62, judge J-1-01).

