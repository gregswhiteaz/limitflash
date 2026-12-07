File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.5 - Compare-my-answer-with-the-chart-answer-and-its-also-OK-alternative.md

Task TASK-6.5 - Compare my answer with the chart answer and its also-OK alternative
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 62000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 01:25 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 19 total):
└─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
   ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │  │     ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │  │     │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   │  │     └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  │  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │  │  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  │  └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-1.10 - Name every seat with its seat group [completed]
   │     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
   │     │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │     │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │     └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
      ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
      ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
      ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
      │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
      │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
      └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
         ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
         ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
         └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)

Dependents (2 direct, 2 total):
├─ TASK-6 - Learn from each answer [To Do]
└─ TASK-6.8 - See Time's up and the chart answer when a card times out [To Do]
   └─ TASK-6 - Learn from each answer [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to see my answer next to the chart answer, with any borderline alternative marked "also OK", so that I learn the exact play and where the chart allows a second choice.

Advanced feedback shows 'Your answer: <action>' and 'Chart: <action>'. In the BB limpers spot the chart's call is shown as Check (REQ-005.3). For a borderline cell the alternative is shown as "<action> also OK" whatever the learner answered; non-borderline cells show no "also OK". Basic feedback already shows the picked tier and the hand's tier (E06-S01). Actions are words, not colour alone.

## Requirements covered
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-005, REQ-021, REQ-046

## Notes
Cell action and alternative come from E01-S02's decoded cell; Check mapping from E01-S07.

Plan key: E06-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given an Advanced card KQo in LJ unopened (cell raise, not borderline), When the learner answers Call, Then the feedback shows the learner's answer Call and the chart answer Raise, and no "also OK" text [REQ-021.2]
- [ ] #2 Given an Advanced card JJ in UTG+1 raise (cell raise, also call), When the learner answers Raise, Then the feedback shows the learner's answer Raise, the chart answer Raise and "Call also OK" [REQ-021.2]
- [ ] #3 Given an Advanced card AJo in UTG unopened (cell raise, also fold), When the learner answers Fold, Then the feedback shows the learner's answer Fold, the chart answer Raise and "Fold also OK" [REQ-021.2]
- [ ] #4 Given an Advanced card 72o in BB limpers (cell call), When the learner answers Raise, Then the chart answer is shown as Check and the word Call does not appear [REQ-021.2, REQ-005.3]
- [ ] #5 Given any Advanced feedback, When the answers are read in greyscale or by a screen reader, Then the learner's answer, the chart answer and any alternative are given as action words, not by colour alone [REQ-046.2]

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
From TASK-6.2 spec: Advanced feedback is one row (grade badge + Continue) under the answered card and ends at ~647 px of 667 on the longest line. Adding a reason, chart grid or answer lines below will not fit 375x667; this story's spec must decide the layout (e.g. replace the answer row or a scrolling feedback panel).

