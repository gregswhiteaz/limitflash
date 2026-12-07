File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-9.4 - See-how-well-I-recall-cards-I-once-missed.md

Task TASK-9.4 - See how well I recall cards I once missed
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 59000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-9 - Track mastery and rank
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 36 total):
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
└─ TASK-9.1 - See my mastery per category on Progress [completed]
   ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
   ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
   ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
   ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
   ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   └─ TASK-7.5 - Retry a card I got wrong later in the same deck [completed] (shown above)

Dependents (2 direct, 2 total):
├─ TASK-9 - Track mastery and rank [To Do]
└─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
   └─ TASK-9 - Track mastery and rank [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to see my accuracy on the first review of cards I got wrong, so that I know whether my mistakes stop repeating (G-3).

REQ-030.7: Progress shows "Missed-card recall": accuracy on the first scheduled review of each card after it was answered Wrong, excluding retry cards, with the number of reviews it is based on. A card is a hand class (Basic) or a hand class in a drillable spot (Advanced). For each non-retry Wrong answer of a card (time-outs count as Wrong), its first review is the next non-retry answer of the same card. Accuracy uses E01-S09 (one decimal, Acceptable count beside it, "—" over zero). Retry records (E07-S06) are neither Wrong events nor reviews. Lesson practice answers (mode Lesson) are Wrong events (a lesson card answered Wrong counts) but never reviews; the review is the card's next non-retry drill answer (REQ-014.3). REQ-030.9: the figure is shown with its 80% target and marked "Target met" (accuracy >= 80.0%, raw ratio) or "Below target". With 0 reviews the figure reads "—" and no target mark is shown.

## Requirements covered
- REQ-030 (Must): Progress screen — When the user opens Progress, the app shall show accuracy by mode, seat group and level, the levels unlocked and the rank.

Covers: REQ-030

## Notes
Pure function over the answer history in time order, keyed by card identity (hand class, or hand class + spot).

Plan key: E09-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given AKo (Basic) answered Wrong and later answered Correct, and 72o (Basic) answered Wrong and later answered Wrong, When Progress opens, Then Missed-card recall reads "50.0%" with "0 Acceptable" based on 2 reviews [REQ-030.7]
- [ ] #2 Given a card answered Wrong whose retry card in the same deck was answered Correct and which has not been answered since, When Progress opens, Then Missed-card recall reads "—" based on 0 reviews [REQ-030.7]
- [ ] #3 Given a card answered Wrong, then Correct, then Correct again, When Progress opens, Then Missed-card recall is based on 1 review [REQ-030.7]
- [ ] #4 Given a card answered Wrong, then Wrong, then Correct, When Progress opens, Then Missed-card recall reads "50.0%" based on 2 reviews [REQ-030.7]
- [ ] #5 Given KQo in LJ unopened answered Wrong and later KQo in CO unopened answered Correct, When Progress opens, Then Missed-card recall is based on 0 reviews [REQ-030.7]
- [ ] #6 Given one card answered Wrong whose first review is Acceptable and another card that timed out whose first review is Correct, When Progress opens, Then Missed-card recall reads "100.0%" with "1 Acceptable" based on 2 reviews [REQ-030.7]
- [ ] #7 Given 10 first reviews of missed cards with 8 Correct, When Progress opens, Then Missed-card recall reads "80.0%" with the target "80%" and is marked "Target met"; and with 7 Correct of 10, Then it reads "70.0%" and is marked "Below target"; and with 0 reviews, Then it reads "—" with no target mark [REQ-030.9]
- [ ] #8 Given AKo answered Wrong as a lesson practice card, then answered Correct as a lesson practice card, then answered Wrong in a Basic deck, When Progress opens, Then Missed-card recall reads "0.0%" based on 1 review [REQ-030.7]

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

