---
id: TASK-10.5
title: Pause the countdown while the app is hidden
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.4
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-118
parent_task_id: TASK-10
priority: medium
type: feature
ordinal: 94000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner on an iPhone, I want the countdown to wait while I switch away from the app, so that a phone call or app switch never costs me a card.

REQ-034.3: the countdown pauses while the app is hidden (page visibility hidden: app switched away, tab in background, phone locked) and resumes from the same remaining time when the app is shown again.

## Requirements covered
- REQ-034 (Should): Answer timer — While the answer timer is on, the app shall show a countdown on each card and time the card out at zero.

Covers: REQ-034

## Notes
Use the Page Visibility API (visibilitychange); in Playwright emulate hidden/visible and use clock control.

Plan key: E10-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the timer is 5 s and a card has shown for 1.2 s, When the app is hidden for 10 s and then shown again, Then the countdown resumes with 3.8 s remaining (showing 4) and the card times out 3.8 s +/- 0.2 s later [REQ-034.3]
- [x] #2 Given the timer is 3 s and a card has shown for 2.5 s, When the app is hidden for 5 s, Then the card has not timed out while hidden and, once shown, times out 0.5 s +/- 0.2 s later [REQ-034.3]
- [x] #3 Given a card's countdown was paused and resumed, When the learner answers before zero, Then the answer is graded against the chart and no time-out is recorded [REQ-034.3]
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
1. Clock gains optional hidden()/onVisibilityChange(); BROWSER_CLOCK uses document visibility
2. deck-run/useCountdown: pause while hidden (startedAt = shownAt + pausedMs), listener only when timer on
3. answerMs excludes hidden time while timer on (Q-1)
4. Tests: jsdom acceptance + unit; one e2e (AC#1, Playwright clock + emulated visibility)

Full spec: doit/TASK-10.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-10.5/qa.md.

Build: Clock optional hidden()/onVisibilityChange (BROWSER_CLOCK over document); useCountdown paused; deck-run (timer on only) shifts start by hidden time, starts paused if shown hidden, elapsed() excludes hidden time (Q-1); jsdom acceptance+unit; one e2e (emulated visibility + Playwright clock, Chromium+WebKit). Gate PASS.

Review r1: 2 MINOR, 1 NIT. MINOR 1 fixed: added a test that hidden time on card 1 doesn't shorten card 2 (fails if the per-card pausedMs reset is removed). Gate PASS.

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Countdown now pauses while the app is hidden (timer on only): Clock visibility hooks, pausable useCountdown, deck-run shifts start and excludes hidden time from answerMs (Q-1: summary median now omits hidden time when timer is on). Verified: judge r1 PASS 10/10 with real-browser holdout, jsdom tests, e2e in Chromium and WebKit, CI green. Review: 2 MINOR (carry-over fixed; test-helper budget accepted), 1 NIT. Review assumptions A-1..A-5 in the doc. Out of scope: pausing on blur/pagehide/freeze.
<!-- SECTION:FINAL_SUMMARY:END -->
