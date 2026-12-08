---
id: TASK-2.6
title: Keep my progress when the app's data format changes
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
  - doc-26
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want my stored progress migrated when a new app version changes its data format, so that an update never wipes my history.

REQ-043.3: stored data carries a schema version; on an app update with a newer schema the data is migrated without losing records. Fit: fake-indexeddb migration tests.

## Requirements covered
- REQ-043 (Must): On-device storage — The app shall store answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck in IndexedDB on the device.

Covers: REQ-043

## Notes
Version 2 can be a test-only fixture migration. A store from a newer schema than the app knows should be treated as unreadable (E02-S06).

Plan key: E02-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a new store, When it is created, Then it carries the current schema version number [REQ-043.3]
- [x] #2 Given a store at schema version 1 holding 1,000 answer records, lesson ticks and settings, When the app with schema version 2 opens it, Then the store is at version 2 and every record, tick and setting is still present with the same values [REQ-043.3]
- [x] #3 Given a store two versions behind, When the newest app opens it, Then each migration step runs in order and no record is lost [REQ-043.3]
- [x] #4 Given a migration step that throws part-way, When the app opens the store, Then the store is left at its old version with all its data unchanged [REQ-043.3]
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
1. src/storage/migrations.ts: Schema/MigrationStep types, checkSchema, runMigrations (done-callback chain inside the versionchange transaction)
2. progress-store.ts: APP_SCHEMA v1 (step 0 creates seven stores), optional schema param, abort on a throwing step, reject if upgrade commits early, close on versionchange
3. Tests with fake-indexeddb: v1->v2 with 1,000 records, v1->v3 in order, throwing step leaves v1 data unchanged (sync throw and cursor-callback throw)
4. README paragraph

Full spec: doit/TASK-2.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: migrations.ts runner, APP_SCHEMA v1, abort on throwing step, close on versionchange, optional schema param; gate PASS

doit: done. Story doc doc-26. Follow-ups: none new (TASK-2.7 failed/newer-schema open UX; TASK-2.10 AC#5 real-browser migration).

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
Added a schema-versioned migration runner for the IndexedDB progress store (src/storage/migrations.ts, progress-store.ts APP_SCHEMA). Due steps run in order inside one versionchange transaction, so a throwing step or failed request rolls back data and version. Production stays at v1 with the same seven stores; v2/v3 are test fixtures only. Old connections close on versionchange so a newer tab can upgrade.
Verified: 160 tests pass, coverage 99.58%, lint and typecheck clean, branch CI 47681020895 green, review round 1 no blocking findings, judge round 1 PASS on SPEC-01..12 (including a headless Chromium check of version 1).
Assumptions to review: Q-1 (optional schema parameter and new exports, auto-accepted) and A-1..A-8 in the story doc.
Risks: a step that never calls done() is detected only after commit, so the version is already raised and the README line about rollback does not hold for it (developer bug only). Follow-ups: failed or newer-schema open UX -> TASK-2.7; real-browser migration proof -> TASK-2.10 AC#5; blocked-open UX (A-5) has no owner.
<!-- SECTION:FINAL_SUMMARY:END -->
