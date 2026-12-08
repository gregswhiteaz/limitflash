---
id: TASK-2.10
title: Update to a new version without losing progress
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.6
  - TASK-2.4
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-98
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 79000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to be told on Home when a new version is ready to load, so that I get fixes on both devices and keep all my progress.

REQ-053.1: when the service worker finds a new version, Home shows "Update available" with a Reload button. REQ-053.3: data stored by the older version is kept (REQ-043.3 migration, E02-S05). Never reloading during a deck (REQ-053.2) is E07's. Fit: e2e serves two builds in turn and checks the notice and kept data.

## Requirements covered
- REQ-053 (Should): App updates — When a new version is deployed, the app shall offer an update without interrupting a deck.

Covers: REQ-053

## Notes
TLH Trainer has the same flow: limitholdem/src/pwa/update-notice.ts and tools/e2e/serve-updates.ts / update-server.ts serve builds N and N+1.

Plan key: E02-S11 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given build N is installed and build N+1 is then served, When the service worker finds N+1 and the learner is on Home, Then Home shows "Update available" with a Reload button [REQ-053.1]
- [x] #2 Given no newer build is served, When the learner opens Home, Then no update notice is shown [REQ-053.1]
- [x] #3 Given the update notice, When the learner picks Reload, Then the app reloads as build N+1 and Home no longer shows the notice [REQ-053.1]
- [x] #4 Given answers, lesson ticks and settings stored by build N, When the learner reloads into build N+1, Then all of them are still present with the same values [REQ-053.3]
- [x] #5 Given build N+1 has a newer schema version than build N, When the learner reloads into N+1, Then the stored data is migrated and no record is lost [REQ-053.3]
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
1. Worker: skipWaiting only on exact {type:'SKIP_WAITING'} message; test update (Q-2)
2. Registration: detect a waiting worker, expose update-available state via context; Reload posts SKIP_WAITING then reloads once on its own controllerchange
3. Home notice under the heading: 'Update available' + Reload (role=status)
4. e2e/update.spec.ts: builds N and N+1 via vite preview, notice, Reload, kept answers/ticks/settings, v1->v2 migration; helper e2e/support/update-builds.ts
5. README offline paragraph

Full spec: doit/TASK-2.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-2.10/qa.md.

Build: SKIP_WAITING-only worker message, app-update state + UpdateNotice on Home, Reload once on own controllerchange, e2e/update.spec.ts with two stock vite preview servers (4175/4176), sweep entry, README. Extra fix: registration chain errors swallowed (register() resolves undefined when SWs are blocked). Home notice bottom 158.9. Gate PASS (warn 965 vs 850 lines).

Follow-ups: TASK-7.10 AC#3 (mid-deck window survives another window's Reload) + note on shared dist-update folder.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.10 Q-3 (auto-accepted): e2e/update.spec.ts gains a mid-deck update journey; this story's test unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Home now shows 'Update available' with Reload when a newer build is waiting. Reload sends SKIP_WAITING to the waiting worker, and only the tab that asked reloads, once. Stored answers, ticks and settings are kept, and schema 1 data migrates to 2. Verified by unit and acceptance tests, a two-build e2e in Chromium and WebKit, and the layout sweep. Judge r1 passed and CI is green. Review A-1..A-6 and Q-1..Q-3 (all auto-accepted). Risks: other old-build windows lose the old precache (TASK-7.10 AC#3). Scope was 965 lines against 850.
<!-- SECTION:FINAL_SUMMARY:END -->
