File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.3 - Play-a-20-card-deck-with-a-progress-count.md

Task TASK-7.3 - Play a 20-card deck with a progress count
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 46000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 07:53 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 32 total):
├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
│  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│  │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│  │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│  │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
│  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
│  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
│  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
│  │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
│  │     └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
│  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
│  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
│  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
│  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│  │  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │  │        ├─ TASK-1.10 - Name every seat with its seat group [completed]
│  │  │        │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │  │        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  │  │        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│  │  │        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
│  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│  │  ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
│  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│  │  ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
│  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
│  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
│  │  └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
│  └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
└─ TASK-7.15 - Keep my deck and each answer stored as I play [completed]
   ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   ├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
   │  └─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
   ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
   │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   │  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
   ├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
   │  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   │  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   │  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
   │  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
   ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
   └─ TASK-7.2 - Build a deck with due cards first, then new cards [completed] (shown above)

Dependents (8 direct, 30 total):
├─ TASK-3.5 - See Learn marked "Start here" until I have learned or answered any card [To Do]
│  ├─ TASK-3 - Learn the chart [To Do]
│  ├─ TASK-3.9 - Open the Basic and Advanced drills without doing any lesson [To Do]
│  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
│  │  └─ TASK-3.10 - Open the Focus drill without doing any lesson [To Do]
│  │     └─ TASK-3 - Learn the chart [To Do] (shown above)
│  └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│     └─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-3.9 - Open the Basic and Advanced drills without doing any lesson [To Do] (shown above)
├─ TASK-3.12 - Keep lesson practice out of my accuracy, levels, mastery, rank and totals [To Do]
│  └─ TASK-3 - Learn the chart [To Do] (shown above)
├─ TASK-7 - Review the deck [To Do]
├─ TASK-7.4 - See a summary of my deck when it ends [To Do]
│  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.5 - Retry a card I got wrong later in the same deck [To Do]
│  │  ├─ TASK-3.12 - Keep lesson practice out of my accuracy, levels, mastery, rank and totals [To Do] (shown above)
│  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-7.6 - Resume an unfinished deck from Home [To Do]
│  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  ├─ TASK-7.9 - Choose to discard an unfinished deck when starting a new one [To Do]
│  │  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  │  ├─ TASK-7.12 - Play Focus drills as decks [To Do]
│  │  │  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
│  │  │  │  │     └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  └─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do]
│  │  │  │     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │     ├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
│  │  │  │     │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │     ├─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  │  │     └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  │  └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do]
│  │  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-9.1 - See my mastery per category on Progress [To Do]
│  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  ├─ TASK-9.2 - Earn the Apprentice and Regular ranks [To Do]
│  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  ├─ TASK-9.3 - Reach the Solid and Casino-ready ranks [To Do]
│  │  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  ├─ TASK-9.9 - See what I need for the next rank [To Do]
│  │  │  │  │  │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  │  │  ├─ TASK-9.7 - See my current rank on Home [To Do]
│  │  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │  └─ TASK-9.8 - Keep my best rank when my current rank drops [To Do]
│  │  │  │  │     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  │     ├─ TASK-9.9 - See what I need for the next rank [To Do] (shown above)
│  │  │  │  │     └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  │  │  ├─ TASK-9.8 - Keep my best rank when my current rank drops [To Do] (shown above)
│  │  │  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do]
│  │  │  │     └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  ├─ TASK-9.4 - See how well I recall cards I once missed [To Do]
│  │  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  │  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  │  │  └─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)
│  │  ├─ TASK-9.2 - Earn the Apprentice and Regular ranks [To Do] (shown above)
│  │  ├─ TASK-9.4 - See how well I recall cards I once missed [To Do] (shown above)
│  │  └─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  ├─ TASK-7.6 - Resume an unfinished deck from Home [To Do] (shown above)
│  ├─ TASK-7.7 - End a deck early and see the summary so far [To Do]
│  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  │  ├─ TASK-9.7 - See my current rank on Home [To Do] (shown above)
│  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do] (shown above)
│  ├─ TASK-7.8 - Hear when a new situation level unlocks [To Do]
│  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do] (shown above)
│  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  ├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)
│  └─ TASK-9.10 - See a rank change in the deck summary [To Do] (shown above)
├─ TASK-7.10 - Keep my deck running when an app update arrives [To Do]
│  └─ TASK-7 - Review the deck [To Do] (shown above)
├─ TASK-7.13 - Get decks of the size I chose in Settings [To Do]
│  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.14 - Get the next card and the feedback without waiting [To Do]
│  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do] (shown above)
│  └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
└─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want each Basic or Advanced drill dealt as a 20-card deck with my progress shown, so that I practise in short sessions with a clear end in sight.

A deck started from Home (E07-S16 stores it and its answers) is dealt card by card; its default size is 20 (E07-S11 reads the Settings size in M2). The progress indicator reads '<answered> / <total>', where total is the deck size plus the extra retry cards added so far (retry cards are E07-S06). Due cards come first (E07-S02 composition: up to 60% of the deck, rounded down). Each answer updates the card's box (E07-S01): first answer Correct -> box 2 due in 1 day, otherwise box 1 due at once; so a card missed in one deck is dealt among the due cards of the next deck. After the last card the summary follows (E07-S04).

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-024 (Must): Spaced-repetition schedule — The app shall schedule each card with 5 Leitner boxes.
- REQ-025 (Must): Deck composition — When the app builds a deck, the app shall fill it with due cards first and then new cards.

Covers: REQ-023, REQ-024, REQ-025

Plan key: E07-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a fresh install with no deck size stored, When the learner starts a Basic drill, Then a deck of 20 Basic cards is dealt and the progress indicator reads "0 / 20" [REQ-023.1, REQ-023.2]
- [ ] #2 Given an Advanced deck of 20, When the learner has answered 7 cards, Then the progress indicator reads "7 / 20" [REQ-023.2]
- [ ] #3 Given 4 Basic cards are due, When the learner starts a Basic drill, Then the first 4 cards dealt are those 4 due cards, oldest due first, and the other 16 are new cards [REQ-025.1, REQ-025.2]
- [ ] #4 Given a Basic card never answered before, When it is answered Correct in a deck, Then the stored schedule puts it in box 2 due 1 day later [REQ-024.1, REQ-024.3]
- [ ] #5 Given a Basic card answered Wrong in a finished deck, When the learner starts the next Basic drill straight away, Then that card is dealt among the due cards at the start of the deck [REQ-024.1, REQ-024.3]
- [ ] #6 Given a deck in progress, When the learner continues after the 20th card's feedback, Then no further card is dealt and the deck ends [REQ-023.1]
- [ ] #7 Given a card answered in lesson practice, When the next deck in the same session is built, Then that card is not dealt as a new card (lesson practice answers refresh the session's stored answers and schedules like drill answers do)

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
From TASK-3.2: shared writer storeAnswer(store, record) in src/storage/store-answer.ts (append record, then schedule read-modify-write under basic:<hand>) is already built; reuse it and add the retry skip and save-before-feedback on top. It reads the whole schedules store per answer; a single-key read may be wanted. StoredAnswersContext is not refreshed after lesson practice answers.

AC added from TASK-7.15 follow-up (doc-58, SC-1): lesson practice answers don't refresh the StoredProgressProvider session.

