---
id: TASK-2.5
title: Keep my progress on this device across restarts
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-24
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want my answers kept on this device after I close the app or restart the device, so that my mastery builds up over many sessions.

REQ-043: answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck are stored in IndexedDB on the device. Data survives closing the app and restarting the device (043.1). The app requests persistent storage with navigator.storage.persist on first launch (043.2). Progress is never sent off the device (043.6). Answer records (shape from E01-S10, REQ-042) are kept until a progress reset (042.3); the reset itself is E09's. Deck records (REQ-057) are written by E07 using this store. Fit: fake-indexeddb tests; storage round-trips 1,000 records; e2e restart test with fixture records written through the storage interface (no drill needed). The in-app restart e2e (answer a card in a drill, restart, record still stored) belongs to E07-S16, which writes answer records.

## Requirements covered
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.
- REQ-043 (Must): On-device storage — The app shall store answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck in IndexedDB on the device.

Covers: REQ-042, REQ-043

## Notes
Reuse the pattern of limitholdem/src/storage (hand-store.ts, persistent-storage.ts, migrations.ts). Keep the storage module behind an interface so pure modules never import it (REQ-048.1). Record 'already requested persist' in the store so later launches skip the call. All ACs use fixture records through the storage interface; the drill-driven restart e2e is owned by E07-S16.

Plan key: E02-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given 1,000 answer records saved, When the store is closed and opened again, Then all 1,000 records read back identical and in answer order [REQ-043.1, REQ-042.3]
- [x] #2 Given 3 fixture answer records saved through the storage interface, When the browser context is closed and the app is launched again (e2e restart), Then the same 3 records read back through the storage interface unchanged [REQ-043.1]
- [x] #3 Given a settings value, a lesson tick, a schedule, a level, the highest rank and an unfinished deck saved through the storage interface, When the store is closed and opened again, Then each reads back with the same value [REQ-043.1]
- [x] #4 Given a first launch on a device, When the app starts, Then it calls navigator.storage.persist exactly once, and the app works whether the browser grants or refuses it [REQ-043.2]
- [x] #5 Given 10 fixture answer records stored, When the store is opened and closed over 3 simulated launches and 5 further fixture records are saved through the storage interface, Then all 15 records are present and none of the first 10 is removed or changed [REQ-042.3]
- [x] #6 Given every request is recorded in the e2e, When the app is launched and fixture answer records, a schedule and a setting are saved through the storage interface, Then no request leaves the app's origin and no request body carries stored progress [REQ-043.6]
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
1. src/storage/progress-store.ts: ProgressStore interface over IndexedDB db 'limitflash' v1 (answers, decks, schedules, lessonTicks, progress, settings, meta)
2. src/storage/persistent-storage.ts: request navigator.storage.persist once, record result in meta
3. main.tsx: call persistence once after first render
4. Unit tests with fake-indexeddb 6.2.8 (1,000-record round-trip, all value kinds, 3 launches)
5. One e2e journey: restart with persistent profile, persist called once, same-origin requests only

Full spec: doit/TASK-2.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: src/storage progress-store + persistent-storage, fake-indexeddb 6.2.8 dev dep, one e2e restart journey; gate PASS

doit: done. Story doc doc-24. Follow-ups: none new (owned by TASK-2.6, 2.7, 7.15, 9.12, E07-S16).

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
Added the on-device IndexedDB progress store (src/storage: database limitflash v1, seven stores, strict-durability writes) and a once-only navigator.storage.persist request recorded in the store, called after render in main.tsx. Verified: 146 unit tests, 58 e2e passed (real browser restart on chromium and webkit), lint/typecheck clean, branch CI and Tooling green, review round 1 no blocking findings, judge PASS SPEC-01..11. Review: Q-1 persisted format (db limitflash v1, seven stores incl. empty decks) is permanent; Q-2 fake-indexeddb 6.2.8 exact devDependency; assumptions A-1..A-9 in the story doc. Follow-ups owned elsewhere: TASK-2.6 migrations, TASK-2.7 failure messages/fallback/read validation, TASK-7.15 deck methods, TASK-9.12 reset, E07-S16 in-app restart e2e. Changed 826 lines vs budget 760.
<!-- SECTION:FINAL_SUMMARY:END -->
