File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.13 - Keep-my-hands-label-readable-in-the-compact-Basic-tier-grid.md

Task TASK-6.13 - Keep my hand's label readable in the compact Basic tier grid
==================================================

Status: ○ To Do
Priority: Medium
Ordinal: 114000
Created: 2026-12-07 16:12 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: doc-77

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 15 total):
└─ TASK-6.7 - See the tier grid with my hand highlighted after a Basic answer [completed]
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

Description:
--------------------------------------------------
Follow-up from TASK-6.7 (doc-77, judge J-1-01, MEDIUM). Below 560 px the Basic feedback tier grid uses 8 px two-line text, and the 3 px inset highlight outline (outline-offset -3px) covers the top ~3 px of the hand-class text in the highlighted cell (Chromium and WebKit). The learner's own hand is the hardest cell to read. Change the compact highlight so the hand text is fully visible while keeping a non-colour marker, and pin it in the layout sweep (the current check only tests label width > 1 px).

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given Basic feedback at 320 and 375 px wide, When the highlighted cell is inspected, Then the hand-class text box does not intersect the highlight marker (outline or border) and is fully inside the cell [REQ-046.2]
- [ ] #2 Given the compact tier grid in greyscale, When it is viewed, Then only the dealt hand's cell carries a visible non-colour marker and the Basic feedback still fits at 375x667 (#app-root bottom <= 659) [REQ-046.2, REQ-047]

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

