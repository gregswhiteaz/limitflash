---
id: TASK-2.14
title: Read how to set up and install LimitFlash
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-103
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 86000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a README that explains how to install LimitFlash on each of my devices, so that I can install it on a new device without guessing.

REQ-054.1: a LICENSE file states copyright by the owner with all rights reserved and no licence granted (public repository). REQ-054.2: the README lists setup, every npm command, and how to install the app on a Mac and on an iPhone.

## Requirements covered
- REQ-054 (Should): Licence and README — The repository shall state that all rights are reserved and document setup, commands and installation.

Covers: REQ-054

Plan key: E02-S14 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the repository, When LICENSE is read, Then it states copyright by the owner, that all rights are reserved, and that no licence is granted [REQ-054.1]
- [x] #2 Given the README, When it is read, Then it lists setup steps and how to install the app on a Mac (Chrome Install, Safari File > Add to Dock) and on an iPhone (Safari Share > Add to Home Screen) [REQ-054.2]
- [x] #3 Given the scripts in package.json, When a docs test compares them with the README, Then every npm command is listed in the README [REQ-054.2]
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
1. LICENSE (all rights reserved, no licence granted)
2. package.json + lock: license UNLICENSED
3. README: '## Install the app' after Setup (Mac Chrome Install, Safari Add to Dock, iPhone Add to Home Screen)
4. tests/docs.acceptance.test.ts: LICENSE text, install section, every package.json script listed in README

Full spec: doit/TASK-2.14/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-2.14/qa.md. LICENSE holder 'GS White' flagged for user confirmation.

Build: LICENSE, README Install the app section, tests/docs.acceptance.test.ts, license UNLICENSED in package.json/lock. Gate PASS.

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
Added LICENSE (all rights reserved, GS White), an "Install the app" README section (Mac Chrome/Safari, iPhone Safari), UNLICENSED in package.json, and tests/docs.acceptance.test.ts which fails when a package.json script is missing from the README. Judge round 1 passed 6/6; one review MINOR (heading matched the Install needle) fixed. Assumptions A-1..A-3 and the LICENSE holder/wording need user review (public repo). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
