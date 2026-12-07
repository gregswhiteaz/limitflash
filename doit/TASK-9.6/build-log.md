## BUILD (TASK-9.6)
- Added `e2e/offline-journey.spec.ts` (one test, SPEC-01–SPEC-06; every answer, Continue, Next, Start practice and the Tiers toggle use `press('Enter')`) and one README sentence. No product code changes: every screen worked offline.
- `npx playwright test e2e/offline-journey.spec.ts`: 2/2 passed (Chromium 2.3 s, WebKit 1.9 s).
- Mutant (not committed): `serviceWorkers: 'block'` → 2/2 failed (timed out waiting for worker control). Restored.
- `npx playwright test e2e/offline-journey.spec.ts --repeat-each=3`: 6/6 passed (2.9–3.1 s each).
- `npm test`: 161 files, 710 tests passed; wall 18.2 s. `npm run lint`: exit 0. `npm run typecheck`: clean.
- `npm run e2e`: 442 passed; wall 69.7 s (Playwright 1.2 m).
- `npm run format`: run; no further changes. `git diff cd527df -- src tools e2e/layout-sweep.spec.ts`: empty.
- Refactor: the Basic and lesson answer steps now share one `answerShownTier` helper. Re-ran `--repeat-each=3`: 6/6 passed (2.7–2.9 s). Lint exit 0, typecheck clean, format run.
- Scope: 183 changed lines against a budget of 170 (gate warns; it fails only above 340). There are 2 files, which is within budget.
