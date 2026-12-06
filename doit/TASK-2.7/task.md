File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.7 - Keep-drilling-when-my-stored-progress-cannot-be-loaded-or-saved.md

Task TASK-2.7 - Keep drilling when my stored progress cannot be loaded or saved
==================================================

Status: ◒ In Progress
Priority: High
Type: feature
Ordinal: 20000
Assignee: @claude
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 19:29 (UTC)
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

Dependents (2 direct, 2 total):
├─ TASK-2 - Launch and choose [To Do]
└─ TASK-2.13 - Use every screen with assistive technology [To Do]
   └─ TASK-2 - Launch and choose [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want a clear message with a way forward when my stored progress fails, so that a storage problem never stops me drilling or crashes the app.

REQ-043.4: if stored data cannot be read, the app shows "Your progress couldn't be loaded" with a choice of Retry or Reset, and does not crash. REQ-043.7: Reset there asks for confirmation naming what will be deleted; settings that can be read are kept, otherwise they return to defaults. REQ-043.5: if storage is unavailable, the app shows "Progress won't be saved on this device" and drills still work (in-memory store with the same interface). Fit: fake-indexeddb corruption and unavailability tests.

## Requirements covered
- REQ-043 (Must): On-device storage — The app shall store answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck in IndexedDB on the device.

Covers: REQ-043

## Notes
Unavailable-storage mode runs on an in-memory store with the same interface; the Basic drill (E04) uses that interface unchanged.

Plan key: E02-S06 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given stored data that cannot be read, When the app launches, Then it shows "Your progress couldn't be loaded" with the choices Retry and Reset, and no uncaught error is raised [REQ-043.4]
- [ ] #2 Given that message and stored data that can now be read, When the learner picks Retry, Then the data is loaded and Home is shown [REQ-043.4]
- [ ] #3 Given that message and stored data that still cannot be read, When the learner picks Retry, Then the same message is shown again [REQ-043.4]
- [ ] #4 Given that message, When the learner picks Reset, Then the app asks for confirmation naming what will be deleted (answers, schedules, levels, ranks, lesson ticks and any unfinished deck), and Cancel returns to the message with nothing deleted [REQ-043.7]
- [ ] #5 Given unreadable progress but readable settings, When the learner confirms Reset, Then the progress data is cleared, the settings keep their values and Home is shown with empty progress [REQ-043.7]
- [ ] #6 Given unreadable progress and unreadable settings, When the learner confirms Reset, Then all stored data is cleared, settings return to their defaults (deck size 20, timer Off) and Home is shown with empty progress [REQ-043.7]
- [ ] #7 Given IndexedDB is unavailable (missing, or opening it fails), When the app launches, Then it shows "Progress won't be saved on this device" [REQ-043.5]
- [ ] #8 Given IndexedDB is unavailable, When a drill saves an answer record and reads the session's answers through the storage interface, Then the save succeeds without error and the record is readable until the app closes, so drills keep working [REQ-043.5]
- [ ] #9 Given a stored answer record that fails validation when read back (wrong key set, unknown schemaVersion, mode, grade or answer, or timedOut not a boolean), When progress is loaded, Then it is treated as unreadable stored data (the same message and choices as AC#1) and is never used in accuracy, mastery or rank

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

Implementation Plan:
--------------------------------------------------
1. Pure validators: isAnswerRecord (src/core/record), parseSettings + DEFAULT_SETTINGS (deck 20, timer off)
2. ProgressStore gains ready() and clearProgress(keepSettings); in-memory store with the same interface
3. loadProgress: unavailable -> in-memory + 'won't be saved' banner; unreadable progress -> message with Retry/Reset; settings-only unreadable -> silent defaults
4. StorageGate around <App/> in main.tsx: message, same-screen Reset confirmation, banner
5. Unit/component tests (fake-indexeddb), one e2e journey, four layout-sweep states, README

Full spec: doit/TASK-2.7/spec.md

Implementation Notes:
--------------------------------------------------
AC#9 added from the TASK-1.9 follow-up (security NIT: the builder checks records only on write; IndexedDB data can be edited or corrupted). Consider exporting one isAnswerRecord check next to buildAnswerRecord in src/core/record.

Build: storage-failure handling (unreadable-data screen, Reset with confirmation, unsaved banner, in-memory fallback store, silent settings defaults); gate PASS

