---
id: TASK-1.1
title: Bootstrap a self-checking project with CI
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T06:18:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies: []
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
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
- [ ] #1 Given a fresh clone with dependencies installed, When the developer runs `npm run lint`, `npm run typecheck`, `npm test` and `npm run e2e` on a clean tree, Then each command runs its check alone and exits 0 [REQ-052.2]
- [ ] #2 Given one deliberately introduced lint error, type error, failing unit test or failing e2e spec, When the matching npm command runs, Then it exits non-zero [REQ-052.2]
- [ ] #3 Given a push or a pull request, When the CI workflow runs, Then lint+typecheck, unit tests and e2e (with the axe scan) run as parallel jobs, each with a 30-minute limit, coverage is measured once in a single job, and a deliberately failing test fails the whole run [REQ-052.1]
- [ ] #4 Given the app shell page (app root only) and its smoke e2e spec (page loads, app root is visible, axe scan finds no violations), When `npm run e2e` runs, Then the smoke spec runs and passes in Chromium and WebKit at 375 x 667, 390 x 844 and 1280 x 800, while any other spec runs only in Chromium and WebKit at 375 x 667 unless it is the layout sweep [REQ-047.1]
- [ ] #5 Given TypeScript strict mode is on, When a file with an implicit any, one ESLint warning or one unformatted line is added, Then typecheck or lint fails (ESLint runs with zero warnings allowed and Prettier in check mode) [REQ-048.4]
- [ ] #6 Given a pure module that imports React, a DOM API (document, window, navigator) or the storage code, When lint runs, Then lint fails and names the forbidden import [REQ-048.1]
- [ ] #7 Given line coverage below 90% in pure modules or below 70% overall, When `npm test` runs locally or in CI, Then it exits non-zero [REQ-048.2]
- [ ] #8 Given tooling tests (those that spawn processes or test tools/, config files or .github/), When a push changes no file under those paths, Then CI skips them, and When a push changes one of them or the daily scheduled run starts, Then they run [REQ-052.1]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 README lists the npm commands lint, typecheck, test and e2e
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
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
