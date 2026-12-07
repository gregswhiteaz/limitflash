---
id: doc-90
title: >-
  TASK-1.18: Make the coverage-threshold tooling test finish within its time
  limit
type: other
created_date: '2026-12-07T22:24:00Z'
updated_date: '2026-12-07T22:24:00Z'
---
# TASK-1.18: Make the coverage-threshold tooling test finish within its time limit

Status: Done · Completed: 2026-12-07 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-048.2 · Branch: doit/TASK-1.18

## What was asked
Main's Tooling workflow was red since scheduled run 47888184843. The sandboxed `npm test` cases copied and ran the whole app unit suite, so their time grew with every story and hit the 180 s limit: the coverage case took 272–285 s and the "npm test fails" case 164–177 s. The fix had to keep all three threshold cases and every assertion (AC#2), and stop run time scaling with the app (AC#3). AC#4 (added at spec time) covers the two `npm test` cases in `commands.test.ts`. Spec: doit/TASK-1.18/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `runInSandbox` gets a 5th positional `dirs` parameter (default `SANDBOX_DIRS`). Exported `CONFIG_DIRS = ['tools/pwa','tools/privacy']`; `SANDBOX_DIRS = [...APP_DIRS, ...CONFIG_DIRS]`, same contents and order as before | Yes | Other sandbox users need no edit; matches the existing positional style | Use an options object or a separate runner |
| A-2 | Added assertion: `Test Files  2 passed (2)` (two spaces), proving only the two probe files ran. It is matched against ANSI-stripped output | Yes | Pins AC#3 inside the test | Drop the assertion |
| D-1 (decision) | The config-only sandbox no longer runs the app's own suite inside the sandbox. The real `npm test` script and `vite.config.ts` thresholds still run. The `ci.yml` unit job still runs the app suite with the same thresholds | Yes | Filtering probes while keeping the app fails the "met" case, because unrun app files count as 0% | Raise the timeout, or opt in under SLOW_TESTS |

## Clarifications and decisions
No questions asked. Spec approved 2026-12-07.

## What was built
- `tests/tooling/support/sandbox.ts`: `APP_DIRS` and exported `CONFIG_DIRS`; optional `dirs` parameter, with defaults unchanged for lint, typecheck, e2e and the other users.
- `tests/tooling/coverage.test.ts` (locked, owner TASK-1.1, re-pinned): config-only sandbox, fixed probe sizes (no `APP_LINES`), exact-figure comments, all 9 assertions kept, plus the `Test Files  2 passed (2)` assertion (via `stripVTControlCharacters`).
- `tests/tooling/commands.test.ts` (locked, owner TASK-1.1, re-pinned): the two `npm test` cases use the config-only sandbox. A passing `tests/probe.test.ts` was added to the exclusion case, because Vitest exits 1 with no test files. The assert count stays at 34.
- No changes to `vite.config.ts`, `package.json`, thresholds, timeouts or workflows.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1–#4 | Locked tooling tests, gates, mutation checks, growth test | Pass (5/5) | judge/verdict-1.json, gates/*.json |

- CI Tooling run 47932555615 is green. Coverage case 1.7 s, npm-test-fails 1.0 s, excludes 1.2 s (was 272–285 s, 164–177 s and about 86 s).
- Judge round 1: PASS, 5/5. Mutating the thresholds, the script and the excludes each made the tests fail.
- Growth test: times stay flat with 150 modules and 150 tests added.
- Local review run: 9 tests passed.

## Review
Round 1: code review had no findings. Security review was skipped (test-only change). Round 2: the first CI run showed ANSI colour codes breaking the new `Test Files` assertion. Commit f43167f wraps the output in `stripVTControlCharacters` for that assertion only. The round 2 code review had no findings.

### Non-blocking review notes (deliberately not fixed)
None. No MINOR or NIT findings were recorded.

## How to try it
`TOOLING_TESTS=1 npx vitest run tests/tooling/coverage.test.ts tests/tooling/commands.test.ts` (or `npm run test:tooling`).

## Run metrics
Questions 0 · assumptions logged 0 in state.json (2 in the spec table) · review rounds 2 · judge rounds 1 · gate runs 5 · escalations 0.

## Known limitations and follow-ups
None. This story is itself a follow-up. The lint, typecheck and e2e sandbox cases still copy the app, because they need its sources (CI 4–18 s each).

## Lessons for the factory (proposals — not applied)
- The first BUILD was blocked because the locked tests had been unlocked only under their owner (TASK-1.1), not under this task. Proposal: a fix story that edits another task's locked tests must unlock them under both the owner and the current task. Add this to the spec/lock step.
- CI colour codes broke a text assertion that passed locally, which cost one extra review round. Proposal: when a spec adds an assertion on tool output, run the check with `FORCE_COLOR=1`, or strip ANSI by default.
