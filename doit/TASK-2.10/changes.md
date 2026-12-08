# Changes — TASK-2.10

- `src/pwa/app-update.ts` — new: `createAppUpdate` / `sharedAppUpdate`, structural worker/registration/container types, `SKIP_WAITING` (D-1, D-3).
- `src/pwa/app-update.test.ts` — new: unit tests for SPEC-02, SPEC-03, SPEC-04, SPEC-07.
- `src/pwa/register-service-worker.ts` — `onRegistered(registration, container)` callback; container type gains `controller`/`addEventListener`; any failure in the chain (including Playwright's blocked-worker `undefined` registration) is swallowed.
- `src/pwa/register-service-worker.test.ts` — fakes return a registration-like object; new SPEC-08 test; rejection test also checks `onRegistered` is not called.
- `src/pwa/service-worker.js` — `message` listener calling `skipWaiting()` for `{ type: 'SKIP_WAITING' }` only; JSDoc types; header comment for D-1.
- `src/pwa/service-worker.test.ts` — `dispatch` passes `data`; SPEC-05 message test; `not.toContain('skipWaiting')` re-pinned to exactly one `skipWaiting(` call (Q-2).
- `src/ui/UpdateNotice.tsx` — new: `UpdateNoticeContext`, `AppUpdateProvider`, `UpdateNotice`.
- `src/ui/Home.update.acceptance.test.tsx` — new: SPEC-01, SPEC-03, SPEC-04, SPEC-07 acceptance tests plus a provider test.
- `src/ui/Home.tsx` — renders `<UpdateNotice />` right after the heading.
- `src/ui/app.css` — `.update-notice` rules (tokens only).
- `src/main.tsx` — wraps the tree in `AppUpdateProvider`; passes the registration to `sharedAppUpdate().watch`.
- `e2e/update.spec.ts` — new: SPEC-06 journey (build N → N+1, Reload, data kept and migrated).
- `e2e/support/update-builds.ts` — new: ports, dirs, `restoreBuildN`, `deployNextBuild`, `readDatabase`, `rewriteAsVersion1` (reusable by TASK-7.10).
- `e2e/layout-sweep.spec.ts` — one `SWEEP_STATES` entry, "Home, Update available" (SPEC-09).
- `playwright.config.ts` — two stock `vite preview` web servers on 4175/4176 over `dist-update/<browser>`; comment lists `e2e/update.spec.ts`.
- `.gitignore`, `.prettierignore`, `eslint.config.js` — ignore `dist-update`.
- `README.md` — Offline paragraph describes "Update available"/Reload, `e2e/update.spec.ts` and ports 4175/4176 (SPEC-10).

No new dependencies.
