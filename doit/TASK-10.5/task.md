File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-10.5 - Pause-the-countdown-while-the-app-is-hidden.md

Task TASK-10.5 - Pause the countdown while the app is hidden
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 94000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-10 - Tune the drills
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 20 total):
└─ TASK-10.4 - Answer against a countdown that times the card out at zero [completed]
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
   ├─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-1.10 - Name every seat with its seat group [completed]
   │     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
   │     │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │     └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   └─ TASK-10.3 - Choose an answer timer in Settings [completed]
      └─ TASK-10.2 - Choose my deck size in Settings [completed]
         ├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
         │  └─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
         └─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-10 - Tune the drills [To Do]

Description:
--------------------------------------------------
As a learner on an iPhone, I want the countdown to wait while I switch away from the app, so that a phone call or app switch never costs me a card.

REQ-034.3: the countdown pauses while the app is hidden (page visibility hidden: app switched away, tab in background, phone locked) and resumes from the same remaining time when the app is shown again.

## Requirements covered
- REQ-034 (Should): Answer timer — While the answer timer is on, the app shall show a countdown on each card and time the card out at zero.

Covers: REQ-034

## Notes
Use the Page Visibility API (visibilitychange); in Playwright emulate hidden/visible and use clock control.

Plan key: E10-S04 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the timer is 5 s and a card has shown for 1.2 s, When the app is hidden for 10 s and then shown again, Then the countdown resumes with 3.8 s remaining (showing 4) and the card times out 3.8 s +/- 0.2 s later [REQ-034.3]
- [ ] #2 Given the timer is 3 s and a card has shown for 2.5 s, When the app is hidden for 5 s, Then the card has not timed out while hidden and, once shown, times out 0.5 s +/- 0.2 s later [REQ-034.3]
- [ ] #3 Given a card's countdown was paused and resumed, When the learner answers before zero, Then the answer is graded against the chart and no time-out is recorded [REQ-034.3]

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

