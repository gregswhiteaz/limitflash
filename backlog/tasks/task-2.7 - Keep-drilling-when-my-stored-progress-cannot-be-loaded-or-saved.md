---
id: TASK-2.7
title: Keep drilling when my stored progress cannot be loaded or saved
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-27
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a clear message with a way forward when my stored progress fails, so that a storage problem never stops me drilling or crashes the app.

REQ-043.4: if stored data cannot be read, the app shows "Your progress couldn't be loaded" with a choice of Retry or Reset, and does not crash. REQ-043.7: Reset there asks for confirmation naming what will be deleted; settings that can be read are kept, otherwise they return to defaults. REQ-043.5: if storage is unavailable, the app shows "Progress won't be saved on this device" and drills still work (in-memory store with the same interface). Fit: fake-indexeddb corruption and unavailability tests.

## Requirements covered
- REQ-043 (Must): On-device storage — The app shall store answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck in IndexedDB on the device.

Covers: REQ-043

## Notes
Unavailable-storage mode runs on an in-memory store with the same interface; the Basic drill (E04) uses that interface unchanged.

Plan key: E02-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given stored data that cannot be read, When the app launches, Then it shows "Your progress couldn't be loaded" with the choices Retry and Reset, and no uncaught error is raised [REQ-043.4]
- [x] #2 Given that message and stored data that can now be read, When the learner picks Retry, Then the data is loaded and Home is shown [REQ-043.4]
- [x] #3 Given that message and stored data that still cannot be read, When the learner picks Retry, Then the same message is shown again [REQ-043.4]
- [x] #4 Given that message, When the learner picks Reset, Then the app asks for confirmation naming what will be deleted (answers, schedules, levels, ranks, lesson ticks and any unfinished deck), and Cancel returns to the message with nothing deleted [REQ-043.7]
- [x] #5 Given unreadable progress but readable settings, When the learner confirms Reset, Then the progress data is cleared, the settings keep their values and Home is shown with empty progress [REQ-043.7]
- [x] #6 Given unreadable progress and unreadable settings, When the learner confirms Reset, Then all stored data is cleared, settings return to their defaults (deck size 20, timer Off) and Home is shown with empty progress [REQ-043.7]
- [x] #7 Given IndexedDB is unavailable (missing, or opening it fails), When the app launches, Then it shows "Progress won't be saved on this device" [REQ-043.5]
- [x] #8 Given IndexedDB is unavailable, When a drill saves an answer record and reads the session's answers through the storage interface, Then the save succeeds without error and the record is readable until the app closes, so drills keep working [REQ-043.5]
- [x] #9 Given a stored answer record that fails validation when read back (wrong key set, unknown schemaVersion, mode, grade or answer, or timedOut not a boolean), When progress is loaded, Then it is treated as unreadable stored data (the same message and choices as AC#1) and is never used in accuracy, mastery or rank
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #6 No new request to another origin is added [REQ-049.1]
- [x] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure validators: isAnswerRecord (src/core/record), parseSettings + DEFAULT_SETTINGS (deck 20, timer off)
2. ProgressStore gains ready() and clearProgress(keepSettings); in-memory store with the same interface
3. loadProgress: unavailable -> in-memory + 'won't be saved' banner; unreadable progress -> message with Retry/Reset; settings-only unreadable -> silent defaults
4. StorageGate around <App/> in main.tsx: message, same-screen Reset confirmation, banner
5. Unit/component tests (fake-indexeddb), one e2e journey, four layout-sweep states, README

Full spec: doit/TASK-2.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#9 added from the TASK-1.9 follow-up (security NIT: the builder checks records only on write; IndexedDB data can be edited or corrupted). Consider exporting one isAnswerRecord check next to buildAnswerRecord in src/core/record.

Build: storage-failure handling (unreadable-data screen, Reset with confirmation, unsaved banner, in-memory fallback store, silent settings defaults); gate PASS

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-6.2 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for additive changes only (two waits + one new feedback state).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added graceful storage failure handling. A launch gate shows 'Your progress couldn't be loaded' with Retry/Reset (confirmed Reset keeps readable settings), or 'Progress won't be saved on this device' with an in-memory store so drills continue; answer records are validated on read. Verified: 175 unit tests (99.5% coverage), 92 e2e passed, 19/19 SPEC items, review round 1 clean (no BLOCKER/MAJOR), judge PASS, branch CI green. Assumptions to review: auto-accepted Q-1 (Reset text), Q-2 (banner on every screen), Q-3 (persisted settings format {deckSize, timer}), the append-only edit to locked e2e/layout-sweep.spec.ts, and the orchestrator A-3 override (settings-only unreadable gives silent defaults, nothing deleted). Follow-ups: none; MINOR/NITs left as non-blocking.
<!-- SECTION:FINAL_SUMMARY:END -->
