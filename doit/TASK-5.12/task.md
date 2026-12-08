File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-5.12 - Answer-Advanced-cards-from-the-keyboard.md

Task TASK-5.12 - Answer Advanced cards from the keyboard
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 89000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-5 - Drill Advanced: make the play
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 15 total):
└─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │     ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │     │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   │     └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
      ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
      ├─ TASK-1.10 - Name every seat with its seat group [completed]
      │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
      ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
      │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
      └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]

Dependents (1 direct, 1 total):
└─ TASK-5 - Drill Advanced: make the play [To Do]

Description:
--------------------------------------------------
As a learner on a Mac, I want to answer Advanced cards with single-key shortcuts, so that I can drill at table speed without the mouse.

Shortcuts: F Fold, C Call, K Check, R Raise, shown on the buttons. Only the spot's legal answers respond. Every control on the Advanced card works by keyboard (Tab focus, Enter/Space).

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Ignore shortcuts while Cmd/Ctrl/Alt is held, as in TASK-4.4.

Plan key: E05-S12 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given an SB unopened card is shown, When the learner reads the buttons, Then they show F Fold, C Call, R Raise; and on a BB limpers card they show K Check, R Raise [REQ-046.3]
- [ ] #2 Given an SB unopened card is waiting for an answer, When the learner presses F, C or R, Then Fold, Call or Raise respectively is picked and graded [REQ-046.3]
- [ ] #3 Given a BB limpers card is waiting for an answer, When the learner presses K, Then Check is picked and graded; When they press F or C instead, Then no answer is picked and the card is unchanged [REQ-046.3]
- [ ] #4 Given a keyboard-only learner on the Advanced drill screen, When they Tab to each answer and press Enter or Space, Then that answer is picked, and every control on the screen is reachable with a visible focus ring [REQ-046.3]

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

