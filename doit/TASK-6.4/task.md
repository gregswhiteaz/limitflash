File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.4 - See-the-spots-chart-grid-with-my-hand-highlighted-after-an-Advanced-answer.md

Task TASK-6.4 - See the spot's chart grid with my hand highlighted after an Advanced answer
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 51000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 01:51 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 20 total):
├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
│  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
│  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│  │  │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  │  │     ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │  │     │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  │  │     └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│  │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│  │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│  │  │  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  │  │  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│  │  │  └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
│  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
│  │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│  │     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     ├─ TASK-1.10 - Name every seat with its seat group [completed]
│  │     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  │     │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│  │     │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │     └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
│     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│     ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│     │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│     │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│     └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│        ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│        ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│        └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
└─ TASK-8.1 - View the chart grid for a chosen seat and situation [completed]
   ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   └─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-6 - Learn from each answer [To Do]

Description:
--------------------------------------------------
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

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given an Advanced card AKs in HJ raise is answered, When the feedback is shown, Then the HJ raise 13x13 grid is shown with 169 cells and only the AKs cell highlighted [REQ-021.4]
- [ ] #2 Given an Advanced card 72o in BB limpers is answered, When the feedback grid is shown, Then it is the BB limpers grid, the 72o cell shows K and is highlighted [REQ-021.4]
- [ ] #3 Given an Advanced card dealt in CO limpers, When the feedback grid is read, Then each cell shows its action letter and borderline cells such as K9s carry the borderline mark, matching the chart viewer's CO limpers grid [REQ-021.4, REQ-046.2]
- [ ] #4 Given the feedback grid, When it is viewed in greyscale or read by a screen reader, Then the highlighted cell is identifiable by a non-colour marker and an accessible name such as "AKs, raise, your hand" [REQ-046.2]

Definition of Done:
--------------------------------------------------
- [ ] #1 e2e: Advanced feedback with the grid has no horizontal scroll at 320 px and passes axe in Chromium and WebKit [REQ-021.4]
- [ ] #2 e2e: Advanced feedback with the grid fits a 375 x 667 viewport without vertical scrolling in Chromium and WebKit [REQ-047.3]
- [ ] #3 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #4 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #5 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #6 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #7 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #8 No new request to another origin is added [REQ-049.1]
- [ ] #9 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #10 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

Implementation Notes:
--------------------------------------------------
From TASK-6.2 spec: Advanced feedback is one row (grade badge + Continue) under the answered card and ends at ~647 px of 667 on the longest line. Adding a reason, chart grid or answer lines below will not fit 375x667; this story's spec must decide the layout (e.g. replace the answer row or a scrolling feedback panel).

From TASK-6.3 spec: after TASK-6.3 the Advanced feedback hides the table diagram and ends at ~491 px of 667 at 375 wide (176 px free). A ~343 px 13x13 grid will not fit below it; this story must rework the feedback layout (e.g. hide hole cards/answers or show the grid in place of the card).

