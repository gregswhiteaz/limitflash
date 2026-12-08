---
id: TASK-1.18
title: Make the coverage-threshold tooling test finish within its time limit
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T21:35:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
  - infra
milestone: m-1
dependencies: []
documentation:
  - doc-90
parent_task_id: TASK-1
priority: high
ordinal: 115000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Main's Tooling workflow has been red since the scheduled run 47888184843 (2026-12-07 18:14 UTC, ea9a281) and again on push run 47917635125 (37f1aae) and branch runs 47914560864 / 47922099135: tests/tooling/coverage.test.ts 'npm test enforces 90% lines in src/core and 70% overall' times out at TOOLING_TIMEOUT_MS (180 s). It runs the full app npm test three times in a sandbox, with probe modules sized from APP_LINES, so its run time grows with every story. Test/timing problem, not a product bug: make the check reliable without weakening any assertion (keep all three threshold cases and their exit-code/output checks).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Tooling workflow runs on main, When tests/tooling/coverage.test.ts runs, Then it passes within its timeout on the CI runner with margin (run time recorded)
- [x] #2 Given the three threshold cases (src/core below 90%, overall below 70%, both met), When the test runs, Then each still asserts the same exit code and output as before; no assertion is dropped or loosened
- [x] #3 Given the app keeps growing, When stories add source files and tests, Then the test's run time no longer scales with the size of the app's own test suite
- [x] #4 Given tests/tooling/commands.test.ts runs npm test in the sandbox (164-177 s of 180 s on CI in the same runs), When the Tooling workflow runs, Then those npm test cases also use a sandbox whose run time does not scale with the app's own suite and pass with margin, with every assertion kept
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. sandbox.ts: export CONFIG_DIRS, optional dirs parameter (default unchanged)
2. coverage.test.ts: config-only sandbox, fixed probe sizes, + probe-count assertion
3. commands.test.ts npm test/test:slow cases on CONFIG_DIRS + one passing probe; measure before/after; push branch so Tooling runs on CI

Full spec: doit/TASK-1.18/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#4 added during spec: commands.test.ts npm-test cases are at 164-177 s of the 180 s limit on CI and will time out next; same cause and fix, so handled here rather than as a follow-up of a follow-up.

Build: sandbox CONFIG_DIRS + dirs param; coverage.test and commands.test npm-test cases on config-only sandbox (re-pins per spec §5, nothing dropped). Local tooling 196.5 s -> 71.7 s; coverage 66.0 -> 1.19 s; npm-test-fails 39.2 -> 0.75 s; excludes 20.3 -> 0.93 s. Gate PASS.

Branch Tooling run 47931407506: timings fixed on CI (coverage 2.3 s, npm-test-fails 1.4 s, excludes 1.7 s) but the added probe-count assertion failed on ANSI-coloured CI output; fixed with stripVTControlCharacters (assertion kept). Gate PASS.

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
Coverage and npm-test cases in tests/tooling now run in a config-only sandbox (CONFIG_DIRS) with fixed probe sizes, so run time no longer scales with the app suite. Locked tests re-pinned under TASK-1.1 with no assertion dropped; one added (Test Files 2 passed). Verified: CI Tooling run 47932555615 green (coverage 1.7 s, npm-test-fails 1.0 s, excludes 1.2 s, was 272-285 s / 164-177 s); judge r1 PASS 5/5; threshold, script and exclude mutations fail; growth test flat. Review assumptions A-1 (5th positional dirs param), A-2 (added assertion), D-1 (app suite not run inside sandbox; ci.yml unit job still does). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
