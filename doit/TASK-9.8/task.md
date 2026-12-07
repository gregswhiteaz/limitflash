File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-9.8 - Keep-my-best-rank-when-my-current-rank-drops.md

Task TASK-9.8 - Keep my best rank when my current rank drops
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 74000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-9 - Track mastery and rank
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 39 total):
├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
│  └─ TASK-1.9 - Build the answer record for every answered card [completed]
│     └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│        ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│        │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│        │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│        │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│        └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│           └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│              ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│              └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│                 └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
├─ TASK-9.2 - Earn the Apprentice and Regular ranks [completed]
│  ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
│  │  └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
│  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│  │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
│  ├─ TASK-7.5 - Retry a card I got wrong later in the same deck [completed]
│  │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│  │  └─ TASK-7.4 - See a summary of my deck when it ends [completed]
│  │     ├─ TASK-1.10 - Name every seat with its seat group [completed]
│  │     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
│  │     ├─ TASK-7.3 - Play a 20-card deck with a progress count [completed]
│  │     │  ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
│  │     │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  │     │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  │     │  ├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
│  │     │  │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│  │     │  │  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
│  │     │  │  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│  │     │  │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  │     │  │  │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│  │     │  │  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│  │     │  │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │     │  │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│  │     │  │  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
│  │     │  │  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
│  │     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│  │     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
│  │     │  │  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│  │     │  │  │  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     │  │  │  │        ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
│  │     │  │  │  │        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  │     │  │  │  │        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  │     │  │  │  │        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │     │  │  │  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
│  │     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│  │     │  │  │  ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
│  │     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│  │     │  │  │  ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
│  │     │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │     │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│  │     │  │  │  └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│  │     │  │  └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
│  │     │  └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed]
│  │     │     ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│  │     │     ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
│  │     │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
│  │     │     ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
│  │     │     │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  │     │     │  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  │     │     │  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│  │     │     │  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │     │     │  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  │     │     │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
│  │     │     ├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
│  │     │     │  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
│  │     │     │  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
│  │     │     │  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  │     │     │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│  │     │     │  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
│  │     │     │  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
│  │     │     ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
│  │     │     └─ TASK-7.2 - Build a deck with due cards first, then new cards [completed] (shown above)
│  │     └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed] (shown above)
│  └─ TASK-9.1 - See my mastery per category on Progress [completed]
│     ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
│     ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
│     ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
│     ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
│     ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│     └─ TASK-7.5 - Retry a card I got wrong later in the same deck [completed] (shown above)
└─ TASK-9.7 - See my current rank on Home [completed]
   ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
   ├─ TASK-7.7 - End a deck early and see the summary so far [completed]
   │  └─ TASK-7.4 - See a summary of my deck when it ends [completed] (shown above)
   └─ TASK-9.2 - Earn the Apprentice and Regular ranks [completed] (shown above)

Dependents (3 direct, 3 total):
├─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-9.9 - See what I need for the next rank [To Do]
│  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
└─ TASK-9.12 - Reset my progress to a fresh start [To Do]
   └─ TASK-9 - Track mastery and rank [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to see the highest rank I ever reached beside my current rank, so that a bad run does not erase what I achieved, while my current rank stays honest.

REQ-031.6: the current rank can drop when its rule stops being met; the highest rank ever reached is stored (REQ-043 store: highest rank reached, E02-S04) and shown beside the current rank wherever the rank is shown (Progress, and Home from E09-S08). After every answer the rank is re-evaluated and the stored best is raised when the current rank exceeds it. A progress reset clears it (E09-S12).

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-010, REQ-031

## Notes
Update the stored best in the same write as the answer record so a crash cannot leave them out of step.

Plan key: E09-S06 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the learner reached Regular and the last 100 Advanced cards then fall to 80.0%, When Progress opens, Then the current rank reads "Apprentice" and the best rank "Regular" is shown beside it [REQ-031.6]
- [ ] #2 Given a stored best rank of Regular and a current rank of Apprentice, When the app is closed and launched again (e2e restart), Then Progress and Home still show best rank Regular [REQ-031.6]
- [ ] #3 Given a stored best rank of Apprentice, When an answer makes the current rank Regular, Then the stored best rank becomes Regular straight after that answer [REQ-031.6]
- [ ] #4 Given a stored best rank of Solid, When the current rank drops to Novice, Then the stored best rank stays Solid [REQ-031.6]
- [ ] #5 Given a current rank of Apprentice and a best rank of Regular, When Home opens, Then it shows rank Apprentice with best rank Regular beside it [REQ-031.6, REQ-010.2]
- [ ] #6 Given a fresh install, When Progress opens, Then the current rank and the best rank both read "Novice" [REQ-031.6, REQ-031.1]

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

