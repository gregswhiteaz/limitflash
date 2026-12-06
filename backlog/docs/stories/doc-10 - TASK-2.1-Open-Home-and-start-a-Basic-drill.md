---
id: doc-10
title: 'TASK-2.1: Open Home and start a Basic drill'
type: other
created_date: '2026-12-06T07:54:00Z'
updated_date: '2026-12-06T07:54:00Z'
---
# TASK-2.1: Open Home and start a Basic drill

Status: Done · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-0 · Requirements: REQ-010.1 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-049.1) · Branch: doit/TASK-2.1

## What was asked
When the app opens it shows Home: the heading "LimitFlash" and one entry per activity in a route table. Picking an entry opens that activity's screen, and every screen has a way back to Home. The story also had to create the shared layout sweep that later stories register their screens in. The sweep covers axe, no horizontal scroll from 320 to 1440 px, 44 px touch targets, own-origin requests, and an optional "drill card fits 375x667" check. Spec: doit/TASK-2.1/spec.md.

Basic drill itself is registered by TASK-4.1. The production route table is therefore empty, and the Home -> Basic drill behaviour is proven with stub screens in component tests.

## Assumptions made without asking — please review
Q-1..Q-3 were auto-accepted (recommended option) in autopilot. The user did not answer them. A-1..A-10 are spec assumptions.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 | Add `happy-dom` 21.0.4 (exact pin, dev only) for DOM component tests, per-file `// @vitest-environment happy-dom`, `react-dom/client` + `act`, no Testing Library | yes | Cheapest way to test routing without a browser; same pin as TLH | Remove the dependency and move the 6 routing tests to e2e |
| Q-2 | Hash URLs (`#/basic`), Home at no hash or `#/`, plain `<a href>` links | yes | Works on GitHub Pages without a 404.html fallback | Switch to the History API plus a 404 fallback (TASK-2.2 territory) |
| Q-3 | Home has an "Activities" nav of full-width link rows (>= 44 px). The nav is omitted when empty. The shell draws a "Back to Home" link on every routed screen | yes | Simplest UX that meets the touch-target rule | Change the text or markup in `Home.tsx` / `App.tsx` |
| A-1 | The sweep registry is an explicit `SWEEP_STATES` list in `e2e/layout-sweep.spec.ts`, not derived from `ROUTES` | yes | Drill states need setup a route cannot express | Derive from `ROUTES` (TASK-2.12 / 2.13 may) |
| A-2 | Scroll check widths are `[320, 375, 390, 768, 1024, 1280, 1440]` (union of DoD#1 and DoD#7), via `setViewportSize`, restoring the viewport after | yes | Covers both DoD lists | Edit the list in `layout.ts` |
| A-3 | "Interactive element" for the 44 px check is a visible element matching a fixed selector list (`a[href]`, `button`, inputs, ARIA roles, and so on). Hidden elements are skipped | yes | Avoids false failures on hidden controls | Edit the selector |
| A-4 | "Drill card fits" is an opt-in `drillCard: true` per state: at 375x667, `scrollHeight <= clientHeight` | yes | REQ-047.2 | Change the check |
| A-5 | Every sweep state also records request origins and fails on any foreign origin | yes | Meets DoD#2 for Home and DoD#8 for later states | Remove the call |
| A-6 | 4 self-test probes (`setContent` fixtures) run only in the two 375x667 projects and are skipped in the other 4 (Lean CI, D-1 detective) | yes | The probes check the helpers, not layouts | Drop the skip |
| A-7 | An unknown hash, `#`, `#/` or none shows Home and leaves the URL alone. Paths match exactly (`#/basic/` is not `#/basic`) | yes | Simplest safe fallback | Rewrite the URL or add a not-found screen |
| A-8 | Layout-only CSS: border-box, system font, a centred 640 px column with 16 px padding, wrapping of long words. No colours | yes | Palette belongs to TASK-2.15 | Edit `app.css` |
| A-9 | `e2e/smoke.spec.ts` and `src/ui/App.test.tsx` stay unchanged. With empty `ROUTES` the static render is `<main id="app-root"><h1>LimitFlash</h1></main>` | yes | Preserves existing contracts | n/a |
| A-10 | Navigation uses plain `<a href="#/…">` links and `useSyncExternalStore` on the hash. Links add history entries, so browser Back returns to Home | yes | No router dependency | Add a router |
| D-1..D-6 | `RouteEntry = {id, label, path, order, Screen}` sorted by `order` (stable); the shell draws the back link; production `ROUTES` is `[]`; the `happy-dom` pin; hash URLs; Home presentation | yes | See spec section 4 | Spec section 4 |

Deviations recorded during the build (found by running things, not by the spec):
- SPEC-12 probe fixture needs `<!doctype html>`. Without it the page is in quirks mode, where `clientHeight` equals the page height and the check can never fail.
- SPEC-13 probe uses port 65535, not 9. WebKit blocks port 9 (Fetch "bad ports") before any request event, so nothing would be recorded.
- O-1: `tests/tooling/support/sandbox.ts` (a TASK-1.1 file) now copies whole `src/ui/` and `e2e/support/` directories. Details are under Review.

## Clarifications and decisions
Questions: 3 (Q-1..Q-3 above), all auto-accepted. Decisions D-1..D-6 are in the table above and in spec section 4. The sweep decision is that Home is the first registered state, and each later story adds its own entry.

## What was built
- `src/ui/routes.ts` has `RouteEntry`, the empty production `ROUTES`, `HOME_HREF`, `hrefFor`, `homeEntries` (sorted by `order`) and `routeForHash` (exact match, else Home).
- `src/ui/Home.tsx` renders the h1 and the "Activities" nav. The nav is omitted when there are no entries.
- `src/ui/App.tsx` reads `location.hash` with `useSyncExternalStore`, renders Home or the routed screen, draws the shell's "Back to Home" link, and takes an optional `routes` prop for tests. It is the only way tests inject routes.
- `src/ui/app.css` is layout only. `src/main.tsx` imports it.
- `e2e/support/layout.ts` has `expectNoHorizontalScroll`, `expectTouchTargets`, `expectDrillCardFits`, `recordRequestOrigins` and `expectOnlyOrigin`.
- `e2e/layout-sweep.spec.ts` has `SWEEP_STATES` (Home) and 4 probes.
- Tests: `src/ui/App.routing.test.tsx` (6 acceptance tests), `src/ui/routes.test.ts` (2 unit tests).
- `package.json` / `package-lock.json` add `happy-dom` 21.0.4. `README.md` gets a "Screens and the layout sweep" section.
- `tests/tooling/support/sandbox.ts` is modified (O-1).

How to register a screen later: add a `RouteEntry` to `ROUTES` in `routes.ts`, and add a `SWEEP_STATES` entry in the sweep spec (`drillCard: true` for drill cards).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | Home heading and entries, route order, open screen, Back to Home, browser Back, deep link, unknown hash | `src/ui/App.routing.test.tsx` (happy-dom) | Pass | 6 tests green; judge also ran the real journey in chromium and webkit on an isolated copy |
| SPEC-07 | Route helpers | `src/ui/routes.test.ts` | Pass | 2 tests |
| SPEC-08 | Static shell render unchanged | unchanged `src/ui/App.test.tsx` | Pass | Unchanged, still passes |
| SPEC-09 | Home passes the sweep | `e2e/layout-sweep.spec.ts` in 6 projects | Pass | Judge: with 30 px rows the sweep fails naming "Basic drill"; with `min-width: 400px` it fails at 320, 375 and 390 only |
| SPEC-10..13 | Each check fails on bad input and passes on good input | Self-test probes in the 375x667 projects | Pass | 14 passed, 16 skipped for the sweep file |
| SPEC-14 | Lint, typecheck, Prettier | `npm run lint`, `npm run typecheck`, `npm run format` | Pass | 0 warnings |
| SPEC-15 | Unit tests, coverage, CI | `npm test`, CI | Pass | 58 passed (13 files), 100% lines; CI 47624500492 and Tooling 47624500428 green on 5aec227 |
| SPEC-16 | README section | README grep test | Pass | Found |

- Whole suite: `npm test` 58 passed. `npm run e2e` 38 passed, 16 skipped. `npm run test:tooling` 18 passed. Both local and CI.
- Locked acceptance tests: `e2e/layout-sweep.spec.ts` and `src/ui/App.routing.test.tsx`, unchanged since being locked.
- Gates: 4 runs, all PASS (build 1, fix 2, 3, 4).
- Judge round 1: PASS (no failed items, no unproven AC or DoD, integrity PASS).
- First e2e run had 3 probe failures (SPEC-12 on both browsers, SPEC-13 on WebKit). Both were fixture problems, fixed as recorded above.

## Review
- Round 1: no blocking findings from the code or security reviews. After that the orchestrator found the branch Tooling run red (47624180766). The tooling sandbox copied app files one by one, so the new `Home`, `routes`, `app.css` and `layout.ts` were missing and every sandbox `npm` run failed (5 of 18 failed locally too). This was the only gate gap. Fix brief O-1: the sandbox now copies `src/ui/` and `e2e/support/` as directories. `src/core/` and other e2e specs are still not copied, and no tooling assertion was changed.
- Round 2: no blocking findings. Security: no findings (hash is never rendered or used in a URL, lookup is exact match against static paths, `happy-dom` is dev only and past the CVE-2025-61927 fix, the sandbox paths are fixed constants).

### Non-blocking review notes
- MINOR `tests/tooling/coverage.test.ts:26`: the "overall below 70%" probe holds only while covered `src/ui` code stays under about 230 lines. Now that `src/ui` is copied into the sandbox, the probe will start failing once screens add that much covered code. The comments there are out of date. See follow-ups.
- NIT `e2e/support/layout.ts:93`: `let sizes: number[]` forces dead `= 0` destructuring defaults. Optional, left as is.

## How to try it
- `npm run build && npm run preview`, then open http://localhost:4173/. Home shows "LimitFlash" and no entries until TASK-4.1 registers Basic drill.
- `npm test -- src/ui`
- `npm run e2e -- e2e/layout-sweep.spec.ts`
- `npm run test:tooling`

## Run metrics
Questions asked 3 (auto-accepted) · assumptions logged 10 (A-1..A-10, plus D-1..D-6) · review rounds 2 · judge rounds 1 · gate runs 4 · escalations 0 · sendbacks 0 · changed lines 595 in 13 files (spec budget 620 lines, 12 files; the 13th is the O-1 sandbox file).

## Known limitations and follow-ups
- No production entry. Basic drill is registered by TASK-4.1 (AC#8 owns the real Home -> Basic drill -> Home e2e).
- Route-table validation and the REQ-010.1 order with stub activities belong to TASK-2.9. Auto-iterating `ROUTES` in the sweep belongs to TASK-2.12 / 2.13.
- Follow-ups:
  1. [infra] Make the `tests/tooling/coverage.test.ts` "overall below 70%" probe independent of app size (for example raise `src/ui/gap.ts` to `module(400)` or scale it to the app, and fix the stale comments). It WOULD plausibly cause a real failure (red Tooling) once covered `src/ui` code exceeds about 230 lines, which later screen stories will reach. Owner: no existing task. Needs a new infra task or an AC on TASK-2.2 / a tooling task.
- Not tracked (infra, below the value bar): the `layout.ts:93` tuple-type NIT (no failure possible).

## Lessons for the factory (proposals — not applied)
- The build gate runs `npm test`, lint and typecheck but not `npm run test:tooling`, so the red Tooling run was found only after review round 1 and cost a whole extra fix, review and judge cycle. Proposal: when a change touches `package.json`, `tests/tooling/**`, `src/ui/**` imports or other tooling-relevant paths, the builder runs `npm run test:tooling` locally before pushing. Better still, the gate runs it automatically when those paths change.
- The spec's Test plan listed "`npm run test:tooling` unchanged at 18" without verifying it, because the sandbox copy list was never checked against the new files. Proposal: for any story that adds files under `src/ui` or `e2e/support`, the spec author checks `tests/tooling/support/sandbox.ts` and says whether it is affected.
- Two probe fixtures (quirks mode, WebKit bad ports) were specified without being tried. Proposal: spec-time checks for `setContent` probes should run in both browsers before they are written into the spec.
