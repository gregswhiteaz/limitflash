File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-10.3 - Choose-an-answer-timer-in-Settings.md

Task TASK-10.3 - Choose an answer timer in Settings
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 92000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-10 - Tune the drills
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 13 total):
└─ TASK-10.2 - Choose my deck size in Settings [completed]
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
   └─ TASK-2.9 - Choose any shipped activity from Home [completed]
      └─ TASK-2.1 - Open Home and start a Basic drill [completed]
         └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (3 direct, 9 total):
├─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│  └─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-10 - Tune the drills [To Do]
└─ TASK-10.4 - Answer against a countdown that times the card out at zero [To Do]
   ├─ TASK-3.11 - Answer lesson practice cards without a countdown [To Do]
   │  └─ TASK-3 - Learn the chart [To Do]
   ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do]
   │  └─ TASK-7 - Review the deck [To Do]
   ├─ TASK-10 - Tune the drills [To Do] (shown above)
   └─ TASK-10.5 - Pause the countdown while the app is hidden [To Do]
      └─ TASK-10 - Tune the drills [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to set how long I get to answer each card, so that I can practise deciding at table speed.

Answer timer choices: Off (default), 3 s, 5 s or 10 s (REQ-033.2), on the Settings screen from E10-S01, saved at once and kept across restarts (REQ-033.3). The countdown itself is E10-S03.

## Requirements covered
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.

Covers: REQ-033

Plan key: E10-S02 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a fresh install, When the learner opens Settings, Then the answer timer offers exactly Off, 3 s, 5 s and 10 s, in that order, with Off selected [REQ-033.2]
- [ ] #2 Given the answer timer is Off, When the learner picks 5 s, Then 5 s is selected and the stored timer is 5 s at once, without any Save step [REQ-033.2]
- [ ] #3 Given the learner picked deck size 30 and timer 3 s, When the app is closed and launched again (e2e restart), Then Settings shows deck size 30 and timer 3 s [REQ-033.3]
- [ ] #4 Given the timer was set to 10 s, When the learner sets it back to Off and reloads the app, Then Settings shows Off [REQ-033.2, REQ-033.3]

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

