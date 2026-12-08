# Build log — TASK-2.10

## BUILD
- Implemented `createAppUpdate` (watch / available / subscribe / reload; reload only after this tab's Reload, once), the
  worker's `SKIP_WAITING` message listener, the `onRegistered` hook, `UpdateNotice` on Home, CSS, `main.tsx` wiring.
- Re-pinned TASK-2.4's `not.toContain('skipWaiting')` to "exactly one `skipWaiting(` call" (Q-2); the three
  install/activate "not called" assertions are kept.
- e2e: `e2e/update.spec.ts` + `e2e/support/update-builds.ts`, two stock `vite preview` servers (4175/4176). No tools/ change,
  no custom server.
- Found during full e2e: Playwright's `serviceWorkers: 'block'` resolves `register()` with `undefined`, so `watch` threw
  an unhandled rejection (caught by `e2e/storage-failure.spec.ts`'s pageerror check). Fixed by `.then(onRegistered).catch()`
  so any failure in the registration chain is swallowed, as TASK-2.4 A-4 already did for rejections.
- Mutation check: with the worker matching a different message type, the journey fails at step 7 (meta n1 not found).
- Fit at 375x667 (sweep fixture, Chromium and WebKit): `.update-notice` bottom 158.9 px (y 96.9 + 62), Reload
  83.6 x 44 with bottom 149.9 px; within the 625 px local limit.

Commands and results:
- `npx playwright test e2e/update.spec.ts --project=chromium-375x667 --project=webkit-375x667 --repeat-each 6 --workers 1` — 12 passed.
- `npm test` — 184 files, 819 tests passed; coverage lines 99.58% overall.
- `npm run lint` — clean; `npm run typecheck` — clean; `npm run format` — run.
- `npm run e2e` — 556 passed, 28 skipped, 0 failed.
- SPEC-10 grep chain + `npx vitest run tests/readme.test.ts` — passed.
- SPEC-11 `git diff --exit-code 43bec9a -- <pinned files> tools` — unchanged.
- Scope: 19 files; about 960 changed lines vs budget 850 (warn range; mostly tests).
