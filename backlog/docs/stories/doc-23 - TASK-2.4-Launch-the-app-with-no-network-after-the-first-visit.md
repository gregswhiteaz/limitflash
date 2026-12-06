---
id: doc-23
title: 'TASK-2.4: Launch the app with no network after the first visit'
type: other
created_date: '2026-12-06T16:25:00Z'
updated_date: '2026-12-06T16:25:00Z'
---
# TASK-2.4: Launch the app with no network after the first visit

Status: Done · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-1 · Requirements: REQ-045 (045.1, 045.2), REQ-051 (051.2) · Branch: doit/TASK-2.4 (head d029b83)

## What was asked
As a learner, launch LimitFlash with no network after the first visit (plane, casino with no signal). A service worker caches every asset on the first visit. With the network off, Home is interactive within 2 s in Chromium and WebKit. Every route-table screen and the chart data load from the cache with no failed request. It works under the Pages path: scope `/limitflash/`. The full offline e2e across a deck, a lesson, the chart viewer and Progress is TASK-9.6 and was not done here. Spec: doit/TASK-2.4/spec.md.

## Assumptions made without asking — please review
This run was autopilot, so every ask item was auto-accepted with the recommended option. Q-1 and Q-2 are listed first.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 | No `skipWaiting`. A new build takes over only after every LimitFlash tab or window is closed, on the launch after the one that downloaded it. | yes | An open drill is never switched to a new build mid-session. Same model as TLH. TASK-2.10's "Update available" + Reload builds on the waiting worker. | Add `skipWaiting` plus an update UX (TASK-2.10) |
| **Q-2 (flag for review)** | The worker URL `/limitflash/sw.js` is permanent. It is never renamed or removed. To retire it, ship a `sw.js` that unregisters itself at the same URL. | Mostly. This is a naming commitment, not a destructive step. Both options were equally permanent. | Browsers keep checking this URL, so renaming would strand installed copies. | Replace the file's content with a self-unregistering worker |
| A-1 | Cache prefix `limitflash-precache-`. Activate deletes only caches with that prefix. | yes | Every project site on `gregswhiteaz.github.io` shares one Cache Storage, so this stops cross-app deletes. | Change the constant |
| A-2 | Cache version is the first 16 hex of SHA-256 over every output file's path and bytes. | yes | Any built byte change gives a new cache. An unchanged build causes no reinstall. | Use another version source |
| A-3 | Navigations get the cached `index.html`. Other same-origin GETs are cache-first with a network fallback. Non-GET and cross-origin requests are not intercepted. | yes | Routes are hash routes, so every navigation is to `/limitflash/`. | Network-first navigations |
| A-4 | A failed registration is silently ignored. | yes | Offline is progressive. Private browsing may have no workers. | Log a warning |
| A-5 | Only URLs under `/limitflash/` work offline. `/limitflash` without the slash needs the network. | no (Pages limit) | A worker at `/limitflash/sw.js` cannot control `/limitflash`. Pages cannot send `Service-Worker-Allowed`. | Custom domain or root-scoped worker |
| A-6 | The e2e opens `/limitflash/` directly, not `/`. | yes | `vite preview` redirects `/`, and that redirect fails offline. | n/a |
| D-1 | Hand-written plugin plus a worker template, ported from TLH. No `vite-plugin-pwa` or Workbox. | yes | No new dependency. | n/a |
| D-2 | Cache-first, versioned cache, no `skipWaiting`. | yes | See Q-1. | n/a |
| D-3 | Worker at `/limitflash/sw.js`, scope `/limitflash/`. | see Q-2 | See Q-2. | n/a |
| D-4 | Playwright blocks service workers by default. Only the two offline specs allow them. | yes | Existing specs keep seeing real network traffic. | n/a |
| D-5 | AC#1 is checked in the e2e by comparing Cache Storage with an independent `readdirSync` of `dist/`. | yes | It checks the real cache. | n/a |
| D-6 | The 2 s bound is checked only in the opt-in slow spec (`npm run e2e:slow`). | yes | Strict timing checks are opt-in by project rule. | n/a |
| D-7 | `src/pwa` unit tests run in the normal suite. The plugin test runs in the tooling group. | yes | Matches the CI triggers. | n/a |

