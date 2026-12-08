---
id: TASK-2.9
title: Choose any shipped activity from Home
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-25
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see every available LimitFlash activity listed on Home, so that I can go straight to any drill or the chart.

REQ-010.1 describes the released Home: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress and Settings, in that order. Each entry appears only when its screen is registered in the route table, so no entry ever points at a screen that does not exist. This story makes Home's entry list fully route-table driven (ordered by the REQ-010.1 order) and is tested with stub screens. Each screen story registers its own entry and carries its own Home-entry AC tagged REQ-010.1 (Advanced drill E05, Chart E08-S01, Learn E03, Focus drill E10, Progress E09, Settings E10). Rank on Home (REQ-010.2), Resume deck (REQ-010.3) and Start here (REQ-010.4) belong to E09, E07 and E03.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.

Covers: REQ-010, REQ-046, REQ-047

## Notes
Route table entry: {id, label, path, order}. Adding an activity's entry is one registration line in the story that ships its screen. Export the route table so the all-screen helpers (E02-S12, E02-S13) iterate it.

Plan key: E02-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a route table with any subset of the seven activities registered, When Home is rendered, Then it lists exactly one entry per registered activity, ordered as Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings, and no entry for an unregistered activity [REQ-010.1]
- [x] #2 Given a test route table holding stub screens for all seven activities, When the learner picks each Home entry in turn, Then that activity's stub screen opens and the learner can return to Home from it [REQ-010.1]
- [x] #3 Given a route table registration whose activity is not one of the seven REQ-010.1 activities, When the route-table test runs, Then it fails and names the entry [REQ-010.1]
- [x] #4 Given a test route table holding all seven activities, When Home is rendered at widths 320 and 1440 px, Then all seven entries show in the REQ-010.1 order, none is cut off and the page does not scroll horizontally [REQ-010.1, REQ-047.2]
- [x] #5 Given Home with all seven stub entries, When the axe scan runs in Chromium and WebKit, Then it reports zero violations [REQ-046.1]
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
1. routes.ts: ACTIVITIES (seven REQ-010.1 activities, ids, labels, order) and routeTableErrors(routes)
2. stub-routes.tsx: test-only seven stub screens (never imported by main.tsx)
3. happy-dom tests: all 128 subsets ordered; round trip to each stub and back
4. Layout sweep: append 'Home with seven stub activities' state + cut-off probe (expectInView)
5. Build check: dist/ holds no stub marker

Full spec: doit/TASK-2.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Recorded deviation DEV-1 (approved in autopilot): added JSON import attributes to src/core/chart/full-ring.ts so Playwright (Node ESM) can import the stub route table; 2 lines, no behaviour change. See doit/TASK-2.9/fix-brief.md.

Build: ACTIVITIES + routeTableErrors, test-only stub routes, Home tests, layout-sweep state + in-view probe, DEV-1 JSON import attributes; gate PASS

doit: done. Story doc doc-25. Follow-ups: none new (each screen story registers its own Home entry).

Locked test e2e/layout-sweep.spec.ts unlocked for TASK-2.7 (append-only: four sweep states + one import; auto-accepted in autopilot).

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-6.2 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for additive changes only (two waits + one new feedback state).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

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
Home now has a REQ-010.1 catalogue (ACTIVITIES) and routeTableErrors, which rejects unknown activities, wrong label or order, and duplicate ids or paths. Tests prove any subset of the seven lists in order, that each of seven stub entries opens and returns to Home, and that the production table is valid. A seven-stub Home fixture passes the shared layout sweep (axe, widths, touch targets, in-view) in Chromium and WebKit. Stubs are not in dist. Verified: 152 unit tests, e2e 66 passed, lint and typecheck clean, CI 47677525182 green, judge PASS on SPEC-01..10. Review: assumptions Q-1 (append-only edit of locked layout-sweep spec), DEV-1 (JSON import attributes in full-ring.ts), A-1..A-7. Follow-ups: each screen story registers its own Home entry; rank, resume and Start here belong to E09, E07, E03.
<!-- SECTION:FINAL_SUMMARY:END -->
