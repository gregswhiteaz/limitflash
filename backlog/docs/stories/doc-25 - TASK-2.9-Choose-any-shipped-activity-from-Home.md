---
id: doc-25
title: 'TASK-2.9: Choose any shipped activity from Home'
type: other
created_date: '2026-12-06T17:16:00Z'
updated_date: '2026-12-06T17:16:00Z'
---
# TASK-2.9: Choose any shipped activity from Home

Status: Done · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-1 · Requirements: REQ-010.1, REQ-046.1, REQ-046.4, REQ-047.2, REQ-049.1 · Branch: doit/TASK-2.9 (build 8a678b2, branch CI 47677525182 green)

## What was asked
Home lists one entry per registered route, and it must be able to list any subset of the seven REQ-010.1 activities (Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings) in that fixed order. Five acceptance criteria:
1. Any subset lists exactly its registered activities, in order, with none for unregistered ones.
2. With a seven-stub test table, each Home entry opens its stub screen and you can return to Home.
3. A registration that is not one of the seven fails the route-table test and names the entry.
4. At 320 and 1440 px, all seven entries show in order, none is cut off, and the page doesn't scroll sideways.
5. Axe reports zero violations on the seven-entry Home in Chromium and WebKit.

Spec: doit/TASK-2.9/spec.md.

## Assumptions and decisions to review
| ID | Assumption / decision | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (auto-accepted, recommended) | Append-only edit of the locked `e2e/layout-sweep.spec.ts`, unlocked under TASK-2.1 and TASK-4.1 (reason "TASK-2.9 Q-1"). It adds one sweep state, one probe and an optional per-state `check` hook (7 to 9 tests). No assertion was removed or loosened. | yes | The Lean CI rule keeps one shared layout sweep. The alternative was a separate e2e file. | Revert the append and move the state to a new spec file. |
| DEV-1 (approved recorded deviation) | `src/core/chart/full-ring.ts`, outside the spec's file list, gained `with { type: 'json' }` on its two JSON imports. | yes | Playwright runs the spec under Node ESM. Importing the route table pulls in routes.ts, BasicDrill, core and full-ring.json, and Node refuses JSON imports without the attribute. It is 2 lines with no behaviour change. Vite, Vitest and tsc accept it. | Drop the attributes and build the fixture from a Vite bundle instead, which is a bigger departure from D-1. |
| A-1 | Activity ids are `learn`, `basic`, `advanced`, `focus`, `chart`, `progress`, `settings`, in that order. | yes | `basic` and `chart` already exist as ids. The rest use the first word of the label. Ids are never shown. | Rename in `ACTIVITIES`. |
| A-2 | `ACTIVITIES` fixes id, label and position only, not `path`. Stubs use `/<id>`. | yes | The story that ships a screen should choose its URL. | Fix all seven paths now. |
| A-3 | `routeTableErrors` also reports wrong label or order, duplicate ids and duplicate paths, besides unknown activities. | yes | AC#1's order depends on `order`. A duplicate path would make an entry unreachable. TASK-2.1 deferred this validation to this story. | Keep only the unknown-id check. |
| A-4 | "Not cut off" means each entry link has `left >= 0`, `right <= clientWidth` (0.01 px tolerance) and `scrollWidth <= clientWidth + 1`. | yes | The existing no-horizontal-scroll check can't see content clipped by `overflow: hidden`. | Use screenshot comparison. |
| A-5 | The in-view check runs at every `SWEEP_WIDTHS` width (320 to 1440), not only 320 and 1440. | yes | It costs 5 more resizes per run. | Use `[320, 1440]` only. |
| A-6 | `Home.tsx`, `App.tsx` and `app.css` need no change. | yes | Home already sorts by `order` and rows are at least 44 px. The sweep confirmed it. | n/a |
| A-7 | `src/ui/stub-routes.tsx` lives in `src/`, is counted by coverage, and stays out of the bundle because nothing on the `main.tsx` import graph imports it. | yes | One source for the seven stubs, shared by happy-dom tests and the Playwright fixture. SPEC-09 greps `dist/` for "stub screen". | Duplicate the stubs under `e2e/support/`. |

## Clarifications and decisions
- Questions asked: 1 (Q-1, auto-accepted). Escalations: 0.
- D-1: the seven-stub Home reaches the browser as a fixture page. `homeFixtureHtml(routes)` renders `Home` with `renderToStaticMarkup`, inlines `app.css`, and the sweep opens it with `page.setContent`. This avoids a stub build or a second preview server, which TASK-4.1 D-2 removed.
- D-2: order comes from the catalogue. `routeTableErrors` requires `order === index + 1` and a label equal to the catalogue label. `RouteEntry` and `homeEntries` are unchanged.
- D-3: labels are the REQ-010.1 names exactly.
- D-4: the AC#3 test is a Vitest check, `expect(routeTableErrors(ROUTES)).toEqual([])`. There is no runtime throw and no narrowed `id` type.

