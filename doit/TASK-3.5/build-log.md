
## BUILD (TASK-3.5)
- Implemented the derived "Start here" marker in `Home.tsx` + CSS; updated `App.test.tsx` markup; added
  `Home.start-here.test.tsx` (7 tests, real-store tests end `}, 30_000);`), `e2e/start-here.spec.ts` (answers with
  `press('Enter')`), the additive sweep entry "Home, Start here", and the README sentence.
- First e2e run: the new journey and sweep entry failed because a `filter({ has })` locator was rooted at the nav
  instead of the page; fixed to `page.getByRole('link', …)`.
- `npm run format` done; `npm run lint` pass; `npm run typecheck` pass; `npm test`: 121 files, 466 tests passed.
- `npm run e2e` (full): 328 passed, 22 skipped, 0 failed; wall time 49 s (Playwright 48.6 s).
- No locked test other than the additive sweep entry was touched; all other locked tests pass unchanged.
