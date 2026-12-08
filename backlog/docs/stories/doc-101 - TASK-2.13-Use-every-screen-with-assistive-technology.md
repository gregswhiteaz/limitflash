---
id: doc-101
title: 'TASK-2.13: Use every screen with assistive technology'
type: other
created_date: '2026-12-08T05:50:00Z'
updated_date: '2026-12-08T05:50:00Z'
---
# TASK-2.13: Use every screen with assistive technology

Status: Done · Completed: 2026-12-07 · Epic: TASK-2 — Launch and choose · Milestone: m-2 · Branch: doit/TASK-2.13

## What was asked
Every screen (Home plus all 7 routes) must pass automated accessibility checks (axe) in Chromium and WebKit. A screen with a violation must fail the run and name the screen and the rule. The storage-error and update-notice states must stay covered. Spec: doit/TASK-2.13/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The 5 E02 states (progress couldn't be loaded, reset confirmation, progress won't be saved x2, Update available) count as scanned through the existing `SWEEP_STATES` axe loop. A guard test fails if one is removed. | yes | Their setup (unreadable IndexedDB, hidden IndexedDB) can't be undone on a shared page, so they can't be re-opened in the route test. | Re-open each in a fresh browser context in the route test. |
| A-2 | Route scan, stub tests and guard run only in `chromium-375x667` and `webkit-375x667`. | yes | The AC names those two browsers; keeps CI lean. | Run at every sweep viewport. |
| A-3 | Screens open as in TASK-2.12: `about:blank`, full load of the URL, wait for the first `#app-root h1`. Home first, then `ROUTES` in order. | yes | Avoids the same navigation race. | Hash-only navigation. |
| A-4 | "A stub screen was scanned" is proven by the list of axe rules that passed on it (a stub with a link reports `link-name`). | yes | A visit log alone doesn't show axe ran on that content. | Count passed rules only. |

## Clarifications and decisions
No questions were asked.

## What was built
Test-only change; no `src` change.
- `e2e/support/layout.ts`: new `checkScreens` visits each screen, runs a check and collects every failure into one error. `expectTouchTargetsOnScreens` is rebuilt on it with the same signature and messages.
- `e2e/support/axe.ts`: `expectNoAxeViolations` now returns the passed rule ids. New `expectNoAxeViolationsOnScreens` prefixes failures with `axe on <label> (<href>):`.
- `e2e/layout-sweep.spec.ts` (additive): 4 new 375x667 tests: real-route scan, E02 registry guard, violating-stub test, stub table.
- `README.md`: the sweep section now says axe is run too.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Home + 7 routes, zero violations | e2e route scan, Chromium + WebKit | Pass | judge verdict |
| SPEC-02 | E02 states stay scanned | guard test on `SWEEP_STATES` | Pass | judge verdict |
| SPEC-03..07 | Stub violation names screen and rule; TASK-2.12 touch behaviour unchanged | stub tests, existing touch tests | Pass | judge verdict |
- Judge round 1: PASS 7/7. The judge injected an unnamed button into Settings; the scan failed naming the screen and `button-name`. Holdout stubs breaking image-alt, color-contrast and label each failed and named the screen.
- Gate runs: 2. Branch CI run 47994602811 failed once on an unrelated flaky test (`e2e/pages-base-path.spec.ts:86`, WebKit); the re-run passed.

## Review
Code review r1 was clean. Security review was skipped (test-only change). No blocking findings.

### Non-blocking review notes (deliberately not fixed)
- J-1-01 (LOW): WebKit axe reports some low-contrast text as "incomplete", which the helper ignores. Chromium still catches it.

## How to try it
`npm run e2e` (the new tests are in `e2e/layout-sweep.spec.ts`, names starting `axe:`).

## Run metrics
Questions 0 · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · about 157 lines added, 13 removed in 4 files.

## Known limitations and follow-ups
- [infra] Make the base-path Basic drill e2e wait for Continue focus before pressing Enter: owned by TASK-1.19. It caused a real CI failure (flaky WebKit run on this branch).

Not tracked (infra, below the value bar): J-1-01, WebKit "incomplete" contrast results are ignored. It is covered by Chromium and has not caused a failure.

## Lessons for the factory (proposals — not applied)
- Pre-existing flaky e2e tests cost a CI re-run here. Proposal: when a gate failure is unrelated to the diff, file the fix task at once (done here as TASK-1.19).
