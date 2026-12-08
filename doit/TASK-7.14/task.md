File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.14 - Get-the-next-card-and-the-feedback-without-waiting.md

Task TASK-7.14 - Get the next card and the feedback without waiting
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 81000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 35 total):
└─ TASK-7.13 - Get decks of the size I chose in Settings [completed]
   ├─ TASK-7.3 - Play a 20-card deck with a progress count [completed]
   │  ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
   │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  │  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │  │  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │  │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │  │  │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  │  │  └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │  │  │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  ├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
   │  │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  │  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  │  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   │  │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │  │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  │  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │  │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
   │  │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  │  │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  │  │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
   │  │  │     └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
   │  │  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   │  │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   │  │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
   │  │  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │  │  │  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  │        ├─ TASK-1.10 - Name every seat with its seat group [completed]
   │  │  │  │        │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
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
   ├─ TASK-7.15 - Keep my deck and each answer stored as I play [completed] (shown above)
   └─ TASK-10.2 - Choose my deck size in Settings [completed]
      ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
      └─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-7 - Review the deck [To Do]

Description:
--------------------------------------------------
As a learner, I want the drill to respond to every tap within 100 ms, so that a 20-card deck takes about two minutes.

REQ-044: `npm run e2e:slow` plays 50 cards in a deck in Playwright Chromium and WebKit on the developer's Mac and reports p95 Continue-to-card and answer-to-feedback times; both must be <= 100 ms. CI runs the same measurement with a 500 ms p95 bound. Measure from the input event to the new card / feedback being painted (Performance marks).

## Requirements covered
- REQ-044 (Should): Card speed — The app shall show the next card within 100 ms (p95) of Continue, and the feedback within 100 ms (p95) of an answer.

Covers: REQ-044

## Notes
Build the next card while feedback is shown; keep storage writes off the paint path except the REQ-028.1 save, which is awaited before feedback.

Plan key: E07-S14 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a 50-card deck in Chromium and in WebKit, When `npm run e2e:slow` runs on the developer's Mac, Then it reports the Continue-to-card p95 and fails if it is above 100 ms [REQ-044.1]
- [ ] #2 Given the same run, When it finishes, Then it reports the answer-to-feedback p95 and fails if it is above 100 ms [REQ-044.2]
- [ ] #3 Given a push to main, When CI runs the same 50-card measurement, Then the job fails if either p95 is above 500 ms [REQ-044.3]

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

