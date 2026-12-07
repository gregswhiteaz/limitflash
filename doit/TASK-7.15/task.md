File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.15 - Keep-my-deck-and-each-answer-stored-as-I-play.md

Task TASK-7.15 - Keep my deck and each answer stored as I play
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 45000
Created: 2026-12-06 05:30 (UTC)
Updated: 2026-12-07 03:24 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2, doc-3

Dependency Graph:
--------------------------------------------------
Depends on (7 direct, 31 total):
├─ TASK-1.9 - Build the answer record for every answered card [completed]
│  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│     │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│           ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│           └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│              └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
│  └─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
│  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│     └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
│  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
│  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
│  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│  │     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     ├─ TASK-1.10 - Name every seat with its seat group [completed]
│  │     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
│  │     └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
│  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
└─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
   ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
   ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
   │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
   │     └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
   │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
   │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
   │  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)

Dependents (4 direct, 31 total):
├─ TASK-7 - Review the deck [To Do]
├─ TASK-7.3 - Play a 20-card deck with a progress count [To Do]
│  ├─ TASK-3.5 - See Learn marked "Start here" until I have learned or answered any card [To Do]
│  │  ├─ TASK-3 - Learn the chart [To Do]
│  │  ├─ TASK-3.9 - Open the Basic and Advanced drills without doing any lesson [To Do]
│  │  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
│  │  │  └─ TASK-3.10 - Open the Focus drill without doing any lesson [To Do]
│  │  │     └─ TASK-3 - Learn the chart [To Do] (shown above)
│  │  └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│  │     └─ TASK-9 - Track mastery and rank [To Do]
│  ├─ TASK-3.9 - Open the Basic and Advanced drills without doing any lesson [To Do] (shown above)
│  ├─ TASK-3.12 - Keep lesson practice out of my accuracy, levels, mastery, rank and totals [To Do]
│  │  └─ TASK-3 - Learn the chart [To Do] (shown above)
│  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.4 - See a summary of my deck when it ends [To Do]
│  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-7.5 - Retry a card I got wrong later in the same deck [To Do]
│  │  │  ├─ TASK-3.12 - Keep lesson practice out of my accuracy, levels, mastery, rank and totals [To Do] (shown above)
│  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  ├─ TASK-7.6 - Resume an unfinished deck from Home [To Do]
│  │  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  │  ├─ TASK-7.9 - Choose to discard an unfinished deck when starting a new one [To Do]
│  │  │  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  │  │  ├─ TASK-7.12 - Play Focus drills as decks [To Do]
│  │  │  │  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  │  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
│  │  │  │  │  │     └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  └─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do]
│  │  │  │  │     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │     ├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
│  │  │  │  │     │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │     ├─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  │  │  │     └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  │  │  └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  │  ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do]
│  │  │  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  ├─ TASK-9.1 - See my mastery per category on Progress [To Do]
│  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  ├─ TASK-9.2 - Earn the Apprentice and Regular ranks [To Do]
│  │  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  ├─ TASK-9.3 - Reach the Solid and Casino-ready ranks [To Do]
│  │  │  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  │  ├─ TASK-9.9 - See what I need for the next rank [To Do]
│  │  │  │  │  │  │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  │  │  │  ├─ TASK-9.7 - See my current rank on Home [To Do]
│  │  │  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  │  └─ TASK-9.8 - Keep my best rank when my current rank drops [To Do]
│  │  │  │  │  │     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  │     ├─ TASK-9.9 - See what I need for the next rank [To Do] (shown above)
│  │  │  │  │  │     └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  │  │  │  ├─ TASK-9.8 - Keep my best rank when my current rank drops [To Do] (shown above)
│  │  │  │  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do]
│  │  │  │  │     └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  ├─ TASK-9.4 - See how well I recall cards I once missed [To Do]
│  │  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  │  │  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  │  │  │  └─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)
│  │  │  ├─ TASK-9.2 - Earn the Apprentice and Regular ranks [To Do] (shown above)
│  │  │  ├─ TASK-9.4 - See how well I recall cards I once missed [To Do] (shown above)
│  │  │  └─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  │  ├─ TASK-7.6 - Resume an unfinished deck from Home [To Do] (shown above)
│  │  ├─ TASK-7.7 - End a deck early and see the summary so far [To Do]
│  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  │  │  ├─ TASK-9.7 - See my current rank on Home [To Do] (shown above)
│  │  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do] (shown above)
│  │  ├─ TASK-7.8 - Hear when a new situation level unlocks [To Do]
│  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do] (shown above)
│  │  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  │  ├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)
│  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do] (shown above)
│  ├─ TASK-7.10 - Keep my deck running when an app update arrives [To Do]
│  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.13 - Get decks of the size I chose in Settings [To Do]
│  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-7.14 - Get the next card and the feedback without waiting [To Do]
│  │  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do] (shown above)
│  │  └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  └─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)
├─ TASK-7.4 - See a summary of my deck when it ends [To Do] (shown above)
└─ TASK-7.13 - Get decks of the size I chose in Settings [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want each answer saved on my device before I see its feedback, so that closing the app mid-deck never loses an answer I gave.

Starting Basic drill or Advanced drill from Home starts a deck built by E07-S02 and dealt through the existing card screens (E04, E05) and feedback with Continue (E06). On start a deck record is stored (E02-S04): id, mode (Basic or Advanced), deck size, start time, no end time, status in progress (Focus filter is added by E07-S12). Each answer record (E01-S10) carries the deck id (REQ-042.4) and is saved before its feedback is shown (REQ-028.1); then the card's schedule is updated (E07-S01). Progress count and deck end are E07-S03; summary E07-S04.

## Requirements covered
- REQ-028 (Should): Resume an unfinished deck — When the app closes during a deck, the app shall keep every answer given and allow the rest of the deck to be resumed.
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-028, REQ-042, REQ-057

## Notes
Keep the unfinished deck (card list, position, retry queue) in the store's unfinished-deck slot so E07-S08 can resume it.

Plan key: E07-S16 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a deck has started, When the deck record is read from storage, Then it holds a deck id, mode Advanced (or Basic), deck size 20, the start time, no end time and status in progress [REQ-057.1]
- [ ] #2 Given a deck in progress, When the learner answers a card, Then the answer record holding the deck's id is stored before the feedback is shown (storage write observed completing before the feedback renders) [REQ-028.1, REQ-042.4]
- [ ] #3 Given a deck in progress with 3 cards answered, When the page is closed and the stored answers are read, Then all 3 answer records are present with the deck's id [REQ-028.1, REQ-042.4]
- [ ] #4 Given level 1 has 44 Correct of its last 50 counted Advanced answers stored and a deck in progress, When the learner answers one more level-1 card Correct in the same session, Then the next Advanced card is dealt with level 2 unlocked (the answers that TASK-5.7's StoredAnswersContext snapshotted at launch are refreshed after each stored answer) [REQ-019.3]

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
AC#4 added from TASK-5.7 follow-up: StoredAnswersContext is a launch snapshot; it needs refreshing once answers are stored during play.

From TASK-7.1: schedules are stored with cardKey keys and {box,dueAt,answeredAt} values. loadProgress returns them as raw StoredValue, so validate each with isCardSchedule (src/core/schedule/schedule.ts) on load and drop unreadable ones.

From TASK-3.2: shared writer storeAnswer(store, record) in src/storage/store-answer.ts (append record, then schedule read-modify-write under basic:<hand>) is already built; reuse it and add the retry skip and save-before-feedback on top. It reads the whole schedules store per answer; a single-key read may be wanted. StoredAnswersContext is not refreshed after lesson practice answers.

