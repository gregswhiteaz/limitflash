---
id: TASK-10.3
title: Choose an answer timer in Settings
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-114
parent_task_id: TASK-10
priority: medium
type: feature
ordinal: 92000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to set how long I get to answer each card, so that I can practise deciding at table speed.

Answer timer choices: Off (default), 3 s, 5 s or 10 s (REQ-033.2), on the Settings screen from E10-S01, saved at once and kept across restarts (REQ-033.3). The countdown itself is E10-S03.

## Requirements covered
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.

Covers: REQ-033

Plan key: E10-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install, When the learner opens Settings, Then the answer timer offers exactly Off, 3 s, 5 s and 10 s, in that order, with Off selected [REQ-033.2]
- [x] #2 Given the answer timer is Off, When the learner picks 5 s, Then 5 s is selected and the stored timer is 5 s at once, without any Save step [REQ-033.2]
- [x] #3 Given the learner picked deck size 30 and timer 3 s, When the app is closed and launched again (e2e restart), Then Settings shows deck size 30 and timer 3 s [REQ-033.3]
- [x] #4 Given the timer was set to 10 s, When the learner sets it back to Off and reloads the app, Then Settings shows Off [REQ-033.2, REQ-033.3]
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
1. settings.ts export ANSWER_TIMERS; stored-settings setTimer
2. Settings.tsx: 'Answer timer' fieldset (Off, 3 s, 5 s, 10 s)
3. Tests: timer acceptance (incl. restart), stored-settings; re-pin two radio queries; one sweep restart state
4. README

Full spec: doit/TASK-10.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-10.3/qa.md.

Build: ANSWER_TIMERS exported; stored-settings setTimer (shared save path); Settings 'Answer timer' fieldset Off/3 s/5 s/10 s; timer acceptance + unit tests; Q-2 radio-query re-pins; one sweep relaunch state; README. Gate PASS.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3 (auto-accepted): Settings.timer.acceptance.test.tsx:101,111 now expect exactly ['Reset progress'] instead of no buttons; no assertion dropped.

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Settings now has an Answer timer choice (Off, 3 s, 5 s, 10 s; default Off), saved at once and kept across relaunch. setTimer shares one save path with deck size; ANSWER_TIMERS exported. Verified: judge r1 PASS 8/8 incl. real-Chromium holdout, review 1 NIT, security clean, CI green. Review assumptions A-1..A-3 (A-3: save-on-immediate-reload race is a test artefact). Q-2 narrowed two locked radio queries to deck-size (no assertion dropped). Nothing reads the timer yet; countdown is TASK-10.4.
<!-- SECTION:FINAL_SUMMARY:END -->