## Clarifications and decisions
- Q-1 and Q-2: auto-accepted (see above). The orchestrator noted that Q-2 is a naming commitment, not an irreversible operation.
- A-1..A-6 and D-4..D-7 were accepted by the orchestrator. Notes were added to TASK-2.8 (the CSP needs `worker-src 'self'`, and the CSP rewrite must happen before precache hashing) and TASK-2.16 (re-check Chrome's Install offer now that the worker ships; TASK-2.3 A-8).
- The spec has no open questions and no questions were asked of the user (`state.json`: questions 0).

## What was built
A production build now writes `dist/sw.js`. A post-build Vite plugin lists every file in `dist/` (the HTML, the JS with the chart data inlined, the CSS, the manifest and the three icons), hashes them into a version and renders the worker template. On install the worker fetches the list with `cache: 'reload'` into `limitflash-precache-<hash>`. On activate it deletes older caches with that prefix and claims clients. It then serves cache-first. The app registers `<base>sw.js` with scope `<base>` after `load`, in production only, and swallows failures. `npm run dev` registers nothing.

Created:
- `tools/pwa/precache-plugin.ts`: build plugin (`limitflash-precache`), port of TLH's.
- `src/pwa/service-worker.js`: worker template.
- `src/pwa/register-service-worker.ts`: registration.
- Tests: `src/pwa/service-worker.test.ts`, `src/pwa/register-service-worker.test.ts`, `tests/tooling/precache-plugin.test.ts`, `e2e/offline.spec.ts`, `e2e/offline-launch.slow.spec.ts` (opt-in), `e2e/support/offline.ts`.

Modified:
- `src/main.tsx`: import and call.
- `vite.config.ts`: `precachePlugin()` after `installPlugin()`.
- `eslint.config.js`: worker globals.
- `playwright.config.ts`: `serviceWorkers: 'block'` by default.
- `tests/tooling/support/sandbox.ts`: copies `src/pwa`.
- `README.md`: Offline paragraph under Deployment.

No new dependency, no `src/ui` or layout-sweep change, no new request to another origin. Changed lines: 696.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | e2e journey: Cache Storage equals `dist/` minus `sw.js`, with index.html, manifest, 3 icons, js and css asserted present | pass | `e2e/offline.spec.ts` |
| SPEC-02 | AC#4 | same journey: scope and script URL under `/limitflash/` | pass | `e2e/offline.spec.ts` |
| SPEC-03 | AC#2 | slow spec timing (opt-in) plus functional offline relaunch in CI | pass | slow run 74 ms and 60 ms (builder), 77 ms and 70 ms (judge) |
| SPEC-04 | AC#3 | every route screen opened offline, no failed request, a grade from the cache | pass | `e2e/offline.spec.ts` |
| SPEC-05, 06 | AC#1, AC#3 | unit tests: install, activate, fetch | pass | `src/pwa/service-worker.test.ts` |
| SPEC-07 | AC#4 | unit test for registration | pass | `src/pwa/register-service-worker.test.ts` |
| SPEC-08 | AC#1 | plugin unit test | pass | `tests/tooling/precache-plugin.test.ts` |
| SPEC-09 | DoD 2-5, 8 | lint, typecheck, tests, e2e, empty diff on `src/ui` and layout files | pass | gates build-1, fix-2, fix-3, fix-4 all PASS |
| SPEC-10 | DoD 7 | README greps and `tests/readme.test.ts` | pass | judge r2 |
| SPEC-11 | AC#2, AC#4 | live script against the deployed site, after merge | pass | main CI 47672286922 deployed |

- Suite counts at judge round 1: `npm test` 31 files / 138 tests, 100% lines. `npm run test:tooling` 9 files / 32 tests. `npm run e2e` 56 passed / 18 skipped. Lint and typecheck exit 0.
- Live run on https://gregswhiteaz.github.io/limitflash/: Chromium offline Home in 33 ms and WebKit in 28 ms, scope `https://gregswhiteaz.github.io/limitflash/`, script `.../sw.js`, no failed requests.
- Builder mutants (no registration call, `.css` filtered out, no navigate mapping, wrong activate filter) all made the tests fail.
- Judge round 1 failed because SPEC-11 could only be run live after merge. Round 2 passed all SPEC-01..11 with the live evidence recorded. Gate runs: 4. Escalations: 0.

## Review
Round 1 had one MAJOR: SPEC-01 did not assert that the built list holds the icons, a JS file and a CSS file. A dropped CSS or icon would have passed because the cache would still equal `dist/`. Fixed: the locked `e2e/offline.spec.ts` was unlocked, assertions added, and a mutant proved the new check fails. Round 2 was clean for both reviewers.

### Non-blocking review notes (deliberately not fixed)
- MINOR: the comment at `e2e/offline-launch.slow.spec.ts:46` says timing ends at the click, but the timer stops when Trash is visible (the stricter end point).
- NIT: the cache version hashes built files but not the worker template. A template-only change installs a new worker that refills an identically named cache with identical bytes. This is harmless and matches TLH.
- Security MINOR, accepted risk: Cache Storage is per origin, so a compromised sibling project site on `gregswhiteaz.github.io` could write a poisoned `limitflash-precache-<version>` entry. Only someone with control of the owner's own sites can do this. Mitigation if it ever matters: a custom domain or a user/org site, or an integrity check inside the worker.

## How to try it
- `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, reload once, go offline, reload.
- `npm run e2e`: includes the offline journey. `npm run e2e:slow`: the 2 s timing spec.
- `npm test && npm run test:tooling`.

## Run metrics
Questions asked: 0 · assumptions logged: 6 (A-1..A-6) plus Q-1 and Q-2 auto-accepted · review rounds: 2 · judge rounds: 2 · gate runs: 4 · escalations: 0 · changed lines: 696.

## Known limitations and follow-ups
- A new deploy is picked up only after every tab is closed. The update notice and Reload belong to TASK-2.10.
- `/limitflash` without the trailing slash needs the network (A-5).
- Offline across a deck, a lesson, the chart viewer and Progress belongs to TASK-9.6. Only the Basic drill exists today.
- Follow-ups for the orchestrator: none new. TASK-2.8 and TASK-2.16 already carry notes from this run.

### Not tracked (below the value bar)
- MINOR: comment at `e2e/offline-launch.slow.spec.ts:46` misstates where timing ends.
- NIT: the cache version does not hash the worker template.

## Lessons for the factory (proposals — not applied)
- Judge round 1 failed only because a post-merge live check (SPEC-11) could not run before merge. Proposal: let the Judge mark such manual-after-merge items "pending live" without counting a failed round.
- A "fix" brief asked for an edit to a locked file and the builder was refused (the MINOR comment). Proposal: make the fix brief state which locked files are unlocked for each item.
