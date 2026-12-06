File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.4 - Launch-the-app-with-no-network-after-the-first-visit.md

Task TASK-2.4 - Launch the app with no network after the first visit
==================================================

Status: ◒ In Progress
Priority: High
Type: feature
Ordinal: 11000
Assignee: @claude
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 12:12 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 4 total):
├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
└─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (4 direct, 8 total):
├─ TASK-2 - Launch and choose [To Do]
├─ TASK-2.10 - Update to a new version without losing progress [To Do]
│  ├─ TASK-2 - Launch and choose [To Do] (shown above)
│  ├─ TASK-2.13 - Use every screen with assistive technology [To Do]
│  │  └─ TASK-2 - Launch and choose [To Do] (shown above)
│  └─ TASK-7.10 - Keep my deck running when an app update arrives [To Do]
│     └─ TASK-7 - Review the deck [To Do]
├─ TASK-2.16 - Record the manual app installs on Mac and iPhone [To Do]
└─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
   └─ TASK-9 - Track mastery and rank [To Do]

Description:
--------------------------------------------------
As a learner, I want to launch LimitFlash with no network after my first visit, so that I can drill anywhere, such as on a plane or in a casino with no signal.

REQ-045: a service worker caches every asset the app needs on the first visit (045.1); with the network off, Home is interactive within 2 s of launch (Playwright, cached) (045.2). The full offline e2e across a deck, a lesson, the chart viewer and Progress (045.3) is E09's. Must work under the Pages project path (REQ-051.2). G-5.

## Requirements covered
- REQ-045 (Must): Offline launch — After the first visit, the app shall launch and run every screen with no network.
- REQ-051 (Must): Hosting and deployment — The app shall be built by GitHub Actions and deployed to GitHub Pages from a public repository on every push to main whose checks pass.

Covers: REQ-045, REQ-051

## Notes
TLH Trainer's precache plugin hashes the written files into the service worker (limitholdem/tools/pwa/precache-plugin.ts, src/pwa/service-worker.js, register-service-worker.ts). Same-origin only.

Plan key: E02-S08 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a first visit has finished, When the service worker's cache is compared with the build output, Then every built asset (HTML, scripts, styles, chart data, manifest and icons) is cached [REQ-045.1]
- [ ] #2 Given a first visit has finished and the network is then turned off, When the app is launched again in Chromium and WebKit, Then Home is interactive within 2 s [REQ-045.2]
- [ ] #3 Given the network is off after a first visit, When the app is launched and every screen registered in the route table is opened, Then each screen and the bundled chart data load from the cache with no failed request [REQ-045.1]
- [ ] #4 Given the app is served under /limitflash/, When the service worker registers, Then its scope is /limitflash/ and offline launch works at that path [REQ-045.1, REQ-051.2]

Definition of Done:
--------------------------------------------------
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

Implementation Plan:
--------------------------------------------------
1. tools/pwa/precache-plugin.ts: in closeBundle, list dist/, hash it into a versioned limitflash-precache-* name and write sw.js
2. src/pwa/service-worker.js template: install fetches every asset with cache:'reload'; activate deletes old prefixed caches; navigations get index.html; cache-first for same-origin GETs; no skipWaiting
3. src/pwa/register-service-worker.ts: register /limitflash/sw.js with scope /limitflash/ in production only
4. Wiring: vite.config, ESLint SW globals, sandbox copies src/pwa, Playwright blocks SWs except in the offline specs
5. Tests: unit (worker, registration), tooling (plugin), one e2e journey (e2e/offline.spec.ts) and the opt-in 2 s slow spec; after merge, a live offline check (SPEC-11)

Full spec: doit/TASK-2.4/spec.md

Implementation Notes:
--------------------------------------------------
From TASK-1.3: tier ids are lowercase strings ('premium'..'trash', src/core/tier/tier.ts); store them as-is or map explicitly.

