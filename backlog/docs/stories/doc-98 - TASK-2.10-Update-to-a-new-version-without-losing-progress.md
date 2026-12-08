---
id: doc-98
title: 'TASK-2.10: Update to a new version without losing progress'
type: other
created_date: '2026-12-08T03:56:00Z'
updated_date: '2026-12-08T03:56:00Z'
---
# TASK-2.10: Update to a new version without losing progress

Status: Done · Completed: 2026-12-07 · Epic: TASK-2 — Launch and choose · Milestone: m-2 · Requirements: REQ-053 (053.1, 053.3; 053.2 is TASK-7.10) · Branch: doit/TASK-2.10

## What was asked
When a newer build has been downloaded and is waiting, Home shows "Update available" with a Reload button. Reload loads the new build. Answers, lesson ticks and settings are kept, and older stored data is migrated. Nothing reloads on its own. Spec: doit/TASK-2.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Updates are found only by the browser's own checks. The app does no polling. | yes | A launch is when a deploy matters, and the browser already checks then. | Add `registration.update()` on Home mount or `visibilitychange`. |
| A-2 | Once `available` is true it stays true for the life of the page. | yes | The new build is still the one to load. | Hide the notice after a `controllerchange` from another tab. |
| A-3 | No notice on a first visit (no controller). | yes | A first install is not an update. | — |
| A-4 | In e2e, "build N+1" is build N's output with a meta tag added to `index.html` and `sw.js` re-rendered by the precache plugin's own functions. | yes | The service worker sees a genuine new version, and no test flag is needed in production code. | A second `vite build` with an env flag. |
| A-5 | The e2e rewrites IndexedDB to its schema-1 shape while N+1 waits, so N+1's launch runs the 1→2 migration. | yes | This exercises the real reload and migration path. | Rely on the vitest migration tests only. |
| A-6 | After each reload the journey awaits `registration.update()`. | yes | It makes timing deterministic in WebKit. | Wait for the browser's own check. |

## Clarifications and decisions
- Q-1 (auto-accepted): SKIP_WAITING is sent only when Reload is picked. Only the tab that asked reloads, and other tabs are never reloaded (D-1).
- Q-2 (auto-accepted): TASK-2.4's `not.toContain('skipWaiting')` assertion is replaced by "exactly one call, only for the exact message". A note was added on TASK-2.4.
- Q-3 (auto-accepted): The notice sits under the Home heading, with no dismiss control and no other text.
- D-2: The e2e uses two stock `vite preview` servers (4175 chromium, 4176 webkit) instead of a custom update server.
- D-3: State flows through a page-wide `AppUpdate` store and `UpdateNoticeContext`, whose default is `available: false`. Home snapshots and tests are unchanged.
- Beyond the spec: errors in the registration chain are swallowed. `register()` resolves `undefined` when service workers are blocked, and without this the app threw.

## What was built
- `src/pwa/app-update.ts`: watches the registration and sets `available` when a worker is waiting or installed under a controller. `reload()` posts `{type:'SKIP_WAITING'}` once to the current waiting worker. The tab reloads once on `controllerchange`, and only if it asked.
- `src/pwa/service-worker.js`: a `message` listener calls `skipWaiting()` only for the exact message.
- `src/pwa/register-service-worker.ts`: an `onRegistered(registration, container)` callback, wired up in `src/main.tsx`.
- `src/ui/UpdateNotice.tsx`, `Home.tsx` and `app.css`: the notice on Home only.
- `e2e/update.spec.ts` and `e2e/support/update-builds.ts`: the two-build journey, with helpers TASK-7.10 can reuse. `playwright.config.ts` gains two web servers, and `dist-update` is git-, lint- and prettier-ignored.
- `e2e/layout-sweep.spec.ts`: one new state, "Home, Update available". The README Offline paragraph is updated.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05, 07, 08 | notice, watch, reload once, worker message, Home-only, registration callback | vitest unit and acceptance tests | PASS | gates/*.json |
| SPEC-06 | N → N+1 journey, data kept and migrated (schema 1 → 2) | `e2e/update.spec.ts`, Chromium and WebKit | PASS | judge/ |
| SPEC-09 | layout sweep | `e2e/layout-sweep.spec.ts` | PASS | notice fits at 375×667, ends at 158.9 |
| SPEC-10, 11 | README, lint, typecheck, test, e2e | gates | PASS | CI 47980583548, Tooling 47980583514 green |

- Judge r1 passed all 11 items in both browsers, with no send-backs. Its manual checks:
  - The notice appears only when N+1 is waiting.
  - Reload causes exactly one navigation into N+1.
  - Answers, ticks and settings are kept.
  - Schema-1 data migrates to v2, and sparse keys are preserved.
  - A second tab is not reloaded.
  - 15 near-miss messages are ignored.
  - No errors when service workers are blocked.
  - The journey passed 30/30 repeated runs.

## Review
Review r1 found no blocking issues. Screenshots are in doit/TASK-2.10/judge/.

### Non-blocking review notes (deliberately not fixed)
- MINOR (code): the new catch in the registration chain is untested and could hide real errors.
- MINOR (code): `playwright.config.ts` starts two extra preview builds on every e2e run (under a second each).
- MINOR (code): a duplicated IndexedDB tick write in the e2e.
- MINOR (security): other old-build windows lose the old precache when N+1 activates. Added as AC#3 on TASK-7.10.
- LOW (judge J-1-01): the update helpers share one `dist-update` folder per browser. Noted on TASK-7.10.

## How to try it
- `npx playwright test e2e/update.spec.ts --project=chromium-375x667`
- `npm test`, `npm run lint`, `npm run typecheck`
- Manual steps are in spec §10.

## Run metrics
Questions: 3 (auto-accepted) · assumptions: 6 · review rounds: 1 · judge rounds: 1 (PASS) · gate runs: 3 · escalations: 0 · changed lines: 965 against a budget of 850.

## Known limitations and follow-ups
- Behaviour during a deck (REQ-053.2) is TASK-7.10. This story never reloads without a click.
- There is no polling for updates and no dismiss control, by design (A-1, Q-3).
- Follow-ups: none new. The two items above are already on TASK-7.10.

## Lessons for the factory (proposals — not applied)
- The scope budget was exceeded (965 against 850). The e2e support code and its tests were under-estimated. Budget the e2e helpers for a two-build journey at about 350 lines.
