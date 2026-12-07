File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.7 - See-the-tier-grid-with-my-hand-highlighted-after-a-Basic-answer.md

Task TASK-6.7 - See the tier grid with my hand highlighted after a Basic answer
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 70000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 14 total):
├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
│  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  ├─ TASK-2.1 - Open Home and start a Basic drill [completed]
│  │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│     │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│     └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
└─ TASK-8.4 - View all 169 hands coloured by tier [completed]
   ├─ TASK-1.3 - Compute every hand's tier from the chart [completed] (shown above)
   └─ TASK-8.1 - View the chart grid for a chosen seat and situation [completed]
      ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
      │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
      │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
      ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
      │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
      └─ TASK-2.9 - Choose any shipped activity from Home [completed]
         └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-6 - Learn from each answer [To Do]

Description:
--------------------------------------------------
As a learner, I want the 13x13 tier grid with my hand's cell highlighted in Basic feedback, so that I see where my hand sits among all 169 hands.

Reuses E08-S04's Tiers grid: each cell coloured by tier and showing its tier number 1-5 (1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash) beside the hand class, with the tier name in its accessible label. The hand's cell (the class, not the concrete suits) is highlighted with a non-colour marker.

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.

Covers: REQ-021, REQ-046, REQ-047

## Notes
Same shared grid component as E06-S06.

Plan key: E06-S07 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a Basic card for AhKd (AKo) is answered, When the feedback is shown, Then a 13x13 tier grid of 169 cells is shown with only the AKo cell highlighted [REQ-021.5]
- [ ] #2 Given the Basic feedback tier grid, When its cells are read, Then each shows its tier number beside the hand class (for example AA 1, 22 4, 72o 5) on its tier colour, and the counts are 6, 14, 21, 32 and 96 for tiers 1-5 [REQ-021.5, REQ-046.2]
- [ ] #3 Given the Basic feedback tier grid, When it is viewed in greyscale or read by a screen reader, Then each cell's tier is given by its number and accessible tier name and the highlighted cell by a non-colour marker and the words "your hand" [REQ-046.2]

Definition of Done:
--------------------------------------------------
- [ ] #1 e2e: Basic feedback with the grid has no horizontal scroll at 320 px and passes axe in Chromium and WebKit [REQ-021.5]
- [ ] #2 e2e: Basic feedback with the tier grid fits a 375 x 667 viewport without vertical scrolling in Chromium and WebKit [REQ-047.3]
- [ ] #3 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #4 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #5 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #6 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #7 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #8 No new request to another origin is added [REQ-049.1]
- [ ] #9 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #10 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

