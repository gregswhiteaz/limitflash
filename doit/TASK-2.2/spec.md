# Spec: TASK-2.2 — Reach the app on GitHub Pages after every green push to main

Status: READY (approved 2026-12-06 by orchestrator in autopilot; no ask items)
Task: TASK-2.2 · Parent/epic: TASK-2 (Launch and choose) · Requirements: REQ-051.1, REQ-051.2 (DoD: REQ-048.2, REQ-048.4, REQ-046.1, REQ-046.4, REQ-047.2, REQ-049.1) · Dream: limit-flash

## 1. Summary
Every push to `main` on which the existing `checks`, `unit` and `e2e` jobs all pass now builds the app and publishes it
to GitHub Pages at https://gregswhiteaz.github.io/limitflash/. Then one small Playwright spec opens the deployed URL
and checks that Home shows "LimitFlash". The production build is served under `/limitflash/` (Vite `base`). An e2e
spec proves this on the branch against a local preview of the production build, including a Home → stub Basic drill
→ Home journey on a build that registers a stub route behind a build-time flag. Pull requests, other branches and red
runs never deploy. All of this is pinned by a strengthened workflow-shape tooling test. The live deploy and the
deployed smoke can only run after the story branch merges, so the orchestrator checks them right after the merge
(SPEC-10, SPEC-11).

