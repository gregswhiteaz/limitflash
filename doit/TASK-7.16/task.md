File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.16 - Keep-the-answer-timer-fixed-for-the-whole-deck.md

Task TASK-7.16 - Keep the answer timer fixed for the whole deck
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 96000
Created: 2026-12-06 05:30 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2, doc-3

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 39 total):
├─ TASK-7.5 - Retry a card I got wrong later in the same deck [completed]
│  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
│  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
│  │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│  │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│  │  │     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  │  │     │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │  │     │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  │  │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│  │  │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  │  │           ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│  │  │           └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│  │  │              └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
│  │     └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  └─ TASK-7.4 - See a summary of my deck when it ends [completed]
│     ├─ TASK-1.10 - Name every seat with its seat group [completed]
│     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
│     ├─ TASK-7.3 - Play a 20-card deck with a progress count [completed]
│     │  ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
│     │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│     │  ├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
│     │  │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│     │  │  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
│     │  │  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│     │  │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     │  │  │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│     │  │  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│     │  │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│     │  │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│     │  │  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
│     │  │  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
│     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
│     │  │  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│     │  │  │  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  │  │  │        ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
│     │  │  │  │        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│     │  │  │  │        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│     │  │  │  │        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  │  │  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
│     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│     │  │  │  ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
│     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│     │  │  │  ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
│     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│     │  │  │  └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│     │  │  └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
│     │  └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed]
│     │     ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│     │     ├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
│     │     │  └─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│     │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
│     │     ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
│     │     │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     │     │  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│     │     │  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│     │     │  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│     │     │  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│     │     │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
│     │     ├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
│     │     │  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
│     │     │  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
│     │     │  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│     │     │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│     │     │  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
│     │     │  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
│     │     ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
│     │     └─ TASK-7.2 - Build a deck with due cards first, then new cards [completed] (shown above)
│     └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed] (shown above)
├─ TASK-7.13 - Get decks of the size I chose in Settings [completed]
│  ├─ TASK-7.3 - Play a 20-card deck with a progress count [completed] (shown above)
│  ├─ TASK-7.15 - Keep my deck and each answer stored as I play [completed] (shown above)
│  └─ TASK-10.2 - Choose my deck size in Settings [completed]
│     ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
│     └─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
└─ TASK-10.4 - Answer against a countdown that times the card out at zero [completed]
   ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   ├─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
   ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed] (shown above)
   └─ TASK-10.3 - Choose an answer timer in Settings [completed]
      └─ TASK-10.2 - Choose my deck size in Settings [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-7 - Review the deck [To Do]

Description:
--------------------------------------------------
As a learner, I want the answer timer kept fixed from the start of each deck, so that changing the timer never alters a deck I am already playing.

The answer timer (E10-S02/S03: Off, 3 s, 5 s or 10 s) is read when a deck starts and kept for that deck, like the deck size (E07-S11); a change applies from the next deck. A card that times out counts as answered Wrong (REQ-008, E10-S03) and gets a retry card like any Wrong answer (REQ-023.4, E07-S06). Priority High because AC2 confirms the Must clause REQ-023.4 for time-outs.

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.

Covers: REQ-023, REQ-033

Plan key: E07-S15 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the timer is Off when a deck starts, When the learner sets the timer to 3 s during the deck, Then the rest of that deck shows no countdown and the next deck's cards count down from 3 [REQ-033.2]
- [ ] #2 Given a Basic deck with a 3 s timer, When card 2 times out, Then it counts as answered Wrong and its retry appears as card 6 [REQ-023.4]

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

