File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-10.7 - Open-the-Focus-drill-chooser-from-Home.md

Task TASK-10.7 - Open the Focus drill chooser from Home
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 97000
Created: 2026-12-06 05:30 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-10 - Tune the drills
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2, doc-3

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 13 total):
├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
└─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
   ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │     │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │     │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │           ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │           └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │              └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
      └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)

Dependents (3 direct, 10 total):
├─ TASK-10 - Tune the drills [To Do]
├─ TASK-10.1 - Start a Focus drill dealt only from my chosen seat group and level [To Do]
│  ├─ TASK-3.10 - Open the Focus drill without doing any lesson [To Do]
│  │  └─ TASK-3 - Learn the chart [To Do]
│  ├─ TASK-7.12 - Play Focus drills as decks [To Do]
│  │  ├─ TASK-7 - Review the deck [To Do]
│  │  └─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do]
│  │     └─ TASK-9 - Track mastery and rank [To Do]
│  ├─ TASK-9.11 - Count Focus cards toward my levels, mastery and rank [To Do] (shown above)
│  ├─ TASK-10 - Tune the drills [To Do] (shown above)
│  └─ TASK-10.6 - See which Focus choices are locked or have no spots [To Do]
│     ├─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│     │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
│     └─ TASK-10 - Tune the drills [To Do] (shown above)
└─ TASK-10.6 - See which Focus choices are locked or have no spots [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to open the Focus drill chooser from Home, so that I can pick the weak area I want to target.

Ships the Focus drill chooser and adds its Home entry (REQ-010.1 order: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings; one registration in E02-S03's route table). Seat groups: Any, Early, Middle, Late, Blinds (groups from E01-S06). Levels: Any unlocked level, then levels 1-6 (levels from E05-S06). Defaults: Any group, Any unlocked level. Starting the drill with the chosen filter is E10-S05; disabled locked levels and "No spots" combinations are E10-S06.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-020 (Should): Focus drill — When the user starts a Focus drill, the app shall deal Advanced cards only from the chosen seat group and situation level.

Covers: REQ-010, REQ-020

Plan key: E10-S07 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the Focus drill screen is registered, When Home opens, Then Focus drill is listed after Advanced drill and before Chart, and picking it opens the Focus drill chooser from which the learner can return to Home [REQ-010.1]
- [ ] #2 Given the Focus drill chooser, When the learner reads the choices, Then the seat groups are Any, Early, Middle, Late and Blinds, and the levels are Any unlocked level followed by levels 1 to 6 [REQ-020.1]
- [ ] #3 Given the learner opens the Focus drill chooser, When it appears, Then seat group Any and level Any unlocked level are selected [REQ-020.1]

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

