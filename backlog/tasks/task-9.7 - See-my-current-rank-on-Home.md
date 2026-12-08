---
id: TASK-9.7
title: See my current rank on Home
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.2
  - TASK-2.9
  - TASK-7.7
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-81
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 73000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see my current rank as soon as the app opens, so that I know where I stand before I pick an activity.

REQ-010.2: Home shows the current rank (E09-S04/S05 rank function over stored answers). Fit: fresh install shows rank Novice. The best rank beside it is E09-S06.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.

Covers: REQ-010

Plan key: E09-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install, When Home opens, Then it shows rank "Novice" [REQ-010.2]
- [x] #2 Given 99 Basic answers all Correct, When the learner answers a 100th Basic card Correct, ends the deck and returns Home, Then Home shows rank "Apprentice" [REQ-010.2]
- [x] #3 Given the learner reached Regular and the last 100 Advanced cards fall to 80.0%, When Home opens, Then it shows rank "Apprentice" [REQ-010.2]
- [x] #4 Given Home with a rank shown, When it is rendered at 320 px wide, Then the rank and every entry are visible without horizontal scroll [REQ-010.2]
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
1. Home: <p class=home-rank>Current rank: <strong data-part=rank>…</strong></p> under the title (Q-1, Q-2), rankOf over session answers
2. App.test.tsx expected markup; Home.rank acceptance tests (AC#1-3); additive sweep checks (AC#4 at 320); README
3. Gates

Full spec: doit/TASK-9.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-9.2 (judge J-1-02): Progress shows the rank as <strong data-part="rank">, but PlayingCard also uses data-part="rank" (src/ui/cards/PlayingCard.tsx:62). On Home, scope the selector (e.g. strong[data-part="rank"]) or rename the rank attribute (e.g. data-part="readiness-rank") and re-pin Progress.rank tests.

Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-9.7/qa.md. TASK-9.2 J-1-02 resolved by scoping strong[data-part=rank] (no rename, no locked re-pins).

Build: Home rank line (rankOf over session answers), Home.rank acceptance tests, App.test.tsx expected markup, additive sweep checks, README; gate PASS. Minor deviation: on 'Home with seven stub activities' the rank checks were appended to open (its check is a one-line arrow) so no existing line changed.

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
Home now shows "Current rank: X" under the title (Novice on fresh install), computed from session answers via rankOf. Verified: judge r1 PASS 6/6; acceptance tests; Playwright Chromium 375/320 and WebKit 320; axe 0 violations. Review: assumptions A-1..A-3 (memoised rankOf, no new CSS, shown in all storage states). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
