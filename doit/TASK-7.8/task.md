File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.8 - Hear-when-a-new-situation-level-unlocks.md

Task TASK-7.8 - Hear when a new situation level unlocks
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 65000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 34 total):
├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
│  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
│  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│  │     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  │     │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │     │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│  │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  │           ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│  │           └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│  │              └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
│     └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
│  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
│  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
│  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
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
└─ TASK-7.4 - See a summary of my deck when it ends [completed]
   ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
   ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
   ├─ TASK-7.3 - Play a 20-card deck with a progress count [completed]
   │  ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
   │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  ├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
   │  │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  │  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  │  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
   │  │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   │  │  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
   │  │  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
   │  │  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
   │  │  │  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
   │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  │  │  ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
   │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  │  │  ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
   │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  │  │  └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   │  │  └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
   │  └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed]
   │     ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │     ├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
   │     │  └─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
   │     ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
   │     ├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed] (shown above)
   │     ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
   │     └─ TASK-7.2 - Build a deck with due cards first, then new cards [completed] (shown above)
   └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed] (shown above)

Dependents (2 direct, 3 total):
├─ TASK-7 - Review the deck [To Do]
└─ TASK-9.10 - See a rank change in the deck summary [To Do]
   └─ TASK-9 - Track mastery and rank [To Do]

Description:
--------------------------------------------------
As a learner, I want to be told when my answers unlock a new situation level, so that I know new kinds of spots will now appear in my decks.

Level rules are E05-S06 (levels: 1 unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence). When an answer unlocks a level, that answer's feedback shows 'Level <n> unlocked: <situations>' and the deck summary names it the same way. Retry answers never unlock (E07-S06). Unlocks take effect from the next deck built.

## Requirements covered
- REQ-019 (Must): Situation levels — The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.

Covers: REQ-019, REQ-027

## Notes
Situation names as used elsewhere in the UI (E05-S09 / E08-S01); keep one formatter.

Plan key: E07-S07 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given level 1 is newest with 49 answered level-1 cards of which 44 are Correct, When the learner answers a level-1 card Correct in a deck, Then the feedback shows "Level 2 unlocked: limpers" [REQ-019.6]
- [ ] #2 Given level 2 unlocked during a deck, When the deck's summary shows, Then it shows "Level 2 unlocked: limpers" [REQ-019.6, REQ-027.3]
- [ ] #3 Given an answer unlocks level 5, When its feedback shows, Then it reads "Level 5 unlocked: re-raise, re-raise-not-mine" [REQ-019.6]
- [ ] #4 Given an answer that does not unlock a level, When its feedback and the deck summary show, Then neither shows a level-unlocked notice [REQ-019.6]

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

