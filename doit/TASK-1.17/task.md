File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-1.17 - Make-the-Advanced-feedback-chart-grid-fit-on-CI-and-stop-the-levels-drill-test-timing-out.md

Task TASK-1.17 - Make the Advanced feedback chart grid fit on CI and stop the levels drill test timing out
==================================================

Status: ○ To Do
Priority: High
Ordinal: 113000
Created: 2026-12-07 13:45 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-1 - Trust every answer to the chart
References: doc-71

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 21 total):
└─ TASK-6.4 - See the spot's chart grid with my hand highlighted after an Advanced answer [completed]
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

Description:
--------------------------------------------------
Main CI run 47833144747 went red after TASK-6.4 merged.
1) e2e/layout-sweep.spec.ts state 'Advanced drill feedback with chart grid, deck progress, End deck and level 6 unlocked, longest line' fails in all 6 projects on the Linux CI runner: scrollHeight 673 > clientHeight 667 (the TASK-6.4 spec measured 643 on macOS fonts). The tallest Advanced feedback must fit 375x667 on CI fonts too (REQ-047.3).
2) src/ui/AdvancedDrill.levels.test.tsx (locked, TASK-5.6) 'the drill screen deals 50 unopened cards on a fresh install and limpers cards once 45 of the last 50 level-1 answers are Correct' timed out at the default 5000 ms on CI. It renders 50+ drill screens; it needs the project's 30_000 timeout for heavy loops. No assertion may be weakened.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the CI runner (Linux, Playwright container), When the layout sweep runs the tallest Advanced feedback state with the chart grid, deck progress, End deck and the level 6 notice, Then it fits 375x667 with no vertical scroll in Chromium and WebKit, with at least 8 px to spare measured on CI
- [ ] #2 Given the TASK-6.4 chart-grid feedback, When it is shown after the fix, Then the grid still has 169 cells with the hand's cell outlined and named '…, your hand', and every other TASK-6.4 acceptance test passes unchanged
- [ ] #3 Given src/ui/AdvancedDrill.levels.test.tsx, When it runs on CI, Then its 50-card loop test ends with the bare 30_000 timeout and passes, with every assertion unchanged
- [ ] #4 Given main after this story merges, When CI runs, Then every job is green

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

