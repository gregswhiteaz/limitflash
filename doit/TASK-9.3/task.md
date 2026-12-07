File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-9.3 - Reach-the-Solid-and-Casino-ready-ranks.md

Task TASK-9.3 - Reach the Solid and Casino-ready ranks
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 58000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-9 - Track mastery and rank
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 37 total):
└─ TASK-9.2 - Earn the Apprentice and Regular ranks [completed]
   ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
   │  └─ TASK-1.4 - Grade a Basic tier answer [completed]
   │     └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │        └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │           └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
   │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │  │           ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  │           └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │  │              └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
   ├─ TASK-7.5 - Retry a card I got wrong later in the same deck [completed]
   │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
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
   └─ TASK-9.1 - See my mastery per category on Progress [completed]
      ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
      ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
      ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
      ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
      ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
      └─ TASK-7.5 - Retry a card I got wrong later in the same deck [completed] (shown above)

Dependents (3 direct, 3 total):
├─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-9.9 - See what I need for the next rank [To Do]
│  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
└─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
   └─ TASK-9 - Track mastery and rank [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to reach Casino-ready only when my recent Advanced play meets the full rule, so that I know my preflop play is ready for a casino table (G-2).

REQ-031.4 Solid: Regular met, all 6 levels unlocked and accuracy >= 90.0% over the last 200 Advanced cards. REQ-031.5 Casino-ready: Solid met, accuracy >= 95.0% over the last 200 Advanced cards, each of the 8 drillable situations (unopened, limpers, raise, raise-and-calls, re-raise, re-raise-not-mine, blind-defence-early, blind-defence) appears in those 200 cards, and no Major error in the last 100 Advanced cards. Raw-ratio comparison; retry records excluded. Extends E09-S04's rank function; Progress shows the resulting rank.

## Requirements covered
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-031

## Notes
Unlocking level 6 needs at least 250 Advanced cards, so Solid always has 200 Advanced cards to measure.

Plan key: E09-S05 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given Regular is met and all 6 levels are unlocked, When the last 200 Advanced cards have 180 Correct or Acceptable (90.0%), Then the rank is Solid; and with 179 of 200 (89.5%), Then it is Regular [REQ-031.4]
- [ ] #2 Given Regular is met, levels 1 to 5 are unlocked and the last 200 Advanced cards are all Correct, When the rank is computed, Then it is Regular [REQ-031.4]
- [ ] #3 Given Solid is met, the last 200 Advanced cards hold all 8 situations and no Major error is in the last 100, When those 200 cards have 190 Correct or Acceptable (95.0%), Then the rank is Casino-ready and Progress shows "Casino-ready"; and with 189 of 200 (94.5%), Then it is Solid [REQ-031.5]
- [ ] #4 Given Solid is met and the last 200 Advanced cards are 196 Correct with no Major error but include no blind-defence-early card, When the rank is computed, Then it is Solid [REQ-031.5]
- [ ] #5 Given Solid is met and the last 200 Advanced cards are 196 Correct and hold all 8 situations, When the single Major error is the 100th most recent Advanced card, Then the rank is Solid; and when it is the 101st most recent, Then the rank is Casino-ready [REQ-031.5]
- [ ] #6 Given Casino-ready is met except that a retry-flagged answer with a Major error is among the last 100 answers, When the rank is computed, Then it is Casino-ready [REQ-031.5]

Definition of Done:
--------------------------------------------------
- [ ] #1 Unit tests cover every threshold edge of Solid and Casino-ready (89.5%/90.0%, 94.5%/95.0%, 7/8 situations, Major at the 100th/101st most recent card, 5/6 levels) [REQ-031.4, REQ-031.5]
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