## 2. Scope
- In scope:
  - `.github/workflows/ci.yml`: two new jobs.
    - `deploy`: `needs: [checks, unit, e2e]`, runs only on a push to `main`. It builds, uploads `dist` with
      `actions/upload-pages-artifact` and publishes with `actions/deploy-pages`, both pinned by SHA. It has a 30-minute
      timeout and is the only job with `pages: write` / `id-token: write`.
    - `deployed-smoke`: `needs: deploy`. It uses the same Playwright container as `e2e` and runs one spec in one
      project against the deployed URL.
  - `vite.config.ts`: `base: '/limitflash/'`, plus a `define` for the build-time stub-route flag (D-2).
  - `playwright.config.ts`:
    - The production preview is checked at `/limitflash/`.
    - A second web server (port 4174) serves a production build with the stub route registered.
    - No web server starts when `DEPLOYED_URL` is set.
  - `src/ui/routes.ts`, `src/ui/e2e-stub-routes.tsx` (new), `src/ui/build-flags.d.ts` (new): the stub Basic drill
    entry. It is in `ROUTES` only when the build flag is on.
  - `e2e/pages-base-path.spec.ts` (new, AC#4) and `e2e/deployed.spec.ts` (new, AC#5).
  - `tests/tooling/workflows.test.ts` (LOCKED, owned by TASK-1.1; the orchestrator unlocks it, strengthen-only):
    the job list becomes five jobs, and a new `it` pins the deploy gating.
  - `tests/readme.test.ts` and `README.md`: the site URL, the deploy rule, and `npm run dev` now serving at
    `/limitflash/`.
  - `.gitignore`, `.prettierignore` and the `eslint.config.js` ignores: add `dist-e2e-stub`.
- Not doing:
  - Changing Pages settings. Pages is already enabled with source "GitHub Actions" and the user approved it.
  - Making a branch protection or environment rule beyond what Pages created.
  - Pushing a deliberately failing commit to `main` to show AC#2 live (A-6).
  - Offline/PWA (TASK-2.3, TASK-2.4), CSP/origin blocking (TASK-2.8), icons (TASK-2.11).
  - Registering the real Basic drill (TASK-4.1) and the deployed Home → drill path (TASK-6.1).
  - Any change to `checks`, `unit`, `e2e` or `tooling.yml`. No new npm script, no custom shell scripts, no
    `actions/configure-pages`, no new dependency, no slow test.
  - Any new production screen, so the layout sweep and `src/ui/App*.test.tsx` stay unchanged.
  - Any change to `e2e/smoke.spec.ts` or `e2e/layout-sweep.spec.ts` (both locked). They keep calling
    `page.goto('/')`, which Vite preview redirects to `/limitflash/` (A-3).
- Scope budget: files=14, lines=330   (ci.yml ~50, vite.config ~8, playwright.config ~25, routes.ts ~4, e2e-stub-routes ~15, build-flags.d.ts ~3, pages-base-path spec ~85, deployed spec ~20, workflows.test ~65, readme.test ~12, README ~25, 3 ignore files ~3)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `base: '/limitflash/'` is unconditional, so it covers dev, preview and build. `npm run dev` then serves at `http://localhost:5173/limitflash/`, and `/` redirects there | yes | One base everywhere means path bugs show up locally. Vite's base middleware redirects `/` and `/index.html` to the base with a 302 in both dev and preview (`node_modules/vite/dist/node/chunks/node.js:16882-16885`, used by preview at `:35769`) | Base from an env var (task Notes), or `command === 'build'` only |
| A-2 | The deployed smoke is its own job, `deployed-smoke`, after `deploy`. It runs in the same Playwright container as `e2e` and runs `npx playwright test e2e/deployed.spec.ts --project=chromium-375x667` with `DEPLOYED_URL` set from the deploy job's `page_url` output. It does not add a step inside `deploy` | yes | The `deploy` job stays the stock GitHub Pages shape on `ubuntu-24.04`. Browsers come only from the pinned container, since `playwright install` and `apt-get` are banned (`tests/tooling/workflows.test.ts:96-104`). The smoke is one spec in one project, so there is no new matrix | Run `deploy` itself in the container and add the smoke as a final step |
| A-3 | `use.baseURL` stays `http://localhost:4173`. The locked specs keep `page.goto('/')` and reach Home through preview's 302 to `/limitflash/`. `page.goto` resolves to the final non-redirect response, so `smoke.spec.ts:9` still sees 200. Only the web server readiness `url` changes to `http://localhost:4173/limitflash/` | yes | Leaves the locked TASK-1.1/2.1 specs untouched | Set baseURL to `…/limitflash/` and rewrite the specs' `goto` calls (locked files) |
| A-4 | The stub screen is the route entry `{ id: 'stub-basic', label: 'Basic drill', path: '/stub-basic', order: 2, Screen: () => <h1>Basic drill stub</h1> }` | yes | It does not clash with the real `basic` entry TASK-4.1 adds, so TASK-4.1 need not remove it | Reuse id/path `basic` |
| A-5 | Actions pins are `actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5.0.0` and `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1`, the latest tags on 2026-12-06 (`git ls-remote --tags`). The builder confirms that the pair is compatible, as named in the deploy-pages README. If it is not, the builder uses the newest compatible pair, still pinned by SHA | yes | User rule: stock actions pinned by SHA | Older v4/v3 pair |
| A-6 | AC#2 ("checks fail → no deploy, site unchanged") is proven by the workflow shape: `needs:` on all three check jobs, and an `if:` with no `always()`, `failure()` or `cancelled()`. GitHub skips a job whose `needs` failed. Nobody pushes a failing commit to `main` to show it live | yes | Pushing red to `main` is destructive for the published branch, and the semantics are GitHub's documented default | A live red push to `main` followed by a revert |
| A-7 | `deploy` has `environment: github-pages` (url from `steps.deployment.outputs.page_url`) and `concurrency: { group: pages, cancel-in-progress: false }`. Its job-level `permissions` are exactly `contents: read`, `pages: write` and `id-token: write`. The workflow-level `permissions: contents: read` is unchanged | yes | The stock Pages workflow shape. Job-level permissions replace the workflow ones, so `contents: read` must be repeated for checkout | Leave out concurrency |
| A-8 | The deployed spec retries load-and-check for up to 60 s (`expect(…).toPass({ timeout: 60_000 })`) to cover CDN propagation right after `deploy-pages` reports success. Without `DEPLOYED_URL` it calls `test.skip` | yes | Avoids a flaky red right after a good deploy. The skip keeps it out of normal runs without changing the project matrix | Make it a non-`.spec.ts` file selected by config |
| A-9 | The stub build is written to `dist-e2e-stub/` (ignored by git, Prettier and ESLint), not under `dist/` | yes | The two web servers may build at the same time, and `vite build` empties its own outDir | A subfolder of `node_modules/.cache` |

## 3. Current system
- Toolchain: Vite 8.3.8, React 19, Vitest 5.1, Playwright 1.65.1, ESLint 10 + Prettier 3.10, TypeScript 6
  (`package.json:9-50`). Node is pinned by `.nvmrc`.
- CI: `.github/workflows/ci.yml` runs on `push` and `pull_request` with no filters. It has three parallel jobs,
  `checks`, `unit` and `e2e`, each with `timeout-minutes: 30`. `e2e` runs in `mcr.microsoft.com/playwright:v1.65.1-noble`
  with `--user 1001`. The workflow-level `permissions` are `contents: read` (`ci.yml:1-71`). Actions are pinned by SHA:
  checkout `3d3c42e5…` v7.0.1 and setup-node `949feb24…` v7.1.0.
- Workflow-shape test (LOCKED, TASK-1.1): `tests/tooling/workflows.test.ts:63-107`.
  - Line 70 asserts the job ids equal `['checks','unit','e2e']`, and lines 71-74 assert that no job has `needs:`.
    Both fail once the deploy jobs are added, so the file must be unlocked (see §5).
  - Helpers `section`, `jobsOf`, `containerImages` and `expectUsesPinnedBySha` are at lines 29-60. Line 106 pins the
    top-level permissions to exactly `contents: read`, and the banned list is at lines 96-104.
- `tooling.yml` is path-gated on `.github/**`, `vite.config.ts`, `playwright.config.ts`, `package.json` and others
  (`tooling.yml:3-33`). This story touches those paths, so the Tooling workflow runs on push, and
  `npm run test:tooling` must pass locally before the push.
- Tooling sandbox: `tests/tooling/support/sandbox.ts:31-46` copies `vite.config.ts`, `playwright.config.ts`,
  `index.html`, `src/main.tsx`, `e2e/smoke.spec.ts` and the whole of `src/ui` and `e2e/support`. So
  `src/ui/build-flags.d.ts` and `src/ui/e2e-stub-routes.tsx` reach the sandbox, and a new file outside `src/ui`
  would not. The sandbox's `npm run e2e` probe (`tests/tooling/commands.test.ts`, "npm run e2e fails when an e2e spec
  fails") starts both web servers.
- Playwright: `playwright.config.ts:37-56`.
  - Projects are chromium/webkit at 375×667 (all specs), plus 390×844 and 1280×800 (only `smoke.spec.ts` and
    `layout-sweep.spec.ts`). A new `e2e/*.spec.ts` therefore runs in 2 projects.
  - `baseURL` is `http://localhost:4173`. The single `webServer` runs `npm run build && npm run preview -- --port 4173
    --strictPort`.
  - Playwright treats any status from 200 up to (not including) 404 as ready
    (`node_modules/playwright-core/lib/coreBundle.js:9868-9876`), and merges `webServer.env` over `process.env`
    (`node_modules/playwright/lib/runner/index.js:946`).
- Routing: `src/ui/routes.ts:14` (`ROUTES = []`). Home lists the `ROUTES` entries as `<a href="#/path">`
  (`src/ui/Home.tsx:9-18`). `App` shows a registered screen with a "Back to Home" link (`src/ui/App.tsx:20-30`).
  Hash routing means the path part of the URL never changes, so it works under any base.
- `e2e/smoke.spec.ts:39-47` asserts the default build has no controls in `#root`. This proves the stub is not
  registered in the production build.
- `index.html:10` loads `/src/main.tsx`, which Vite rewrites to `<base>assets/…` at build time.
- README "CI" section, `README.md` last lines: "runs three parallel jobs". It needs updating.
- Counts today: unit 58 tests (`npx vitest list`), tooling 26, e2e 54 listed in 2 files, of which 16 are skipped
  (layout-sweep probes outside the 375×667 projects).
- Existing code to reuse:
  - `tests/tooling/workflows.test.ts` helpers `section`/`jobsOf`/`containerImages`/`expectUsesPinnedBySha` → the new
    deploy assertions sit in the same file and use them.
  - `ci.yml` checkout, setup-node and `npm ci` steps → copied as-is into the two new jobs (same SHAs).
  - The `e2e` job's `container:` block → copied into `deployed-smoke`.
  - `e2e/support/layout.ts` `recordRequestOrigins` → not enough for AC#4 on its own, because it needs full URLs and
    statuses. The new spec records `request`/`response`/`requestfailed` inline.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The deploy is added as jobs in the existing `ci.yml`, gated by `needs: [checks, unit, e2e]` and `if: github.event_name == 'push' && github.ref == 'refs/heads/main'` | A separate `pages.yml` with `workflow_run` | Standing Lean CI rule, and the task Notes | yes | user (standing Lean CI rule; Pages enabled up front) |
| D-2 | The stub Basic drill for AC#4 sits behind the build-time constant `__LIMITFLASH_E2E_STUB_ROUTES__`, which `vite.config.ts` `define`s as `JSON.stringify(process.env.LIMITFLASH_E2E_STUB_ROUTES === '1')`. `ROUTES` spreads `E2E_STUB_ROUTES` only when it is true. The production and deploy builds never set it, so the bundler drops the branch | Inject routes at runtime from a query string (ships a test hook); build the stub into the main e2e server (breaks the locked `smoke.spec.ts:39-47` "no interactive controls"); a separate HTML entry or config | AC#4 needs a *production* build with a stub in the route table, while the default bundle must stay stub-free. A literal boolean `define` is reliably dead-code-eliminated | no | n/a |

## 5. Design

### Files to create / modify
- `.github/workflows/ci.yml` — add the `deploy` and `deployed-smoke` jobs after `e2e`
- `vite.config.ts` — `base: '/limitflash/'`; `define` of `__LIMITFLASH_E2E_STUB_ROUTES__`
- `playwright.config.ts` — two web servers at `/limitflash/`; none when `DEPLOYED_URL` is set
- `src/ui/build-flags.d.ts` — `declare const __LIMITFLASH_E2E_STUB_ROUTES__: boolean;`
- `src/ui/e2e-stub-routes.tsx` — `export const E2E_STUB_ROUTES: readonly RouteEntry[]` (A-4)
- `src/ui/routes.ts` — `ROUTES = [...(__LIMITFLASH_E2E_STUB_ROUTES__ ? E2E_STUB_ROUTES : [])]`
- `e2e/pages-base-path.spec.ts` — AC#4 acceptance spec (2 tests)
- `e2e/deployed.spec.ts` — AC#5 deployed smoke (1 test, skipped without `DEPLOYED_URL`)
- `tests/tooling/workflows.test.ts` — LOCKED (TASK-1.1). The orchestrator unlocks it with the reason "deploy jobs
  added by TASK-2.2". The change is strengthen-only: an exact five-job list, the no-`needs` rule kept for the three
  check jobs, and a new `it` (SPEC-01)
- `tests/readme.test.ts` — new `it` for the deploy section (SPEC-09)
- `README.md` — a "Deployment" section; the CI section and the `npm run dev` row updated
- `.gitignore` — `dist-e2e-stub/`
- `.prettierignore` — `dist-e2e-stub`
- `eslint.config.js` — add `'dist-e2e-stub'` to `ignores`

### Components, interfaces and data
- `ci.yml` new jobs. Exact shape; step names are free, and `<checkout>`, `<setup-node>` and `<npm ci>` are the
  existing steps copied verbatim:
  ```yaml
  deploy:
    name: Deploy to GitHub Pages
    needs: [checks, unit, e2e]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    permissions:
      contents: read
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    concurrency:
      group: pages
      cancel-in-progress: false
    outputs:
      page_url: ${{ steps.deployment.outputs.page_url }}
    steps: <checkout> <setup-node> <npm ci>
      - run: npm run build
      - uses: actions/upload-pages-artifact@<sha> # vX   with: path: dist
      - id: deployment
        uses: actions/deploy-pages@<sha> # vX
  deployed-smoke:
    name: Smoke test the deployed site
    needs: deploy
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    container: <identical to e2e: image mcr.microsoft.com/playwright:v1.65.1-noble, options --user 1001>
    steps: <checkout> <setup-node> <npm ci>
      - run: npx playwright test e2e/deployed.spec.ts --project=chromium-375x667
        env:
          DEPLOYED_URL: ${{ needs.deploy.outputs.page_url }}
  ```
  Neither job has `continue-on-error`, `always()`, `failure()` or `cancelled()`. `deployed-smoke` has no `permissions:`
  (it inherits `contents: read`) and no `if:` (it is skipped whenever `deploy` is skipped or fails).
- `playwright.config.ts` `webServer`:
  - `undefined` when `process.env.DEPLOYED_URL` is set. Otherwise it is an array of two servers:
    1. `{ command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173/limitflash/', reuseExistingServer: false, timeout: 120_000 }`
    2. `{ command: 'npm run build -- --outDir dist-e2e-stub && npm run preview -- --outDir dist-e2e-stub --port 4174 --strictPort', url: 'http://localhost:4174/limitflash/', env: { LIMITFLASH_E2E_STUB_ROUTES: '1' }, reuseExistingServer: false, timeout: 120_000 }`
  - `projects`, `testDir`, `baseURL` and the rest stay unchanged.
- `src/ui/e2e-stub-routes.tsx`: `import type { RouteEntry } from './routes'`. It exports `E2E_STUB_ROUTES`, which holds
  the single A-4 entry.

### Rules and algorithms
- The deploy runs if and only if the event is `push`, the ref is `refs/heads/main`, and `checks`, `unit` and `e2e` all
  succeeded. For example:
  - A push to `doit/TASK-2.2`: `deploy` and `deployed-smoke` are skipped.
  - A PR: both are skipped.
  - A push to `main` with a failing `unit`: `deploy` is skipped because a needed job failed, and so is
    `deployed-smoke`.
- Asset path rule (AC#4): every request the page makes, in both the production build and the stub build, has a URL
  that starts with `<origin>/limitflash/`. Every response has status < 400 and no request fails.

### Error handling and configuration
- Env vars:
  - `LIMITFLASH_E2E_STUB_ROUTES=1` is read only by `vite.config.ts` at build time.
  - `DEPLOYED_URL` is read by `playwright.config.ts` and `e2e/deployed.spec.ts`.
- `deploy` fails the run if the build, upload or deploy fails. `deployed-smoke` fails the run if Home's heading does not
  appear within 60 s.
- If either action pin is wrong, `expectUsesPinnedBySha` and the run itself fail.

## 6. Behaviour specification

### SPEC-01: The CI workflow gates the deploy on all checks and on a push to main
- Verifies: AC#1, AC#2, AC#3, DoD#2
- Behaviour: Given `.github/workflows/ci.yml`, When the tooling test reads it, Then all of the following hold:
  - The job ids are exactly `['checks','unit','e2e','deploy','deployed-smoke']`, and every job has
    `timeout-minutes: 30`. `checks`, `unit` and `e2e` have no `needs:`, `if:` or `permissions:`.
  - `deploy` contains:
    - `needs: [checks, unit, e2e]` and `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`
    - a job `permissions:` block of exactly `contents: read`, `pages: write` and `id-token: write`
    - `run: npm run build`, `uses: actions/upload-pages-artifact@<40-hex>` with `path: dist`, and `id: deployment` with
      `uses: actions/deploy-pages@<40-hex>`
    - `name: github-pages`, and `page_url: ${{ steps.deployment.outputs.page_url }}`
  - `deploy` does not contain `always()`, `failure()`, `cancelled()` or `LIMITFLASH_E2E_STUB_ROUTES`.
  - `pages: write` and `id-token: write` each occur exactly once in the file.
  - `deployed-smoke` has `needs: deploy`, no `if:` and no `permissions:`, the same container image as `e2e`, the run
    line `npx playwright test e2e/deployed.spec.ts --project=chromium-375x667`, and
    `DEPLOYED_URL: ${{ needs.deploy.outputs.page_url }}`.
  - The existing assertions still pass: the banned strings, SHA pins and top-level `contents: read`.
- Verification: acceptance `tests/tooling/workflows.test.ts::ci.yml deploys to GitHub Pages only after all checks pass on a push to main` (plus the updated `ci.yml runs lint+typecheck, unit with coverage and e2e as parallel 30-minute jobs`); run with `npm run test:tooling` → 27 passed

### SPEC-02: The production build serves Home and every asset under /limitflash/
- Verifies: AC#4, DoD#7
- Behaviour: Given the production build (`npm run build`, no stub flag) served by `vite preview` on port 4173, When the
  page opens `http://localhost:4173/limitflash/` and waits for `load`, Then:
  - the `h1` "LimitFlash" is visible
  - every request URL starts with `http://localhost:4173/limitflash/`, every response status is < 400, and no
    `requestfailed` event fires
  - at least one request matches `/limitflash/assets/…\.js` and one matches `/limitflash/assets/…\.css`
- Verification: acceptance `e2e/pages-base-path.spec.ts::production build serves Home and every asset under /limitflash/`

### SPEC-03: With a stub Basic drill registered, picking it under /limitflash/ opens the stub screen
- Verifies: AC#4, DoD#2, DoD#7
- Behaviour: Given the production-mode build with `LIMITFLASH_E2E_STUB_ROUTES=1`, served on port 4174, When the page
  opens `http://localhost:4174/limitflash/`, the learner clicks the Home link "Basic drill", and then clicks
  "Back to Home", Then:
  - after the first click, the URL is `http://localhost:4174/limitflash/#/stub-basic` and the `h1` "Basic drill stub" is
    visible
  - after "Back to Home", the `h1` "LimitFlash" is visible again
  - across the whole journey, every request URL starts with `http://localhost:4174/limitflash/`, every response is
    < 400, and no request fails
- Verification: acceptance `e2e/pages-base-path.spec.ts::with a stub Basic drill registered, picking it under /limitflash/ opens the stub screen`

### SPEC-04: The default production build has no stub entry
- Verifies: AC#4, DoD#2
- Behaviour: Given the build on port 4173 (no flag), When Home opens, Then `#root` has 0 interactive controls. The
  existing locked smoke test asserts this, and it now runs through the `/` → `/limitflash/` redirect. `npm test`
  (flag false) still sees `ROUTES.length === 0` through `src/ui/App.routing.test.tsx` "Home lists exactly the
  activities in the app route table".
- Verification: acceptance `e2e/smoke.spec.ts::app shell has no interactive controls`

### SPEC-05: The deployed smoke spec checks Home on a deployed URL and is skipped otherwise
- Verifies: AC#5
- Behaviour: Given `DEPLOYED_URL` is set, When `e2e/deployed.spec.ts` runs, Then it loads `DEPLOYED_URL` and passes once
  the `h1` "LimitFlash" is visible. It retries the load-and-check for up to 60 s and fails after that. Given
  `DEPLOYED_URL` is unset, the test is skipped with the reason `runs only against a deployed site: set DEPLOYED_URL`,
  and `npm run e2e` reports 60 tests in 4 files: 42 passed, 18 skipped, 0 failed.
- Verification: acceptance `e2e/deployed.spec.ts::deployed site shows Home with the LimitFlash heading`

### SPEC-06: Existing specs keep passing with the new base and two servers
- Verifies: DoD#2, DoD#5, DoD#6, DoD#9
- Behaviour: Given the changes, When `npm run e2e` runs, Then `e2e/smoke.spec.ts` and `e2e/layout-sweep.spec.ts` pass
  unchanged in all 6 projects, including axe with zero violations, the sweep and the 44 × 44 checks. No screen or
  control ships to production, so the sweep registry is unchanged; DoD#5/#6/#9 are N/A for new screens and hold for
  Home.
- Verification: command `npm run e2e` → exit 0, "42 passed", "18 skipped"

### SPEC-07: Lint, typecheck, format and coverage stay green
- Verifies: DoD#3, DoD#4
- Behaviour: Given the changes, When the checks run, Then:
  - `npm run lint` exits 0 with zero warnings and Prettier clean, which includes ignoring `dist-e2e-stub`
  - `npm run typecheck` exits 0, with `__LIMITFLASH_E2E_STUB_ROUTES__` declared in `src/ui/build-flags.d.ts`
  - `npm test` exits 0 with 59 tests, `src/core/**` ≥ 90% lines and overall ≥ 70%
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-08: Tooling tests pass locally before push
- Verifies: DoD#2
- Behaviour: Given tooling paths changed (`.github/**`, `vite.config.ts`, `playwright.config.ts`, `eslint.config.js`),
  When `npm run test:tooling` runs locally, Then it exits 0 with 27 tests. The count includes the sandbox `npm run e2e`
  probe, which now starts both web servers.
- Verification: command `npm run test:tooling` → exit 0, 27 passed

### SPEC-09: README states the public URL and the deploy rule
- Verifies: DoD#1, DoD#8
- Behaviour: Given `README.md`, When the README test runs, Then the README contains all of these strings:
  - `https://gregswhiteaz.github.io/limitflash/`
  - `only from a push to main whose checks pass`
  - `pull requests and other branches never deploy`
  - `http://localhost:5173/limitflash/`
  - `deployed-smoke`

  The CI section no longer says "three parallel jobs".
- Verification: acceptance `tests/readme.test.ts::README states the public site URL and when it deploys`

### SPEC-10: Branch run skips the deploy (orchestrator, pre-merge)
- Verifies: AC#3
- Behaviour: Given the story branch pushed to GitHub, When its `CI` push run completes, Then:
  - `checks`, `unit` and `e2e` are `success`
  - `deploy` and `deployed-smoke` have conclusion `skipped`
  - if a PR run exists, its `deploy` is also `skipped`

  The orchestrator records the run id in `doit/TASK-2.2/changes.md`.
- Verification: manual (orchestrator-only) `gh run view <branch run id> --json conclusion,headBranch,event,jobs` → headBranch `doit/TASK-2.2`, event `push`, deploy job conclusion `skipped` (Judge verifies)

### SPEC-11: After merge, main deploys and the deployed smoke passes (orchestrator, post-merge, Step 7)
- Verifies: AC#1, AC#5, DoD#2
- Behaviour: Given the story branch merged to `main`, When the `CI` run for the merge commit completes, Then:
  - the run conclusion is `success`, and `checks`, `unit`, `e2e`, `deploy` and `deployed-smoke` are all `success`
  - `https://gregswhiteaz.github.io/limitflash/` returns 200 with HTML that references `/limitflash/assets/`
  - running `DEPLOYED_URL=https://gregswhiteaz.github.io/limitflash/ npx playwright test e2e/deployed.spec.ts --project=chromium-375x667`
    locally gives 1 passed

  The orchestrator records the run id and the merge SHA in `doit/TASK-2.2/changes.md`. **This is the only proof of
  AC#1 and AC#5**. It runs right after the merge in Step 7. The judge cannot run it on the branch.
- Verification: manual (orchestrator-only, post-merge) `gh run list --workflow ci.yml --branch main --event push -L 1 --json databaseId,headSha,conclusion` → headSha = merge SHA, conclusion `success`; `gh run view <id> --json jobs` → `deploy` and `deployed-smoke` `success`; `curl -fsS https://gregswhiteaz.github.io/limitflash/ | grep -c '/limitflash/assets/'` ≥ 1

## 7. Edge cases
- PR from a branch, or a push to a non-main branch: `deploy` is skipped (SPEC-01 shape, SPEC-10 live).
- Any check job fails or is cancelled on `main`: `deploy` is skipped by `needs` semantics (SPEC-01, A-6), and the site
  stays as it was.
- Two pushes to `main` in quick succession: `concurrency: pages` with `cancel-in-progress: false` queues the deploys in
  order (A-7).
- CDN lag right after a deploy: the smoke retries for 60 s (A-8, SPEC-05).
- Opening `/` on the preview: a 302 to `/limitflash/` (A-3). On Pages, the user always opens `/limitflash/`.
- Deep link `…/limitflash/#/stub-basic`: hash routing means the server only ever serves `index.html` (SPEC-03).
- Browser-initiated `/favicon.ico` outside the base: if the first build shows such a request breaking SPEC-02/03, the
  fix goes in app code (e.g. `<link rel="icon" href="data:,">` in `index.html`). The locked spec is not weakened.
  N/A unless observed.
- The two web servers build at the same time: they use separate outDirs (A-9).
- Deploy job permissions: OIDC `id-token` and `pages` are only on `deploy` (SPEC-01).

## 8. Security considerations
- Least privilege:
  - Only `deploy` gets `pages: write` and `id-token: write`. The workflow default stays `contents: read`.
  - `deployed-smoke` and PR runs get no write scope.
  - PRs from forks never reach `deploy`, because of the `if:` on the event and ref.
- Supply chain: the two new actions are first-party `actions/*`, pinned by full SHA. No new npm dependency.
- Secrets: none. Pages deploy uses the OIDC token, and `DEPLOYED_URL` comes from a job output, not from user input.
- Test seam: the stub route is compiled out of production builds (D-2) and is not toggleable at runtime. SPEC-04
  proves it is absent from the default build.
- Origins (DoD#7): no new runtime request. SPEC-02/03 assert same-origin requests under `/limitflash/`.
- Randomness: N/A.

## 9. Non-functional
- All CI jobs have `timeout-minutes: 30` (SPEC-01).
- The added e2e wall time is one extra Vite build and preview (~5 s locally) and 4 short tests.
- The deployed smoke is 1 test in 1 project with a 60 s retry cap.

## 10. Test plan
- Test command: `npm test && npm run e2e && npm run test:tooling`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173` then open `http://localhost:4173/limitflash/`; live: https://gregswhiteaz.github.io/limitflash/ (after merge)
- New tests (path → SPEC ids):
  - `tests/tooling/workflows.test.ts` (new `it`, and the updated first `it`) → SPEC-01
  - `e2e/pages-base-path.spec.ts` → SPEC-02, SPEC-03
  - `e2e/deployed.spec.ts` → SPEC-05, SPEC-11
  - `tests/readme.test.ts` (new `it`) → SPEC-09
- Expected counts:
  - unit 58 → 59
  - tooling 26 → 27
  - e2e 54 → 60 listed in 4 files: 42 passed and 18 skipped (16 sweep probes outside 375×667, plus the deployed spec
    in 2 projects)
- Locked files touched: `tests/tooling/workflows.test.ts` (TASK-1.1). The orchestrator unlocks it before the build
  with the reason "TASK-2.2 adds deploy jobs to ci.yml; strengthen-only". The edits are:
  - line 70 job list → five ids
  - lines 71-74 no-`needs` loop restricted to `checks`, `unit` and `e2e`
  - a new `it` for SPEC-01

  The builder must not touch any other locked file.
- Judge end-to-end scenario on the branch:
  1. `npm run e2e`, and confirm the counts.
  2. `npm run build && npx vite preview --port 4173`, then open `http://localhost:4173/limitflash/` and confirm Home
     loads, with no 404 in DevTools Network and every asset under `/limitflash/assets/`.
  3. Run SPEC-10 `gh run view` on the branch run.

  SPEC-11 is post-merge and orchestrator-only.

## 11. Open questions
- (none)

## 12. Clarifications log
See `doit/TASK-2.2/qa.md`.
