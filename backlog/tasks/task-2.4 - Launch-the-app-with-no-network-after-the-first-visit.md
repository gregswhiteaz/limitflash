---
id: TASK-2.4
title: Launch the app with no network after the first visit
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.2
  - TASK-1.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-23
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to launch LimitFlash with no network after my first visit, so that I can drill anywhere, such as on a plane or in a casino with no signal.

REQ-045: a service worker caches every asset the app needs on the first visit (045.1); with the network off, Home is interactive within 2 s of launch (Playwright, cached) (045.2). The full offline e2e across a deck, a lesson, the chart viewer and Progress (045.3) is E09's. Must work under the Pages project path (REQ-051.2). G-5.

## Requirements covered
- REQ-045 (Must): Offline launch — After the first visit, the app shall launch and run every screen with no network.
- REQ-051 (Must): Hosting and deployment — The app shall be built by GitHub Actions and deployed to GitHub Pages from a public repository on every push to main whose checks pass.

Covers: REQ-045, REQ-051

## Notes
TLH Trainer's precache plugin hashes the written files into the service worker (limitholdem/tools/pwa/precache-plugin.ts, src/pwa/service-worker.js, register-service-worker.ts). Same-origin only.

Plan key: E02-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a first visit has finished, When the service worker's cache is compared with the build output, Then every built asset (HTML, scripts, styles, chart data, manifest and icons) is cached [REQ-045.1]
- [x] #2 Given a first visit has finished and the network is then turned off, When the app is launched again in Chromium and WebKit, Then Home is interactive within 2 s [REQ-045.2]
- [x] #3 Given the network is off after a first visit, When the app is launched and every screen registered in the route table is opened, Then each screen and the bundled chart data load from the cache with no failed request [REQ-045.1]
- [x] #4 Given the app is served under /limitflash/, When the service worker registers, Then its scope is /limitflash/ and offline launch works at that path [REQ-045.1, REQ-051.2]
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
1. tools/pwa/precache-plugin.ts: in closeBundle, list dist/, hash it into a versioned limitflash-precache-* name and write sw.js
2. src/pwa/service-worker.js template: install fetches every asset with cache:'reload'; activate deletes old prefixed caches; navigations get index.html; cache-first for same-origin GETs; no skipWaiting
3. src/pwa/register-service-worker.ts: register /limitflash/sw.js with scope /limitflash/ in production only
4. Wiring: vite.config, ESLint SW globals, sandbox copies src/pwa, Playwright blocks SWs except in the offline specs
5. Tests: unit (worker, registration), tooling (plugin), one e2e journey (e2e/offline.spec.ts) and the opt-in 2 s slow spec; after merge, a live offline check (SPEC-11)

Full spec: doit/TASK-2.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-1.3: tier ids are lowercase strings ('premium'..'trash', src/core/tier/tier.ts); store them as-is or map explicitly.

doit: done. Story doc doc-23. Follow-ups: none new (update notice = TASK-2.10, full offline e2e = TASK-9.6).

TASK-2.10 Q-2 (auto-accepted): service-worker.test.ts no-skipWaiting source check replaced by 'exactly one skipWaiting( call, only for an exact {type:SKIP_WAITING} message'; install/activate checks kept. D-2 (wait until all windows close) now ends early only when the learner picks Reload.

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
Added a build-time service worker at /limitflash/sw.js (scope /limitflash/) that precaches every built file (HTML, JS with chart data, CSS, manifest, icons) into a versioned cache and serves cache-first. Registered in production only. No new dependency. Verified: npm test 138, tooling 32, e2e 56 passed, offline relaunch in Chromium and WebKit, live on the Pages site (33 ms and 28 ms, no failed requests). Review r1 MAJOR (SPEC-01 presence assertions) fixed; r2 clean. Judge r2 PASS. Assumptions to review: Q-1 no skipWaiting (new build after all tabs close); Q-2 permanent worker URL /limitflash/sw.js (please review); A-1..A-6. Risks: shared-origin Cache Storage on gregswhiteaz.github.io (accepted); /limitflash without slash needs network. Follow-ups: update notice is TASK-2.10, full offline e2e is TASK-9.6.
<!-- SECTION:FINAL_SUMMARY:END -->
