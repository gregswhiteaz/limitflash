---
id: TASK-1.1
title: Bootstrap a self-checking project with CI
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T01:07:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies: []
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-5
parent_task_id: TASK-1
priority: high
type: task
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want LimitFlash built on a project that checks itself on every change, so that the chart answers, grades and screens I rely on stay correct as features are added.

Tracer-bullet setup that every story builds on. Static web app: strict TypeScript, Vite + React, ESLint + Prettier, Vitest with coverage, Playwright in Chromium and WebKit. Each check is one npm command that exits non-zero on failure (lint, typecheck, test, e2e). GitHub Actions runs lint+typecheck, unit tests with coverage and e2e as parallel jobs on every push and pull request; any failing check fails the run. CI is lean from day one (doit Lean CI rule): Playwright jobs use the official Playwright container image, no custom install/retry scripts, coverage once, tooling tests gated by path plus a daily run, and an opt-in slow group (`npm run test:slow`, `npm run e2e:slow`) for speed checks. Pure modules (chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery, rank) live in one folder that a lint rule keeps free of React, DOM and storage imports. Coverage: >= 90% lines in pure modules and >= 70% overall, enforced. e2e projects: Chromium and WebKit at 375 x 667, 390 x 844 and 1280 x 800. Includes a minimal app shell page (app root only, no product content) and one smoke e2e spec that loads it and runs an axe scan, so `npm run e2e` has something to run before E02 ships Home. The Pages deploy job and the Home screen come from E02. Enabler: unblocks E01-S02 (chart), E01-S12 (random source), E02-S01 and E02-S02.

## Requirements covered
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.
- REQ-048 (Should): Testable pure logic — The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.
- REQ-052 (Must): Continuous integration — The repository shall run lint, typecheck, unit tests with coverage and e2e in Chromium and WebKit with axe on every push and pull request.

Covers: REQ-047, REQ-048, REQ-052

## Notes
Mirror TLH Trainer's toolchain (limitholdem/package.json) and the job shape of its post-TASK-1.50 .github/workflows/ci.yml, but NOT its tools/ci apt-archive/retry scripts (use the Playwright container image instead): Vite 8, React 19, Vitest 5 + @vitest/coverage-v8, Playwright 1.65 + @axe-core/playwright, typescript-eslint, eslint-config-prettier, fast-check, fake-indexeddb, Node from .nvmrc, actions pinned by SHA. Pure-module rule: ESLint no-restricted-imports / no-restricted-globals scoped to e.g. src/core/**. Coverage thresholds per glob in vitest config.

Plan key: E01-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh clone with dependencies installed, When the developer runs `npm run lint`, `npm run typecheck`, `npm test` and `npm run e2e` on a clean tree, Then each command runs its check alone and exits 0 [REQ-052.2]
- [x] #2 Given one deliberately introduced lint error, type error, failing unit test or failing e2e spec, When the matching npm command runs, Then it exits non-zero [REQ-052.2]
- [x] #3 Given a push or a pull request, When the CI workflow runs, Then lint+typecheck, unit tests and e2e (with the axe scan) run as parallel jobs, each with a 30-minute limit, coverage is measured once in a single job, and a deliberately failing test fails the whole run [REQ-052.1]
- [x] #4 Given the app shell page (app root only) and its smoke e2e spec (page loads, app root is visible, axe scan finds no violations), When `npm run e2e` runs, Then the smoke spec runs and passes in Chromium and WebKit at 375 x 667, 390 x 844 and 1280 x 800, while any other spec runs only in Chromium and WebKit at 375 x 667 unless it is the layout sweep [REQ-047.1]
- [x] #5 Given TypeScript strict mode is on, When a file with an implicit any, one ESLint warning or one unformatted line is added, Then typecheck or lint fails (ESLint runs with zero warnings allowed and Prettier in check mode) [REQ-048.4]
- [x] #6 Given a pure module that imports React, a DOM API (document, window, navigator) or the storage code, When lint runs, Then lint fails and names the forbidden import [REQ-048.1]
- [x] #7 Given line coverage below 90% in pure modules or below 70% overall, When `npm test` runs locally or in CI, Then it exits non-zero [REQ-048.2]
- [x] #8 Given tooling tests (those that spawn processes or test tools/, config files or .github/), When a push changes no file under those paths, Then CI skips them, and When a push changes one of them or the daily scheduled run starts, Then they run [REQ-052.1]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 README lists the npm commands lint, typecheck, test and e2e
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
1. Pinned toolchain (Vite, React, TS strict, ESLint+Prettier, Vitest+coverage, Playwright+axe) mirroring TLH
2. Pure-module boundary lint rule for src/core/**; coverage thresholds 90/70
3. App shell + smoke e2e in 6 projects; other specs at 375x667 only
4. CI: parallel checks/unit/e2e jobs (30 min, Playwright container), path-gated tooling workflow + daily
5. Slow/tooling opt-in groups; README commands
6. Live red-probe: failing commit + revert on the story branch

Full spec: doit/TASK-1.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: toolchain, src/core boundary rule, coverage 90/70, app shell + smoke e2e (4 tests x 6 projects), parallel CI (checks/unit/e2e in Playwright container, 30 min), path-gated tooling workflow + daily; gate PASS. DoD#6/#9: met trivially by the app shell (no controls, nothing to register); the shared layout sweep is created with Home in TASK-2.1 (Q-1, auto-accepted).

Step 6a: no new tasks. Layout sweep + Home registration already owned by TASK-2.1 AC#1/DoD; Pages base path by TASK-2.2; fast-check/fake-indexeddb added by the first story that uses them. Infra review notes below the value bar (story doc).

TASK-2.1 created the shared layout sweep and registered Home; the app-shell DoD#6/#9 exemption (Q-1) is closed.

tests/tooling/support/sandbox.ts unlocked for TASK-2.1 O-1 (copy src/ui and e2e/support instead of single files; strengthen-only).

tests/tooling/coverage.test.ts unlocked for TASK-1.13 (size probe fixtures from app size; assertions unchanged).

tests/tooling/workflows.test.ts unlocked for TASK-2.2 (deploy + deployed-smoke jobs; strengthen-only).

e2e/smoke.spec.ts unlocked for TASK-4.1 (spec D-2/D-5; re-pin, check count kept).

tests/tooling/coverage.test.ts unlocked for TASK-4.1 (spec D-2/D-5; re-pin, check count kept).

tests/tooling/workflows.test.ts unlocked for TASK-1.14 (deploy split; strengthen-only).

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

Locked tooling tests coverage.test.ts and commands.test.ts re-pinned by TASK-1.18 (Tooling timeouts): config-only sandbox; no assertion dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Bootstrapped the strict TS/Vite/React app with one npm command per check (lint, typecheck, test, e2e), a src/core pure-module lint boundary, coverage gates (90% core, 70% overall), an app shell with an axe smoke spec in six Chromium/WebKit projects, tooling tests that prove each check fails when it should, and lean CI (3 parallel 30-min jobs plus path-filtered/daily tooling workflow). Verified: judge round 1 PASS; npm test, lint, typecheck, test:tooling (16), e2e (24) green; live red/green CI runs 47617885577 (failure) and 47617995307 (success). Assumptions to review: A-1..A-14 in the story doc, plus Q-1 (shell exempt from DoD#6/#9) which was auto-accepted, not user-answered. Risks/follow-ups: TASK-2.1 must create the layout sweep and record the exemption; minor review notes (image digest pin, sandbox timedOut assertion) left open; orchestrator local revert slip in SPEC-18 never reached the remote.
<!-- SECTION:FINAL_SUMMARY:END -->
