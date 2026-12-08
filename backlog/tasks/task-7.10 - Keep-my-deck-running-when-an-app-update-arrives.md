---
id: TASK-7.10
title: Keep my deck running when an app update arrives
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.10
  - TASK-7.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-109
parent_task_id: TASK-7
priority: medium
type: feature
ordinal: 80000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a new app version never to reload the app while I am in a deck, so that an update never interrupts my practice.

E02-S11 shows 'Update available' with Reload on Home. During a deck (cards, feedback, summary not yet reached) the app never reloads itself, whatever the service worker finds; the new version is offered on Home after the deck. Fit: e2e serves build N then N+1 mid-deck (TLH serve-updates tooling).

## Requirements covered
- REQ-053 (Should): App updates — When a new version is deployed, the app shall offer an update without interrupting a deck.

Covers: REQ-053

## Notes
Use a skipWaiting-on-request service worker; never call skipWaiting or location.reload automatically.

Plan key: E07-S10 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given build N is running a deck at card 5 and build N+1 is then served, When the service worker finds N+1, Then the page does not reload, the deck continues at card 5 with the same progress, and every later card is dealt by build N [REQ-053.2]
- [x] #2 Given a new build was found during a deck, When the deck ends and the learner returns to Home, Then Home shows "Update available" with Reload [REQ-053.2]
- [x] #3 Given two windows on build N, one mid-deck, When the other window picks Reload into build N+1 (which deletes N's precache and claims both windows), Then the mid-deck window keeps working (every screen it can still open loads with no failed chunk or page error) and finishes the deck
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
1. Append mid-deck update journey to e2e/update.spec.ts (window A mid-deck, B reloads into N+1, A finishes deck on N with no reload, Home shows Update available, every route loads)
2. Single-bundle guard (exactly one JS asset in build N)
3. README sentence; no src change

Full spec: doit/TASK-7.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#3 added from TASK-2.10 follow-up (security review MINOR: activate deletes the old precache and claim() hands old-build windows to the new worker; lazy chunks may fail). Also from TASK-2.10 judge J-1-01: e2e/support/update-builds.ts serves one dist-update/<browser> folder per browser, so a second update journey in the same project must run serially or get its own folder and port.

Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-7.10/qa.md. Follow-up: TASK-7.17 (DB version bump mid-deck drops answers).

Build: mid-deck update journey appended to e2e/update.spec.ts with single-bundle guard (proven to fail on a lazy chunk); README sentence; no src change. Gate PASS.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
No src change: the app already met all three ACs. Appended one e2e journey to e2e/update.spec.ts (mid-deck window survives update and another window's Reload, finishes on build N, Home offers update, all routes load clean), a single-bundle guard (catches code splitting), and a README sentence. Verified: judge r1 6/6, mutation checks fail as expected, CI green. Review assumptions A-1..A-4. Follow-up: TASK-7.17 (DB version bump in N+1 would drop mid-deck answer writes).
<!-- SECTION:FINAL_SUMMARY:END -->
