File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.5 - Retry-a-card-I-got-wrong-later-in-the-same-deck.md

Task TASK-7.5 - Retry a card I got wrong later in the same deck
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 53000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 08:17 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 34 total):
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
└─ TASK-7.4 - See a summary of my deck when it ends [completed]
   ├─ TASK-1.10 - Name every seat with its seat group [completed]
   │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   ├─ TASK-1.11 - Compute accuracy with its Acceptable count [completed] (shown above)
   ├─ TASK-7.3 - Play a 20-card deck with a progress count [completed]
   │  ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
   │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  ├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
   │  │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  │  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  │  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   │  │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │  │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  │  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │  │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   │  │  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
   │  │  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
   │  │  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │  │  │  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │        ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
   │  │  │  │        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
   │  │  │  │        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  │  │  │        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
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
   │     ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
   │     │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │     │  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │     │  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   │     │  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │     │  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │     │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
   │     ├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
   │     │  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   │     │  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   │     │  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │     │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │     │  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
   │     │  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
   │     ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
   │     └─ TASK-7.2 - Build a deck with due cards first, then new cards [completed] (shown above)
   └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed] (shown above)

Dependents (8 direct, 20 total):
├─ TASK-3.12 - Keep lesson practice out of my accuracy, levels, mastery, rank and totals [To Do]
│  └─ TASK-3 - Learn the chart [To Do]
├─ TASK-7 - Review the deck [To Do]
├─ TASK-7.6 - Resume an unfinished deck from Home [To Do]
│  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.9 - Choose to discard an unfinished deck when starting a new one [To Do]
│  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  ├─ TASK-7.12 - Play Focus drills as decks [To Do]
│  │  │  ├─ TASK-7 - Review the deck [To Do] (shown above)
│  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
│  │  │     └─ TASK-9 - Track mastery and rank [To Do]
│  │  └─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do]
│  │     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │     ├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
│  │     │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │     ├─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │     └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│  │        └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do]
│  └─ TASK-7 - Review the deck [To Do] (shown above)
├─ TASK-9.1 - See my mastery per category on Progress [To Do]
│  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  ├─ TASK-9.2 - Earn the Apprentice and Regular ranks [To Do]
│  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  ├─ TASK-9.3 - Reach the Solid and Casino-ready ranks [To Do]
│  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  ├─ TASK-9.9 - See what I need for the next rank [To Do]
│  │  │  │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  │  ├─ TASK-9.7 - See my current rank on Home [To Do]
│  │  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │  └─ TASK-9.8 - Keep my best rank when my current rank drops [To Do]
│  │  │     ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  │     ├─ TASK-9.9 - See what I need for the next rank [To Do] (shown above)
│  │  │     └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
│  │  ├─ TASK-9.8 - Keep my best rank when my current rank drops [To Do] (shown above)
│  │  └─ TASK-9.10 - See a rank change in the deck summary [To Do]
│  │     └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  ├─ TASK-9.4 - See how well I recall cards I once missed [To Do]
│  │  ├─ TASK-9 - Track mastery and rank [To Do] (shown above)
│  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  ├─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)
│  └─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do] (shown above)
├─ TASK-9.2 - Earn the Apprentice and Regular ranks [To Do] (shown above)
├─ TASK-9.4 - See how well I recall cards I once missed [To Do] (shown above)
└─ TASK-9.5 - See my last 30 decks and my totals on Progress [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want a card I answered Wrong to come back once later in the same deck, so that I correct a mistake while it is still fresh.

A card answered Wrong (including a time-out) comes back once in the same deck after 3 other cards (REQ-023.4), or at the end of the deck when fewer than 3 cards are left (REQ-023.6), as an extra retry card; a deck has at most 5 retry cards. The same hand (and spot) is shown again; suits may differ. Adding a retry card raises the progress total by one ('<answered> / <total>'). A retry card is itself never retried. A retry card is graded and shown with its feedback, and is listed in the summary marked 'Retry'. It does not change accuracy (deck summary and everywhere else), mastery, levels, rank or the card's box: its answer record is stored with a retry flag, and every accuracy, level (E05-S06), mastery and rank computation (E09) excludes retry-flagged records. The summary's accuracy and grade counts cover non-retry cards only. Retry cards are left out of the summary's Correct/Acceptable/Wrong/Major counts, accuracy, median answer time and the cards-answered total (Progress, E09-S02), and are listed separately marked 'Retry' (REQ-023.7). This story adds the retry exclusion to the level-unlock window built in E05-S06 (which predates retry records) and routes summary accuracy through one shared counted-answers selector (see DoD) that E09 and E03-S12 also read through; E03-S12 adds the mode Lesson exclusion. A retry card answered Wrong is not retried again: REQ-023.4 says a Wrong card comes back once.

## Requirements covered
- REQ-019 (Must): Situation levels — The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.

Covers: REQ-019, REQ-023, REQ-027

## Notes
Extend E01-S10's record with an optional retry flag (schema migration via E02-S05 if records already exist). Export the counted-answers selector from one module; E05-S06 level unlocking, E09 and E03-S12 consume it.

Plan key: E07-S06 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a 10-card deck, When card 2 is answered Wrong and the other cards Correct (e2e), Then 11 cards are dealt before the summary, the retry of card 2 appears as card 6 (after 3 other cards), and the progress reads "2 / 11" after card 2 [REQ-023.4, REQ-023.2]
- [ ] #2 Given a 10-card deck, When card 9 is answered Wrong (1 card left), Then its retry is dealt as card 11, at the end of the deck after card 10, and the summary follows it [REQ-023.4, REQ-023.6]
- [ ] #3 Given a 20-card deck, When 7 different cards in the first 12 are answered Wrong, Then exactly 5 retry cards are added and the progress total stops at 25 [REQ-023.4]
- [ ] #4 Given a retry card, When it is answered Wrong again, Then it does not come back a second time [REQ-023.4]
- [ ] #5 Given a retry card, When it is answered, Then its grade feedback is shown and the summary lists it marked "Retry" with its grade [REQ-023.5]
- [ ] #6 Given a 10-card deck with 9 Correct and 1 Wrong whose retry is answered Wrong in 9.0 s while every other answer takes 1.0 s, When the summary shows, Then accuracy reads "90.0%", Correct 9, Acceptable 0, Wrong 1, Major 0 and median answer time "1.0 s", and the retry is listed separately marked "Retry" [REQ-023.5, REQ-023.7, REQ-027.1]
- [ ] #7 Given a card that went to box 1 when answered Wrong, When its retry is answered Correct, Then the card stays in box 1 with the same due time [REQ-023.5]
- [ ] #8 Given level 1 is newest with 49 counted level-1 answers all Correct, When a level-1 retry card is answered Correct, Then that answer is stored with the retry flag, it does not move the level-unlock window, level 2 stays locked and the next Advanced deck still deals only level-1 cards [REQ-019.3, REQ-023.5]
- [ ] #9 Given 6 time-out answers and 44 Correct answers as the last 50 cards on the newest level, When the unlocked levels are computed, Then the next level stays locked (time-outs count as Wrong even if a record carries a credited grade) [REQ-019.2]

Definition of Done:
--------------------------------------------------
- [ ] #1 Every accuracy, level-unlock, mastery, rank and cards-answered computation reads answers through one shared counted-answers selector that drops retry-flagged records; a unit test shows it returns no retry-flagged record [REQ-023.5]
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

Implementation Notes:
--------------------------------------------------
From TASK-1.9 (Q-1/Q-5): answer records (src/core/record/answer-record.ts, schemaVersion 1) always carry every key, with null for missing values. Adding a retry flag needs an always-present boolean and a schemaVersion bump with a migration (default false), or readers that explicitly treat a missing value as false.

AC added from TASK-5.6 follow-up (judge J-1-01 / code review MINOR): TASK-5.6's time-out test passes whether time-outs count as Wrong or credited; this AC pins the 5-vs-6 time-out boundary in src/core/level.

From TASK-7.3: progress total = deck.cards.length (useDeckRun total), so retries appended to the card list grow it. Must re-pin src/ui/deck-progress.acceptance.test.tsx and e2e/deck-end.spec.ts, which assume 20 / 20.

