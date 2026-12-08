---
id: TASK-9.6
title: Use a deck, a lesson, the chart and Progress with no network
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.4
  - TASK-7.4
  - TASK-8.1
  - TASK-8.4
  - TASK-9.1
  - TASK-9.5
  - TASK-3.3
  - TASK-7.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-82
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 72000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every screen to work offline after my first visit, so that I can practise anywhere, even with no signal (G-5).

REQ-045.3: with the network off, a full deck, a lesson, the chart viewer and Progress all work. E02-S08 already caches every asset and checks offline launch and one Basic card; this story is the end-to-end offline check across the four screens, in Playwright Chromium and WebKit with the browser context offline after a first visit, served under the Pages path. The lesson AC needs E03's lesson screen and practice cards (E03-S03, which brings E03-S01/S02) and the Advanced deck loop (E07-S03). Fix any screen that fails offline here.

## Requirements covered
- REQ-045 (Must): Offline launch — After the first visit, the app shall launch and run every screen with no network.

Covers: REQ-045

Plan key: E09-S10 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a first visit has finished and the network is then off, When the learner plays a full 20-card Basic deck to its summary, Then every card is dealt and graded, the summary shows and no request fails [REQ-045.3]
- [x] #2 Given the network is off after a first visit, When the learner plays a full 20-card Advanced deck to its summary, Then every card is dealt and graded, the summary shows and no request fails [REQ-045.3]
- [x] #3 Given the network is off after a first visit, When the learner opens Learn, reads lesson 1 and answers its 5 practice cards, Then each card is graded and lesson 1 shows its tick [REQ-045.3]
- [x] #4 Given the network is off after a first visit, When the learner opens Chart and picks BTN raise and then the Tiers view, Then the BTN raise grid and the 169-hand tier grid show [REQ-045.3]
- [x] #5 Given the network is off and an offline deck has been finished, When the learner opens Progress, Then mastery, totals and the last-decks chart include that deck's answers and no request fails [REQ-045.3]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 The offline e2e runs in CI in Chromium and WebKit [REQ-045.3]
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. e2e/offline-journey.spec.ts: one test — online first visit, then offline: 20-card Basic deck, 20-card Advanced deck, lesson 1 + tick, Chart BTN raise + Tiers, Progress figures; no failed request
2. README Offline sentence; no app/SW change (prototype passed offline)
3. Gates; CI run proves both browsers

Full spec: doit/TASK-9.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no questions. Prototype passed offline in Chromium and WebKit with no fix needed. Orchestrator dropped the playwright.config.ts comment edit (would trigger the Tooling workflow).

Build: e2e/offline-journey.spec.ts (one offline journey: Basic deck, Advanced deck, lesson 1, Chart + Tiers, Progress; no failed request), README; no app change; gate PASS.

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
Added one offline e2e journey (e2e/offline-journey.spec.ts) covering Basic deck, Advanced deck, lesson, Chart and Progress with no network, plus a README line. No app change was needed. Verified: judge r1 PASS 7/7; branch CI passed in Chromium and WebKit (about 3-4 s per browser); the judge's own journey passed and a service-worker-blocked mutant fails. Assumptions A-1 to A-4 (see doc) are reversible test-design choices. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
