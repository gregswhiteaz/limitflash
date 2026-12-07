File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-10.2 - Choose-my-deck-size-in-Settings.md

Task TASK-10.2 - Choose my deck size in Settings
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 77000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-10 - Tune the drills
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 12 total):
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

Dependents (4 direct, 12 total):
├─ TASK-7.13 - Get decks of the size I chose in Settings [To Do]
│  ├─ TASK-7 - Review the deck [To Do]
│  ├─ TASK-7.14 - Get the next card and the feedback without waiting [To Do]
│  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do]
│  │  └─ TASK-7 - Review the deck [To Do] (shown above)
│  └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│     └─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
├─ TASK-10 - Tune the drills [To Do]
└─ TASK-10.3 - Choose an answer timer in Settings [To Do]
   ├─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
   ├─ TASK-10 - Tune the drills [To Do] (shown above)
   └─ TASK-10.4 - Answer against a countdown that times the card out at zero [To Do]
      ├─ TASK-3.11 - Answer lesson practice cards without a countdown [To Do]
      │  └─ TASK-3 - Learn the chart [To Do]
      ├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do] (shown above)
      ├─ TASK-10 - Tune the drills [To Do] (shown above)
      └─ TASK-10.5 - Pause the countdown while the app is hidden [To Do]
         └─ TASK-10 - Tune the drills [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to set how many cards a deck holds, so that I can fit a session to the time I have.

Ships the Settings screen and adds its Home entry (REQ-010.1 order: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings; Home is built from E02-S03's route table, so this is one registration). Deck size choices: 10, 20, 30 or 50; default 20 (REQ-033.1). A change is saved at once (no Save button) in on-device storage (E02-S04) and survives closing the app (REQ-033.3). REQ-033 says a change applies from the next deck; decks are built in E07, which reads this value when a deck starts (REQ-023.1). Ships in M2 because the deck size it sets is required by REQ-023.1 (Must); the answer timer stories stay in M3.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.

Covers: REQ-010, REQ-033

## Notes
Expose a small settings reader (deckSize, answerTimer) that E07 calls at deck start and snapshots for the deck, so a mid-deck change applies from the next deck. If settings cannot be read, defaults apply (E02-S06).

Plan key: E10-S01 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the Settings screen is registered, When Home opens, Then Settings is listed as the last Home entry, and picking it opens the Settings screen from which the learner can return to Home [REQ-010.1]
- [ ] #2 Given a fresh install, When the learner opens Settings, Then deck size offers exactly 10, 20, 30 and 50, in that order, with 20 selected [REQ-033.1]
- [ ] #3 Given Settings shows deck size 20, When the learner picks 50, Then 50 is selected and the stored deck size is 50 at once, without any Save step [REQ-033.1]
- [ ] #4 Given the learner picked deck size 10, When the app is closed and launched again (e2e restart), Then Settings shows deck size 10 and the stored deck size is 10 [REQ-033.3]
- [ ] #5 Given a stored deck size of 30, When the deck size setting is read by a caller starting a deck, Then it returns 30; and with no stored value it returns 20 [REQ-033.1]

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

