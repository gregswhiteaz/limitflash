# Build log — TASK-2.1

## BUILD
- `npm install --save-dev --save-exact happy-dom@21.0.4` worked with no crash (npm 10.9.3). Lock diff: root devDependency added, `optional`/`peer` flags removed from happy-dom and its deps (+2/-15).
- Wrote `src/ui/routes.ts`, `Home.tsx`, `App.tsx`, `app.css`, the `main.tsx` CSS import, unit + happy-dom acceptance tests, `e2e/support/layout.ts`, `e2e/layout-sweep.spec.ts` and the README section.
- Lint flagged `preserve-caught-error` on the sweep's axe re-throw; added `{ cause: error }`.
- First `npm run e2e`: 3 probe failures, both caused by spec fixture details, not by the checks:
  - SPEC-12 (both browsers): `page.setContent('<div style="height:900px">')` has no doctype, so the page is in quirks mode, where `documentElement.clientHeight` equals the page height (916 = 916) and the check cannot fail. Verified: with `<!doctype html>` it gives 916 > 667. Fix: the two drill-card fixtures start with `<!doctype html>` (standards mode, as the app's `index.html` is). The helper still uses `documentElement` per spec.
  - SPEC-13 (WebKit): `http://127.0.0.1:9` is on the Fetch "bad ports" list; WebKit blocks it before any `request` event, so nothing is recorded (Chromium does emit it). Verified ports 9 and 1 are not recorded in WebKit, 65535 is. Fix: the probe uses `http://127.0.0.1:65535/probe.gif` and expects `Requests to another origin on probe: http://127.0.0.1:65535`. Same behaviour as specified; only the port differs.
- Commands and results:
  - `npm test -- src/ui` → 9 passed in 3 files.
  - `npm test` → 58 passed (13 files); coverage 100% lines overall.
  - `npm run lint` → 0 problems, Prettier clean. `npm run typecheck` → clean. `npm run format` run.
  - `npx playwright test e2e/layout-sweep.spec.ts` → 14 passed, 16 skipped.
  - `npm run e2e` → 38 passed, 16 skipped.
  - README grep (SPEC-16) → OK.
