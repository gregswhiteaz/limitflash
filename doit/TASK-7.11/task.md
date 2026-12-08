File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.11 - Favour-hands-near-the-decision-edge-in-new-Advanced-cards.md

Task TASK-7.11 - Favour hands near the decision edge in new Advanced cards
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 88000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 27 total):
├─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
├─ TASK-5.11 - Deal re-raise cards only with hands my open-raise could hold [completed]
│  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
│  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  │  │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│  │  │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│  │  │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
│  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │        ├─ TASK-1.10 - Name every seat with its seat group [completed]
│  │        │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  │        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│  │        │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  └─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
│     ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
│     │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│     ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed] (shown above)
│     ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
│     │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│     ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
│     │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│     └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
│        ├─ TASK-1.9 - Build the answer record for every answered card [completed]
│        │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│        │     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│        │     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed] (shown above)
│        │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│        │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│        └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
│           └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
└─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
   ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │     └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed] (shown above)
   └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
      ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
      ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
      └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-7 - Review the deck [To Do]

Description:
--------------------------------------------------
As a learner, I want new Advanced cards to favour hands near the spot's decision edge, so that I spend my reps on real decisions instead of trivial folds.

Replaces E07-S02's uniform hand pick for new Advanced and Focus cards (REQ-025.5 'then a hand class by REQ-026'). In a spot, an edge hand has chart action call or raise, or its tier (E01-S03) is the weakest tier the spot plays (weakest tier among hands with call/raise) or one tier weaker. Every other hand in the spot is an obvious fold. Obvious folds are at most 20% rounded down of the deck's new Advanced cards (20 new -> max 4; 8 new -> max 1; 4 new -> 0). Edge hands are drawn uniformly within the spot. Fit: seeded test over 1,000 decks. For re-raise spots, both edge and fold picks are drawn only from the reachable hands E05-S11 exposes (REQ-018).

## Requirements covered
- REQ-018 (Should): Reachable hands in re-raise spots — When the app deals a re-raise card, the app shall deal only a hand that the user's earlier raise could have come from.
- REQ-026 (Should): Advanced new-card mix — When the app picks a hand class for a new Advanced card, the app shall favour hands near the spot's decision edge.

Covers: REQ-018, REQ-026

## Notes
Pick a spot first (REQ-025.5), then draw edge vs fold under the remaining fold budget.

Plan key: E07-S13 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the CO unopened spot, When its hands are classified, Then every hand whose action is call or raise is an edge hand, every folded hand whose tier is the weakest tier CO unopened plays or one tier weaker is an edge hand, and every other hand is an obvious fold [REQ-026.1, REQ-026.2]
- [ ] #2 Given UTG unopened (raises only Premium and Strong), When its hands are classified, Then folded Playable hands are edge hands and folded Speculative and Trash hands are obvious folds [REQ-026.1, REQ-026.2]
- [ ] #3 Given a fixed seed and all levels unlocked, When 1,000 Advanced decks are built from an empty history, Then in every deck obvious folds are at most 20% (rounded down) of its new Advanced cards [REQ-026.3]
- [ ] #4 Given a deck with 4 new Advanced cards, When it is built, Then none of them is an obvious fold [REQ-026.3]
- [ ] #5 Given a fixed seed, When 100,000 new edge-hand picks are made in BTN unopened, Then every edge hand of that spot is picked and each within 20% of the uniform share [REQ-026.4]
- [ ] #6 Given a fixed seed and all levels unlocked, When deck building picks 10,000 new Advanced cards in re-raise spots, Then every hand class picked for UTG to BTN or SB is one whose action is raise in that seat's unopened spot, and every hand class picked for BB is one whose action is raise in the BB limpers spot [REQ-018.1, REQ-018.2]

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

