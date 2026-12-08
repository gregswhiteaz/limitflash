File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.14 - Keep-the-dealt-hands-label-clear-of-the-highlight-ring-on-wide-screens.md

Task TASK-6.14 - Keep the dealt hand's label clear of the highlight ring on wide screens
==================================================

Status: ○ To Do
Priority: Medium
Ordinal: 117000
Created: 2026-12-08 00:17 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 16 total):
└─ TASK-6.13 - Keep my hand's label readable in the compact Basic tier grid [completed]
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
Found while specifying TASK-6.13 (measured): from 560 px wide (e.g. 1280) the compact tier grid shows one-line 12 px text in 13 px rows, and the 3 px inset --ink-dark highlight ring overlaps the hand-class text by about 3.5 px vertically in every cell. The Advanced compact chart grid shares the same highlight rule and likely has the same overlap (not measured). TASK-6.13 fixed only widths below 560 px.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given Basic feedback at 560 and 1280 px wide, When the dealt hand's cell is inspected, Then the hand-class text box does not intersect the highlight marker and is fully inside the cell
- [ ] #2 Given Advanced feedback with the compact chart grid at 375, 560 and 1280 px, When the dealt hand's cell is inspected, Then its label does not intersect the highlight marker, or the story records with a measurement that it never did
- [ ] #3 Given both feedback screens at 375x667, When the marker change is applied, Then each still fits (#app-root bottom <= 659) and only the dealt cell carries a visible non-colour marker

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

