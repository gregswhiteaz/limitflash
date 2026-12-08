---
id: doc-100
title: 'TASK-2.12: Tap every control comfortably on an iPhone'
type: other
created_date: '2026-12-08T05:06:00Z'
updated_date: '2026-12-08T05:06:00Z'
---
# TASK-2.12: Tap every control comfortably on an iPhone

Status: Done · Completed: 2026-12-07 · Epic: TASK-2 — Launch and choose · Milestone: m-2 · Requirements: REQ-046.4 (REQ-046) · Branch: doit/TASK-2.12

## What was asked
Every control on Home and each route screen (and the drill card, feedback, deck summary and resume states) must be at least 44 x 44 CSS px at 375 x 667. A 40 x 40 control must fail the check and name the screen and the element. A newly added screen must be picked up without changing the check. Spec: doit/TASK-2.12/spec.md.

Most of this already existed in the hand-written layout sweep. The gaps were that nothing visited each `ROUTES` screen automatically, and no state showed the BB limpers card with Check and Raise.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The route check keeps TASK-8.2's `CHART_CELL_EXEMPTION`, so `#/chart` passes with its grid body cells exempt. | yes | Reuses `expectTouchTargets` unchanged. The exemption is already an open question for the user (TASK-8.2 Q-1). | If the user rejects TASK-8.2 Q-1, this test fails on `#/chart` until the grid is redesigned. |
| A-2 | The route list is Home (`#/`) then every `ROUTES` entry in table order. `#/resume` is not a `ROUTES` entry. Its real states are already in the sweep. | yes | `src/ui/routes.ts`; `ResumeDeck.tsx`. | Add `#/resume` as an extra fixed screen. |
| A-3 | Each real screen opens with a full page load (`about:blank`, then the URL), then waits for the first `#app-root h1`. | yes | A hash-only change would leave the previous h1 visible (race). | Wait for the h1 named after the route label. |
| A-4 | The new route, stub and registry tests run only in `chromium-375x667` and `webkit-375x667`. | yes | The AC says 375 x 667. Keeps CI lean. | Run at every sweep width. |
| A-5 | AC#4's "stub states" are met by the real fixture states later stories registered. Only the BB limpers Check/Raise state was missing, so it was added. A guard test names all 9 AC#4 states. | yes | Real states are stronger than stubs. | Add separate stub states. |

## Clarifications and decisions
No questions were asked. Spec typo: the fixture is `ACTION_FIXTURES`, not `LAYOUT_FIXTURES`. The build used the right one.
- D-1: helper in `e2e/support/layout.ts`, tests in the existing sweep (Lean CI).
- D-2: the helper takes a `visit(page, screen)` callback, so real screens and stub tables share one measuring call.
- D-3: it visits every screen even after a failure and throws one error listing all failing screens.
- D-4: edits to the locked `e2e/layout-sweep.spec.ts` are additive only.

## What was built
No `src/` change.
- `e2e/support/layout.ts`: `expectTouchTargets` now returns the number of targets measured (message, selector, tolerance and exemption unchanged). New `routeScreens(routes)` (Home first, then table order), `expectTouchTargetsOnScreens(page, screens, visit)`, and the `SweepScreen` and `MeasuredScreen` types.
- `e2e/layout-sweep.spec.ts` (additive): new state "Advanced drill BB limpers card, Check and Raise", and four tests: the route-driven check on the real `ROUTES`, a 40 x 40 stub failure test, a stub-table visit test, and the AC#4 registry guard. A header comment line was added.
- `README.md`: one sentence saying the sweep opens Home and every `ROUTES` screen at 375 x 667, so a new `ROUTES` line is covered without editing the sweep.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Route test visits Home and all 7 `ROUTES` at 375x667; asserts viewport, hrefs equal `routeScreens(ROUTES)`, and at least 1 target each | PASS | judge round 1 |
| SPEC-02 | AC#2 | 40x40 stub fails, naming screen and element | PASS | judge round 1 |
| SPEC-03 | AC#3 | Stub table (Stub A order 2, Stub B order 1) is visited in table order, no edit to the check | PASS | judge round 1 |
| SPEC-04 | AC#4 | BB limpers Check/Raise state passes the sweep | PASS | judge round 1 |
| SPEC-05 | AC#4 | Guard lists all 9 AC#4 states | PASS | judge round 1 |
| SPEC-07 | gates | lint, typecheck, unit tests, e2e | PASS | gates/build-1.json, fix-2.json; CI run 47990376665 green |
| SPEC-08 | README | grep for the sentence | PASS | judge round 1 |

- The judge's own stub routes were picked up with no edit to the check.
- 40x40, 44x40, a 30x30 link and a 43px role=button each fail, naming the screen and the element. Exactly 44 passes and 43.5 fails.
- A real-app injection that made the Basic buttons 30px tall failed with the screen named.
- Judge: 1 round, all 7 items PASS, no send-backs.

## Review
Round 1 (code): no blocking findings, 2 NITs. Security review skipped (test-only change).

### Non-blocking review notes (deliberately not fixed)
- NIT: `stubVisit` renders Home for any href with no matching table entry, not only `#/`. Optional fix is to compare against `HOME_HREF`.
- NIT: the gate warns 222 changed lines against a budget of 220 (fails only above 440).

## How to try it
`npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 -g "touch"`
Full: `npm run lint && npm run typecheck && npm test && npm run e2e`

## Run metrics
Questions 0 · assumptions logged 5 (in spec) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines about 222 (3 files, +214/-8).

## Known limitations and follow-ups
- If the user rejects the chart-cell exemption (TASK-8.2 Q-1), this check fails on `#/chart` until the grid is redesigned. That is owned by TASK-8.2.
- No other follow-ups.

## Lessons for the factory (proposals — not applied)
None. The only slip was a spec typo (`LAYOUT_FIXTURES` for `ACTION_FIXTURES`), which the build handled.
