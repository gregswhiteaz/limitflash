File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-5.11 - Deal-re-raise-cards-only-with-hands-my-open-raise-could-hold.md

Task TASK-5.11 - Deal re-raise cards only with hands my open-raise could hold
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 87000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-5 - Drill Advanced: make the play
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 22 total):
├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
│  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │  │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│  │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
│     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│        ├─ TASK-1.10 - Name every seat with its seat group [completed]
│        │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│        │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
└─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
   ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed] (shown above)
   ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
   │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
   │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
      ├─ TASK-1.9 - Build the answer record for every answered card [completed]
      │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
      │     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
      │     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
      │     │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
      │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
      │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
      └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
         └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)

Dependents (2 direct, 3 total):
├─ TASK-5 - Drill Advanced: make the play [To Do]
└─ TASK-7.11 - Favour hands near the decision edge in new Advanced cards [To Do]
   └─ TASK-7 - Review the deck [To Do]

Description:
--------------------------------------------------
As a learner, I want re-raise cards to hold only hands I would have raised with first, so that the spots stay realistic and I never defend a 72o I would not have opened.

For a re-raise card in UTG..BTN or SB, the hand class's chart action is raise in that seat's unopened spot. For BB re-raise, the hand's action is raise in the BB limpers spot. Applies only to the re-raise situation (not re-raise-not-mine). The reachable-hand rule is exposed as one function (seat -> hand classes that may appear in its re-raise spot) so E07's deck builder (E07-S13) picks new re-raise cards from the same set.

## Requirements covered
- REQ-018 (Should): Reachable hands in re-raise spots — When the app deals a re-raise card, the app shall deal only a hand that the user's earlier raise could have come from.

Covers: REQ-018

## Notes
A borderline cell whose action is raise counts as a raise (the rule reads the cell's action).

Plan key: E05-S11 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given each re-raise spot from UTG to BTN and SB and a fixed seed, When 10,000 re-raise cards are dealt, Then every hand class's action is raise in that seat's unopened spot [REQ-018.1]
- [ ] #2 Given the BB re-raise spot and a fixed seed, When 10,000 cards are dealt, Then every hand class's action is raise in the BB limpers spot [REQ-018.2]
- [ ] #3 Given the UTG re-raise spot, When 10,000 cards are dealt, Then 72o never appears and every hand class that raises in UTG unopened appears at least once [REQ-018.1]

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