## What was built
- `src/ui/routes.ts`: added `ACTIVITIES` (the seven activities in Home order), `ActivityId` and `routeTableErrors(routes)`. It is pure and returns one message per problem (unknown activity, wrong label or order, duplicate id, duplicate path), each naming the entry. `ROUTES` still holds only Basic drill.
- `src/ui/stub-routes.tsx`: test-only `SEVEN_STUB_ROUTES`. Each stub renders `<h1><label> stub screen</h1>`.
- `src/ui/route-table.test.ts`: tests for SPEC-03 and SPEC-04.
- `src/ui/Home.activities.test.tsx`: happy-dom tests. SPEC-01 covers all 128 subsets, and SPEC-02 covers seven open-and-return round trips.
- `e2e/support/home-fixture.ts`: `homeFixtureHtml(routes)`.
- `e2e/support/layout.ts`: `expectInView(page, selector, name)`, which fails with a message naming the cut-off element.
- `e2e/layout-sweep.spec.ts` (locked, append-only): the optional `check` hook, the "Home with seven stub activities" state (origin, axe, touch targets, no horizontal scroll, in-view) and the in-view probe.
- `src/core/chart/full-ring.ts`: DEV-1.
- `README.md`: "Screens and the layout sweep" now describes `ACTIVITIES`, `routeTableErrors` and the test-only stubs.
- No new dependencies. Production behaviour is unchanged: Home still shows only "Basic drill".

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | `Home.activities.test.tsx`, every subset of the seven | pass | judge round 1 |
| SPEC-02 | AC#2 | same file, each entry opens its stub and Back to Home returns | pass | judge round 1 |
| SPEC-03 | AC#3, AC#1 | `route-table.test.ts`, production `ROUTES` has no errors | pass | judge mutation: adding a poker entry to `ROUTES` fails the test |
| SPEC-04 | AC#3 | `route-table.test.ts`, unknown, wrong label or order, duplicates, catalogue order | pass | judge round 1 |
| SPEC-05 | AC#4, AC#5, DoD 4-6, 8 | sweep state "Home with seven stub activities" | pass | green in all 6 projects (Chromium and WebKit at 375, 390 and 1280) |
| SPEC-06 | AC#4, DoD 1 | in-view probe (cut-off link, fitting link, empty body) | pass | runs in the two 375x667 projects |
| SPEC-07 | DoD 2 | `npm run lint && npm run typecheck` | pass | gate |
| SPEC-08 | DoD 1, 3 | `npm test && npm run e2e` | pass | 152 unit tests in 36 files, 99.77% line coverage. e2e: 66 passed, 22 skipped, 0 failed |
| SPEC-09 | DoD 1, AC#1 | `npm run build && ! grep -rqF "stub screen" dist` | pass | no stub in the bundle |
| SPEC-10 | DoD 7 | README grep | pass | gate |

- Gates: build-1, fix-2 and fix-3, all PASS (370 changed lines, 9 files).
- Judge round 1: PASS on SPEC-01 to SPEC-10, with no unproven AC or DoD. Test integrity passed, and the locked-file diff is append-only. The judge also ran the app in Chromium at 375x667: Home lists only "Basic drill", it opens `#/basic`, and Back to Home returns.
- Sendbacks: 0. Item failures: 0.

## Review
Round 1: no blocking findings. Security was clean: no new input paths, no new dependencies, stubs don't ship, and the fixture is built from repo constants and runs in the test process only. DEV-1 was judged on substance as a recorded deviation.

### Non-blocking review notes (deliberately not fixed)
- MINOR, `e2e/layout-sweep.spec.ts:174`: the in-view probe covers only the outside-the-viewport and no-match branches of `expectInView`. The clipped-text (`scrollWidth`) branch has no fixture. The judge's holdout check shows the branch works. The fixtures were copied as the spec gave them.
- NIT, `src/ui/routes.ts:45`: the `ActivityId` export is unused but the spec requires it.

## How to try it
- `npm test` runs the unit and DOM tests, including `src/ui/route-table.test.ts` and `src/ui/Home.activities.test.tsx`.
- `npm run e2e` runs the layout sweep, including "Home with seven stub activities".
- `npm run build && ! grep -rqF "stub screen" dist` confirms no stubs ship.
- `npm run dev` shows the real Home, which has only "Basic drill".

## Run metrics
Questions 1 · assumptions logged 7 (A-1..A-7) · recorded deviations 1 · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · changed lines 370 in 9 files (spec budget was 8 files and 420 lines; the extra file is DEV-1).

## Known limitations and follow-ups
- Production `ROUTES` still has only Basic drill. Each screen story registers its own Home entry and picks its own path: Advanced (E05), Chart (E08-S01), Learn (E03), Focus (E10), Progress (E09), Settings (E10). `routeTableErrors` will enforce the label and order when they do.
- Rank on Home, Resume deck and "Start here" belong to E09, E07 and E03.
- The all-screen axe and touch-target walks stay with TASK-2.12 and TASK-2.13.
- `[trainer]` No new task. Optionally, when a test-helper pass happens, add a clipped-text fixture to the in-view probe (see Not tracked).

### Not tracked (below the value bar)
- The code MINOR at `e2e/layout-sweep.spec.ts:174`: the in-view probe doesn't exercise `expectInView`'s `scrollWidth` branch. The judge's holdout check shows the branch works, so this is a test-strength gap in a test helper, not a product bug.
- The NIT at `src/ui/routes.ts:45`: the `ActivityId` export is unused but required by the spec.

## Lessons for the factory (proposals — not applied)
- Spec step: when a spec has Playwright import `src/` code, note that Node ESM may need JSON import attributes. This run found out only at the first e2e run and needed DEV-1. A "Playwright imports src" check in the spec template would surface it earlier.
- Nothing else was slow or wrong: 0 sendbacks and 1 judge round.
