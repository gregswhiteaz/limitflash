File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.6 - Keep-my-progress-when-the-apps-data-format-changes.md

Task TASK-2.6 - Keep my progress when the app's data format changes
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 19000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 10 total):
└─ TASK-2.5 - Keep my progress on this device across restarts [completed]
   └─ TASK-1.9 - Build the answer record for every answered card [completed]
      └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
         ├─ TASK-1.4 - Grade a Basic tier answer [completed]
         │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
         │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
         │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
         └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
            └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
               ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
               └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
                  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (2 direct, 5 total):
├─ TASK-2 - Launch and choose [To Do]
└─ TASK-2.10 - Update to a new version without losing progress [To Do]
   ├─ TASK-2 - Launch and choose [To Do] (shown above)
   ├─ TASK-2.13 - Use every screen with assistive technology [To Do]
   │  └─ TASK-2 - Launch and choose [To Do] (shown above)
   └─ TASK-7.10 - Keep my deck running when an app update arrives [To Do]
      └─ TASK-7 - Review the deck [To Do]

Description:
--------------------------------------------------
As a learner, I want my stored progress migrated when a new app version changes its data format, so that an update never wipes my history.

REQ-043.3: stored data carries a schema version; on an app update with a newer schema the data is migrated without losing records. Fit: fake-indexeddb migration tests.

## Requirements covered
- REQ-043 (Must): On-device storage — The app shall store answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck in IndexedDB on the device.

Covers: REQ-043

## Notes
Version 2 can be a test-only fixture migration. A store from a newer schema than the app knows should be treated as unreadable (E02-S06).

Plan key: E02-S05 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a new store, When it is created, Then it carries the current schema version number [REQ-043.3]
- [ ] #2 Given a store at schema version 1 holding 1,000 answer records, lesson ticks and settings, When the app with schema version 2 opens it, Then the store is at version 2 and every record, tick and setting is still present with the same values [REQ-043.3]
- [ ] #3 Given a store two versions behind, When the newest app opens it, Then each migration step runs in order and no record is lost [REQ-043.3]
- [ ] #4 Given a migration step that throws part-way, When the app opens the store, Then the store is left at its old version with all its data unchanged [REQ-043.3]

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

