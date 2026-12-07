File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-9.2 - Earn-the-Apprentice-and-Regular-ranks.md

Task TASK-9.2 - Earn the Apprentice and Regular ranks
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 57000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-9 - Track mastery and rank
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (4 direct, 36 total):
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

Dependents (5 direct, 8 total):
├─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-9.3 - Reach the Solid and Casino-ready ranks [To Do]
│  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  ├─ TASK-9.9 - See what I need for the next rank [To Do]
│  │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
│     └─ TASK-9 - Track mastery and rank [To Do] (shown above)
├─ TASK-9.7 - See my current rank on Home [To Do]
│  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  └─ TASK-9.8 - Keep my best rank when my current rank drops [To Do]
│     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│     ├─ TASK-9.9 - See what I need for the next rank [To Do] (shown above)
│     └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│        └─ TASK-9 - Track mastery and rank [To Do] (shown above)
├─ TASK-9.8 - Keep my best rank when my current rank drops [To Do] (shown above)
└─ TASK-9.10 - See a rank change in the deck summary [To Do]
   └─ TASK-9 - Track mastery and rank [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want my readiness rank computed from my recent accuracy, so that I see objectively how far my preflop play has come.

REQ-031: the current rank is the highest rank whose rule is met, re-evaluated after every answer. Novice: no rule (starting rank). Apprentice: accuracy >= 85.0% over the last 100 Basic cards, with at least 100 Basic cards answered. Regular: Apprentice met, levels 1-3 unlocked (E05-S06) and accuracy >= 85.0% over the last 100 Advanced cards. Accuracy is E01-S09; compare the raw ratio with the threshold, never the rounded figure. Retry records (E07-S06, REQ-023.5) and lesson practice records (mode Lesson, REQ-014.3) are excluded. Pure rank function over the answer history. This story shows the current rank on Progress; Solid and Casino-ready are E09-S05, the best rank E09-S06, next-rank conditions E09-S07, Home E09-S08. Unlocking level 3 needs 50 level-1 and 50 level-2 cards, so Regular always has at least 100 Advanced cards.

## Requirements covered
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-031

## Notes
Keep the rank rules as data (rank, conditions) so E09-S07 can list each condition with its current value from the same evaluation.

Plan key: E09-S04 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a fresh install, When Progress opens, Then the rank reads "Novice" [REQ-031.1]
- [ ] #2 Given 100 Basic answers with 85 Correct or Acceptable (85.0%), When the rank is computed, Then it is Apprentice; and with 84 of 100 (84.0%), Then it is Novice [REQ-031.2]
- [ ] #3 Given 99 Basic answers, all Correct, When the rank is computed, Then it is Novice [REQ-031.2]
- [ ] #4 Given 150 Basic answers whose earliest 50 are Wrong and whose last 100 have 85 Correct, When the rank is computed, Then it is Apprentice [REQ-031.2]
- [ ] #5 Given 99 Basic answers all Correct, When the learner answers a 100th Basic card Correct in a deck, Then the rank computed straight after that answer is Apprentice and Progress shows "Apprentice" [REQ-031.2]
- [ ] #6 Given 100 Basic answers with 84 Correct plus 5 retry-flagged Basic answers and 5 lesson practice Basic answers that are all Correct, When the rank is computed, Then it is Novice [REQ-031.2]
- [ ] #7 Given Apprentice is met and levels 1 to 3 are unlocked, When the last 100 Advanced cards have 85 Correct or Acceptable, Then the rank is Regular; with 84 of 100, Then it is Apprentice; and with only levels 1 and 2 unlocked and 100 of 100, Then it is Apprentice [REQ-031.3]
- [ ] #8 Given levels 1 to 3 are unlocked and the last 100 Advanced cards are all Correct but only 99 Basic cards are answered, When the rank is computed, Then it is Novice [REQ-031.3]

Definition of Done:
--------------------------------------------------
- [ ] #1 Unit tests cover every threshold edge of Apprentice and Regular (84.9%/85.0%, 99/100 cards, level 3 locked/unlocked) [REQ-031.2, REQ-031.3]
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

