## BUILD (round 1)
- Wrote `e2e/drills-without-lessons.spec.ts` (one test, SPEC-01) per spec §5; answers via `press('Enter')`.
- First run failed on my locator: `filter({ has })` used a nav-rooted locator; switched to a page-rooted one (start-here pattern). Not a product bug.
- `npx playwright test e2e/drills-without-lessons.spec.ts --project=chromium-375x667 --project=webkit-375x667`: 2 passed (2.1s); with `--repeat-each 15`: 30 passed (9.8s), so no seed dependence seen.
- `npm run format`, `npm run lint`, `npm run typecheck`: clean.
- `npm test`: 121 files, 466 tests passed.
- `npm run e2e`: 330 passed, 22 skipped (pre-existing skips), 0 failed; wall time 49 s.
- `git diff --quiet 3b79e85 -- src README.md e2e/layout-sweep.spec.ts e2e/support`: exit 0.
