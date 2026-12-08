---
id: TASK-7.14
title: Get the next card and the feedback without waiting
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-7.13
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-111
parent_task_id: TASK-7
priority: medium
type: feature
ordinal: 81000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the drill to respond to every tap within 100 ms, so that a 20-card deck takes about two minutes.

REQ-044: `npm run e2e:slow` plays 50 cards in a deck in Playwright Chromium and WebKit on the developer's Mac and reports p95 Continue-to-card and answer-to-feedback times; both must be <= 100 ms. CI runs the same measurement with a 500 ms p95 bound. Measure from the input event to the new card / feedback being painted (Performance marks).

## Requirements covered
- REQ-044 (Should): Card speed — The app shall show the next card within 100 ms (p95) of Continue, and the feedback within 100 ms (p95) of an answer.

Covers: REQ-044

## Notes
Build the next card while feedback is shown; keep storage writes off the paint path except the REQ-028.1 save, which is awaited before feedback.

Plan key: E07-S14 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a 50-card deck in Chromium and in WebKit, When `npm run e2e:slow` runs on the developer's Mac, Then it reports the Continue-to-card p95 and fails if it is above 100 ms [REQ-044.1]
- [x] #2 Given the same run, When it finishes, Then it reports the answer-to-feedback p95 and fails if it is above 100 ms [REQ-044.2]
- [x] #3 Given a push to main, When CI runs the same 50-card measurement, Then the job fails if either p95 is above 500 ms [REQ-044.3]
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
1. e2e/card-speed.slow.spec.ts: 50-card Basic deck by keyboard, p95 answer-to-feedback and Continue-to-card to first paint; 100 ms local, 500 ms under CI; report line per browser
2. ci.yml: one main-only step in the e2e job running that spec
3. tests/tooling/card-speed-ci.test.ts guards the step
4. README

Full spec: doit/TASK-7.14/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-4 auto-accepted (recommended), see doit/TASK-7.14/qa.md. Probe: p95 14-35 ms today; no product change needed.

Build: e2e/card-speed.slow.spec.ts (50-card keyboard deck, p95 to first paint; local p95 14-34 ms); main-only step in the CI e2e job; tooling guard test; README. Gate PASS.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

AC#3 live proof: main CI run 48034634597 (c0a3064) ran 'Card speed p95 (REQ-044, 500 ms bound)' on push to main — success.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the REQ-044 card-speed measurement; no product change, since the app already met the target. e2e/card-speed.slow.spec.ts plays a 50-card Basic deck by keyboard in Chromium and WebKit and measures p95 from input to first painted frame. Bound is 100 ms locally and 500 ms under CI. Local p95: Chromium 14/33 ms, WebKit 14/17 ms. CI runs it as the last e2e step on push to main only, guarded by tests/tooling/card-speed-ci.test.ts. Verified: judge r1 PASS 6/6 (150 ms holdout failed as expected at 163 ms), review r1 2 NITs, security clean. Assumptions A-1..A-6 and Q-1..Q-4 (auto-accepted) are in the story doc; the 150 ms fade is not counted. Follow-up: confirm the first push-to-main CI run executes the step (AC#3 is skipped on the branch).
<!-- SECTION:FINAL_SUMMARY:END -->
