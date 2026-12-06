# Spec: TASK-1.1 — Bootstrap a self-checking project with CI

Status: READY (approved 2026-12-05)
Task: TASK-1.1 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-047.1, REQ-048.1, REQ-048.2, REQ-048.4, REQ-052.1, REQ-052.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task sets up the empty repository as a strict TypeScript + Vite + React static web app. It uses the same pinned
toolchain as TLH Trainer (`limitholdem`). Each check (`npm run lint`, `npm run typecheck`, `npm test`,
`npm run e2e`) is one npm command that exits non-zero on failure. A lint rule keeps `src/core/**` (the pure modules)
free of React, DOM and storage code. Vitest enforces line coverage of 90% in `src/core/**` and 70% overall. A
minimal app shell and one smoke e2e spec (load the page, check the root is visible, run an axe scan) run in Chromium
and WebKit. A lean GitHub Actions workflow runs lint+typecheck, unit tests with coverage and e2e as three parallel
jobs on every push and pull request. Tooling tests run in a separate path-filtered workflow that also runs daily.

## 2. Scope
- In scope:
  - `package.json` with the scripts `dev`, `build`, `preview`, `lint`, `typecheck`, `format`, `test`, `test:slow`,
    `test:tooling`, `e2e`, `e2e:slow`, exact-pinned dependencies, and the committed `package-lock.json`. Add
    `.nvmrc` (`22.18.0`).
  - Strict `tsconfig.json`, the ESLint flat config (with the pure-module boundary for `src/core/**`), and the
    Prettier config and ignore file.
  - `vite.config.ts` with the React plugin and the Vitest config (test groups, v8 coverage thresholds).
  - `playwright.config.ts` with six projects (see §5), a webServer that builds and previews, and the slow-group
    switch.
  - App shell: `index.html`, `src/main.tsx` and `src/ui/App.tsx` (app root plus an `<h1>` only), with a unit test.
  - `e2e/smoke.spec.ts`, plus the shared `e2e/support/axe.ts` helper that later specs reuse.
  - Tooling tests in `tests/tooling/` that run the real npm scripts in a throw-away sandbox copy and prove each
    check fails when it should. They also check the e2e project matrix and the two workflow files.
  - `.github/workflows/ci.yml` (three parallel jobs) and `.github/workflows/tooling.yml` (path-filtered + daily).
  - `README.md` with setup, every npm command, the test groups, the pure-module rule and the coverage thresholds.
- Not doing:
  - GitHub Pages deploy job, Vite `base` path for `/limitflash/` (TASK-2.2). Home screen, styles, palette (TASK-2.1,
    TASK-2.15). PWA/service worker/manifest (TASK-2.3/2.4). CSP and the request-blocking e2e (TASK-2.8).
    LICENSE (REQ-054.1).
  - The shared layout sweep (`e2e/layout-sweep.spec.ts`), which TASK-2.1 AC#1 creates. This task only reserves its
    file name in the Playwright project matrix.
  - Any pure-module code. `src/core/` is not created (no placeholder files). Chart, tiers and the seeded random
    source come from TASK-1.2, TASK-1.3 and TASK-1.5.
  - `fast-check`, `fake-indexeddb` and `happy-dom`. Dependencies the task does not use are not added (A-3).
  - TLH's `tools/ci/*` scripts (apt archive, retry, apt-lock, tooling-changed, sweep-shards), `tools/lint/*`
    files, `sync-copies`, sharding, `concurrency:` groups, Playwright report uploads, `npm audit` steps and
    `workflow_dispatch`. None is needed by an AC (Lean CI rule).
  - Closing every route to a DOM global (`globalThis.document`, dynamic `import()`, `import.meta.glob`) in the pure
    boundary. AC#6 names imports and the globals `document`, `window` and `navigator`. Harder escapes can be added
    when a pure module exists.
  - Committing Playwright browsers. Locally they come from `npx playwright install chromium webkit`. In CI they come
    from the container image.
- Scope budget: files=25, lines=4300   (about 3,300 of these lines are the generated `package-lock.json`. TLH's lock with 4 more dev deps is 3,479 lines)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Dependency versions are TLH's exactly, pinned without `^`: react/react-dom 19.3.1, vite 8.3.8, @vitejs/plugin-react 6.3.0, vitest + @vitest/coverage-v8 5.1.0, @playwright/test 1.65.1, @axe-core/playwright 4.14.0, typescript 6.0.3, typescript-eslint 8.73.0, eslint 10.15.0, @eslint/js 10.0.1, eslint-config-prettier 10.1.8, eslint-plugin-react-hooks 7.1.1, globals 17.14.0, prettier 3.10.1, @types/react 19.3.0, @types/react-dom 19.3.0, @types/node 22.20.5 | yes | Task Notes say to mirror TLH. That set is proven to work together (TS 6.0.3 because typescript-eslint 8.73 peers `<6.1.0`, per TLH TASK-1.1 A-1) | latest versions |
| A-2 | `.nvmrc` = `22.18.0` and `engines.node` = `>=22.18.0` | yes | Same as TLH (`limitholdem/.nvmrc`, `package.json` engines). Local Node is v22.18.0 | Node 24 |
| A-3 | `fast-check` and `fake-indexeddb` (named in the Notes) are **not** installed now. The first task that uses them adds them (TASK-1.3+/TASK-2.5) | yes | Unused dev deps add lock churn and audit noise. The Lean CI rule says no tooling the ACs don't need | install them now, as the Notes list |
| A-4 | Pure-module folder = `src/core/**`. Storage code lives in `src/storage/**` (future). The boundary forbids `react`, `react/*`, `react-dom`, `react-dom/*`, any import path matching `**/storage` or `**/storage/**`, IndexedDB libraries (`idb`, `idb-keyval`, `dexie`, `fake-indexeddb`), `**/ui` and `**/ui/**`, and every browser-only global (A-5) | yes | Task Notes suggest `src/core/**`. Mirrors TLH `tools/lint/headless-boundary.js:29-42` | separate folders per concern (`src/chart`, `src/grading`, …) |
| A-5 | "DOM API" = every name in `globals.browser` that is in neither `globals.node` nor `globals.builtin`, plus `localStorage`, `sessionStorage` and `navigator` | yes | Same definition as TLH `tools/lint/headless-boundary.js:18-27`. Keeps Node-safe APIs (`console`, `setTimeout`, `URL`, `crypto`) usable | a short hand-written list |
| A-6 | App shell content: `<title>LimitFlash</title>`, `<html lang="en">`, and `App` renders `<main id="app-root"><h1>LimitFlash</h1></main>` into `#root` with no other text and no controls | yes | axe's default rules flag a page with no `<h1>` (`page-has-heading-one`) and no landmark, and REQ-046.1 allows zero violations. Home replaces the shell in TASK-2.1, before any deploy (TASK-2.2 depends on TASK-2.1), so no learner sees it | empty `#root` and an axe run with a reduced rule set |
| A-7 | Playwright projects use `devices['Desktop Chrome']` / `devices['Desktop Safari']` with the viewport overridden. They do not use iPhone device descriptors (`isMobile`, `hasTouch`) | yes | Same as TLH `playwright.config.ts:17-18`. REQ-047.1 specifies viewports, not device emulation | `devices['iPhone SE']` for WebKit 375×667 |
| A-8 | The axe helper fails on **any** violation, whatever its impact, using axe's default rule set | yes | REQ-046.1 / DoD#5 say "zero violations". TLH only blocks serious/critical (`limitholdem/e2e/support/axe.ts:4`), which is weaker than this requirement | serious/critical only, like TLH |
| A-9 | Test groups are switched by env vars set in the npm scripts. `SLOW_TESTS=1` runs only `**/*.slow.test.{ts,tsx}` (Vitest) or `e2e/**/*.slow.spec.ts` (Playwright). `TOOLING_TESTS=1` runs only `tests/tooling/**/*.test.ts`. Without them, slow and tooling files are excluded | yes | One config file per tool and no runner flags to remember. `--passWithNoTests` / `--pass-with-no-tests` keep the slow scripts green while the groups are empty | separate Vitest projects; file-path CLI filters as in TLH |
| A-10 | The e2e job runs in `mcr.microsoft.com/playwright:v1.65.1-noble` with `options: --user 1001`, per Playwright's CI docs. `actions/setup-node` still installs Node from `.nvmrc` inside the container | yes | User Lean CI rule. The image tag must match `@playwright/test`. setup-node keeps the Node version the same as local | the image's bundled Node |
| A-11 | Tooling tests run with `fileParallelism: false`, and each sandbox run is limited to 120 s | yes | Each test spawns `npm`/`vite`/`playwright`, and running them serially avoids CPU contention and port clashes on 4173. TLH's per-test limit is 120 s (`limitholdem/tests/support/sandbox.ts:37`) | parallel files |
| A-12 | Prettier: `singleQuote: true`, `printWidth: 100` | yes | Same as TLH `.prettierrc.json` | defaults |
| A-13 | `package.json` `name` = `limitflash`, `version` = `0.1.0`, `private: true`, `type: module`. There is no `license` field (LICENSE is REQ-054.1, another task) | yes | Needed for npm. Low impact | `1.0.0` |
| A-14 | AC#3's live proof (SPEC-18) runs on the story branch `doit/TASK-1.1` itself: the orchestrator pushes a commit that adds a failing unit test, then pushes a `git revert` of it. There is no throwaway branch, force-push, history rewrite or branch deletion. The Judge checks both run IDs with `gh run view` | yes | Autopilot may not delete branches (qa.md D-1) | throwaway branch, deleted afterwards |

## 3. Current system
- Greenfield. The working tree has only `CLAUDE.md`, `.gitignore`, `backlog/`, `dreams/limit-flash/` and `doit/`
  (one commit, `18e13f5`). There is no source, `package.json` or prior spec in `doit/*/spec.md`.
- `.gitignore:1-9` already ignores `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/`,
  `.env*` and `*.log`. No change needed.
- Local toolchain: Node v22.18.0, npm 10.9.3. The Playwright cache already has `chromium-1255` and `webkit-2388`,
  the builds that Playwright 1.65.1 uses (TLH TASK-1.1 §3).
- Sibling project to mirror (read-only, `/Users/gregwhite/Documents/claudeworkspaces/limitholdem`):
  - `package.json:10-28` script shapes (`lint` = `eslint . --max-warnings 0 && prettier --check .`,
    `typecheck` = `tsc -p tsconfig.json`, `test` = `vitest run --coverage`, `e2e` = `playwright test`).
    `package.json:33-56` holds the pinned versions (A-1).
  - `tsconfig.json` compiler options: copy them except `include`. Keep `strict`, `noUncheckedIndexedAccess`,
    `noUnusedLocals/Parameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `allowJs`+`checkJs`, `noEmit`.
  - `eslint.config.js:15-44` layering: ignores, `js.configs.recommended`, `tseslint.configs.strict` +
    `stylistic`, react-hooks on `src/ui/**`, the boundary block, then `eslint-config-prettier` last.
  - `tools/lint/headless-boundary.js:18-42,65-77` is the boundary rule shape. Inline the relevant part in
    `eslint.config.js` (no `tools/lint` file).
  - `vite.config.ts:24-38` Vitest coverage block (`provider: 'v8'`, `thresholds: { lines: 70, '<glob>': { lines: 90 } }`).
  - `playwright.config.ts:5-19,26-34` (forbidOnly in CI, retries 0, list+html reporter, webServer
    build + `vite preview --port 4173 --strictPort`).
  - `e2e/support/axe.ts` AxeBuilder helper (changed per A-8).
  - `tests/support/sandbox.ts:46-106` sandbox pattern (temp dir, copy config, symlink `node_modules`, spawn npm,
    scrub `VITEST*`/`NODE_V8_COVERAGE`/`TEST*` env, clean up in `finally`). Use a simpler version: plain
    `spawnSync` with `timeout`, no process-group CLI.
  - `tests/toolchain/lint.test.ts`, `coverage.test.ts` and `test-command.test.ts` show the probe style.
  - `.github/workflows/ci.yml:28-34,95-103` show the job/step shape and SHA pins:
    `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`,
    `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0`. Do **not** copy lines 35-77 (apt/retry
    scripts) or the `changes` job's `tools/ci/tooling-changed.js` (lines 157-180).
  - `tests/ci/ci-jobs.acceptance.test.ts:6-38` checks the YAML as text, with no YAML parser dependency.
- Existing code to reuse (copy-adapt from the sibling, nothing importable):
  - `limitholdem/e2e/support/axe.ts` → `e2e/support/axe.ts` (all impacts block)
  - `limitholdem/tests/support/sandbox.ts` → `tests/tooling/support/sandbox.ts` (simplified)
  - `limitholdem/tools/lint/headless-boundary.js` → boundary block inside `eslint.config.js`
- Greenfield toolchain (matches the task Notes): Prettier (formatter), ESLint + typescript-eslint (linter), `tsc`
  strict (typechecker), Vitest + v8 coverage (unit runner), Playwright + @axe-core/playwright (e2e).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Toolchain and dependency set as in A-1 (TLH's pinned versions, minus unused deps) | latest versions; other runners | The task Notes and the description name this toolchain (task.md:374,384) | yes | user (task Notes, task.md:384) |
| D-2 | Tooling tests run from a **separate workflow** `.github/workflows/tooling.yml` with `on.push.paths`, `on.pull_request.paths` and `schedule: cron '0 6 * * *'`. `ci.yml` never runs them, because `npm test` excludes `tests/tooling/**` | a `changes` job with a script (TLH); `dorny/paths-filter` third-party action | GitHub's own path filter does the job with no script and no extra action (Lean CI rule: "prefer stock actions/settings over scripts") | no | n/a (user Lean CI rule) |
| D-3 | `ci.yml` has exactly three jobs, `checks` (lint + typecheck), `unit` (`npm test`, the only job that measures coverage) and `e2e` (Playwright container), with no `needs:`, each with `timeout-minutes: 30`, on `push` and `pull_request` with no path filter | splitting lint and typecheck; build job | AC#3 and the user Lean CI rule. No sharding while the suite is tiny | no | n/a (AC#3) |
| D-4 | One e2e job runs both browsers (`npm run e2e`, all six projects). There is no browser matrix | a matrix per browser | One smoke spec takes well under 5 min. Shard or split only past ~5 min (Lean CI rule) | no | n/a |
| D-5 | Tooling paths: `.github/**`, `tools/**`, `tests/tooling/**`, `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`, `eslint.config.js`, `vite.config.ts`, `playwright.config.ts`, `.prettierrc.json`, `.prettierignore`, `index.html` | TLH's list (`tools/ci/tooling-changed.js:15-37`), which has more | These are the files the tooling tests copy into the sandbox or read. `tools/` does not exist yet but is listed because AC#8 names it | no | n/a |
| D-6 | The app shell is exempt from DoD#6/#9. It has no controls (SPEC-23), so the 44 px check has nothing to measure, and it is not a product screen. TASK-2.1 creates the shared layout sweep and registers Home, which replaces the shell | (b) minimal layout sweep here; (c) scroll checks in the smoke spec | Avoids pulling TASK-2.1 AC#1 into this task and respects "no story adds its own e2e for these checks" | yes | user (Q-1) |

## 5. Design

### Files to create / modify
- `package.json` — scripts, engines, exact-pinned deps (A-1, A-13)
- `package-lock.json` — generated by `npm install --save-exact`; committed
- `.nvmrc` — `22.18.0`
- `tsconfig.json` — strict TS (TLH options), `include: ["src", "tests", "e2e", "*.config.ts", "*.config.js"]`
- `eslint.config.js` — flat config with the pure-module boundary for `src/core/**`
- `.prettierrc.json` — `{ "singleQuote": true, "printWidth": 100 }`
- `.prettierignore` — `dist`, `coverage`, `playwright-report`, `test-results`, `package-lock.json`, `backlog`, `dreams`, `doit`, `.claude`, `CLAUDE.md`
- `vite.config.ts` — React plugin, Vitest groups and coverage thresholds
- `playwright.config.ts` — six projects, webServer, slow switch
- `index.html` — app shell document
- `src/main.tsx` — mounts `<App />` into `#root` under `StrictMode`
- `src/ui/App.tsx` — app root component
- `src/ui/App.test.tsx` — unit test for `App`
- `e2e/support/axe.ts` — `expectNoAxeViolations(page)`
- `e2e/smoke.spec.ts` — smoke spec
- `tests/readme.test.ts` — README lists the commands
- `tests/tooling/support/sandbox.ts` — `runInSandbox`
- `tests/tooling/commands.test.ts` — each command fails on its own kind of error, passes when clean, and runs its check alone; test groups
- `tests/tooling/pure-boundary.test.ts` — boundary rule
- `tests/tooling/coverage.test.ts` — coverage thresholds
- `tests/tooling/e2e-projects.test.ts` — Playwright project matrix and the slow e2e group
- `tests/tooling/workflows.test.ts` — the shape of `ci.yml` and `tooling.yml`
- `.github/workflows/ci.yml` — lint+typecheck, unit+coverage, e2e
- `.github/workflows/tooling.yml` — tooling tests on path changes and daily
- `README.md` — setup and commands

### Components, interfaces and data
- **npm scripts** (`package.json`):
  - `dev`: `vite` · `build`: `vite build` · `preview`: `vite preview`
  - `lint`: `eslint . --max-warnings 0 && prettier --check .`
  - `typecheck`: `tsc -p tsconfig.json`
  - `format`: `prettier --write .`
  - `test`: `vitest run --coverage`
  - `test:slow`: `SLOW_TESTS=1 vitest run --passWithNoTests`
  - `test:tooling`: `TOOLING_TESTS=1 vitest run`
  - `e2e`: `playwright test`
  - `e2e:slow`: `SLOW_TESTS=1 playwright test --pass-with-no-tests`
- **`eslint.config.js`** (via `defineConfig` from `eslint/config`):
  - `ignores`: `dist`, `coverage`, `playwright-report`, `test-results`, `backlog`, `dreams`, `doit`, `.claude`.
  - Then `js.configs.recommended`, `tseslint.configs.strict`, `tseslint.configs.stylistic`, and
    `reactHooks.configs.flat.recommended` for `src/ui/**/*.{ts,tsx}`.
  - Then a block named `pure-modules` with `files: ['src/core/**']`:
    - `no-restricted-imports: ['error', { patterns: [...] }]` with the groups of A-4. Each group has a message
      ending `(REQ-048.1)`, e.g. `Pure modules must not import React (REQ-048.1).`
    - `no-restricted-globals: ['error', ...BROWSER_ONLY_GLOBALS.map(name => ({ name, message: 'DOM API in a pure module (REQ-048.1).' }))]`,
      using the A-5 list computed with the `globals` package.
  - Then `eslint-config-prettier` last.
  - Export the constants `PURE_MODULE_FILES = ['src/core/**']` and `BROWSER_ONLY_GLOBALS` as named exports, so tests
    can import them.
- **`vite.config.ts`** (`defineConfig` from `vitest/config`):
  - `plugins: [react()]`
  - `test.environment: 'node'`, `reporters: ['verbose']`
  - `include` per group (A-9):
    - normal: `['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}']`, with `exclude` adding
      `tests/tooling/**` and `**/*.slow.test.{ts,tsx}`
    - `SLOW_TESTS=1`: `['src/**/*.slow.test.{ts,tsx}', 'tests/**/*.slow.test.{ts,tsx}']`
    - `TOOLING_TESTS=1`: `['tests/tooling/**/*.test.ts']`, plus `fileParallelism: false` and `testTimeout: 180_000`
  - `coverage`: `provider: 'v8'`, `include: ['src/**/*.{ts,tsx}']`,
    `exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx']`, `reporter: ['text']`,
    `thresholds: { lines: 70, 'src/core/**': { lines: 90 } }`
- **`playwright.config.ts`**:
  - `testDir: './e2e'`, `fullyParallel: true`, `forbidOnly: !!process.env.CI`, `retries: 0`,
    `reporter: [['list'], ['html', { open: 'never' }]]`, `use: { baseURL: 'http://localhost:4173' }`
  - `webServer`: `{ command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: false, timeout: 120_000 }`
  - `const FULL_MATRIX_SPECS = ['**/smoke.spec.ts', '**/layout-sweep.spec.ts']`
  - Slow switch:
    - `SLOW_TESTS=1`: every project's `testMatch` is `'**/*.slow.spec.ts'`, so slow specs run only in the 375×667
      projects (the full-matrix projects never match them)
    - otherwise: `testMatch: '**/*.spec.ts'` and `testIgnore: '**/*.slow.spec.ts'`
  - Projects (names exact):
    - `chromium-375x667` and `webkit-375x667`: all specs
    - `chromium-390x844`, `webkit-390x844`, `chromium-1280x800` and `webkit-1280x800`: `testMatch: FULL_MATRIX_SPECS` only
    - Chromium projects use `devices['Desktop Chrome']`, WebKit projects use `devices['Desktop Safari']`, each
      with `viewport` overridden (A-7)
- **App shell**: `index.html` (`<html lang="en">`, `<meta charset>`, viewport meta, `<title>LimitFlash</title>`,
  `<div id="root"></div>`, `<script type="module" src="/src/main.tsx">`). `src/main.tsx` throws
  `Error('Missing #root element')` if `#root` is absent, then calls `createRoot(root).render(<StrictMode><App /></StrictMode>)`.
  `App(): JSX.Element` returns `<main id="app-root"><h1>LimitFlash</h1></main>`.
- **`e2e/support/axe.ts`**: `export async function expectNoAxeViolations(page: Page): Promise<void>` runs
  `new AxeBuilder({ page }).analyze()`. With zero violations it resolves. Otherwise it throws an `Error` whose message
  is `axe: <n> violation(s)` followed by one line per violation: `- <id> (<impact>): <help> — <first target>`.
- **`tests/tooling/support/sandbox.ts`**:
  - Signature: `runInSandbox(files: Record<string,string>, script: 'lint'|'typecheck'|'test'|'test:slow'|'e2e'|'e2e:slow', args?: string[], env?: Record<string,string>): { exitCode: number; output: string; timedOut: boolean }`
  - It makes a `mkdtemp` dir (`limitflash-sandbox-*`) under `os.tmpdir()` and copies `SANDBOX_FILES` into it:
    `package.json`, `tsconfig.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`,
    `vite.config.ts`, `playwright.config.ts`, `index.html`, `src/main.tsx`, `src/ui/App.tsx`,
    `src/ui/App.test.tsx`, `e2e/smoke.spec.ts`, `e2e/support/axe.ts`.
  - It symlinks `node_modules`, writes the probe `files`, and runs `npm run <script> [-- ...args]` with
    `spawnSync`, `timeout: 120_000`, `encoding: 'utf8'` and `maxBuffer: 64 MiB`.
  - The env is the parent env minus every key starting with `VITEST`, `NODE_V8_COVERAGE`, `TEST`, `TOOLING_TESTS`
    or `SLOW_TESTS`, minus `CI`, merged with `env`.
  - `output` is stdout + stderr. The dir is removed in `finally`. `REPO_ROOT` is exported.
  - Exports `TOOLING_TIMEOUT_MS = 180_000` for test timeouts.
- **`.github/workflows/ci.yml`**:
  - `name: CI`, `on: { push: , pull_request: }`, `permissions: { contents: read }`.
  - Jobs, all `runs-on: ubuntu-24.04` and `timeout-minutes: 30`, with no `needs:`:
    - `checks` (`Lint and typecheck`): checkout, setup-node (`node-version-file: .nvmrc`, `cache: npm`),
      `npm ci`, `npm run lint`, `npm run typecheck`
    - `unit` (`Unit tests with coverage`): checkout, setup-node, `npm ci`, `npm test`
    - `e2e` (`E2E in Chromium and WebKit with axe`): `container: { image: mcr.microsoft.com/playwright:v1.65.1-noble, options: --user 1001 }`,
      then checkout, setup-node, `npm ci`, `npm run e2e`
  - Actions are pinned by SHA (see §3).
- **`.github/workflows/tooling.yml`**:
  - `name: Tooling`, `on: push.paths` and `pull_request.paths` = the D-5 list, `schedule: - cron: '0 6 * * *'`,
    `permissions: contents: read`.
  - One job, `tooling` (`Tooling tests`): `runs-on: ubuntu-24.04`, `timeout-minutes: 30`, the same Playwright
    container as e2e, then checkout, setup-node, `npm ci`, `npm run test:tooling`.

### Rules and algorithms
- Which spec runs where (AC#4). Example: `e2e/smoke.spec.ts` → 6 projects. A future
  `e2e/basic-drill.spec.ts` → `chromium-375x667` and `webkit-375x667` only. A future `e2e/layout-sweep.spec.ts` → 6
  projects. `e2e/x.slow.spec.ts` → none under `npm run e2e`, and the two 375×667 projects under `npm run e2e:slow`.
- Coverage worked example (AC#7):
  - Sandbox probe `src/core/probe.ts` with 10 lines, 5 covered (50% < 90%) → `npm test` exits non-zero, and the
    output names `src/core/**`.
  - Probe `src/ui/filler.ts` with 40 covered lines and `src/ui/gap.ts` with 40 uncovered lines (with the App lines,
    overall < 70%) → non-zero, and the output names the 70% global threshold.
  - Both above the thresholds → exit 0.
  - The test builds the probes so the margins are at least 10 percentage points, whatever small app files exist.
- Lint "zero warnings" (AC#5): a probe with `/* eslint no-console: "warn" */` and `console.log('x');` causes exactly
  one warning. `--max-warnings 0` turns that into a non-zero exit, and the output contains `no-console` and
  `ESLint found too many warnings`.

### Error handling and configuration
- Each npm script's exit code comes straight from its tool. Scripts use `&&`, so the first failure stops the chain.
  No script uses `|| true`, and no CI step uses `continue-on-error`.
- `src/main.tsx` throws `Error('Missing #root element')` if `#root` is absent.
- Env switches: `SLOW_TESTS=1` and `TOOLING_TESTS=1` (only the npm scripts set them), and `CI` (set by Actions,
  which turns on `forbidOnly`).
- Ports: e2e preview server 4173 (`--strictPort`), so a busy port fails loudly.

## 6. Behaviour specification

### SPEC-01: All four checks pass on a clean tree
- Verifies: AC#1, DoD#3, DoD#4
- Behaviour: Given a fresh clone after `npm ci` (and `npx playwright install chromium webkit` locally), When `npm run lint`, `npm run typecheck`, `npm test` and `npm run e2e` run one after another on the clean tree, Then each exits 0, and:
  - lint reports no ESLint warnings and Prettier prints `All matched files use Prettier code style!`
  - `npm test` prints the v8 coverage table and no `ERROR: Coverage` line
  - `npm run e2e` reports 6 passed (the smoke spec × 6 projects)
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e` → exit 0; e2e output contains `6 passed`

### SPEC-02: Each command runs only its own check
- Verifies: AC#1
- Behaviour: Given a sandbox with only a type error probe `src/ui/probe.ts` = `export const n: number = 'x';\n`, When `npm run lint` runs, Then it exits 0. Given a sandbox with only an unformatted probe `src/ui/probe.ts` = `export const x = {a:1}\n`, When `npm run typecheck` runs, Then it exits 0. Given a sandbox with only a failing unit test `tests/probe.test.ts`, When `npm run typecheck` runs, Then it exits 0.
- Verification: acceptance `tests/tooling/commands.test.ts::each command runs only its own check`

### SPEC-03: Lint fails on an ESLint error
- Verifies: AC#2
- Behaviour: Given a sandbox probe `src/ui/probe.ts` = `export const x: any = 1;\n`, When `npm run lint` runs, Then the exit code is non-zero and the output contains `@typescript-eslint/no-explicit-any`. Given the probe `export const x = 1;\n`, Then lint exits 0.
- Verification: acceptance `tests/tooling/commands.test.ts::lint fails on an ESLint error and passes when it is fixed`

### SPEC-04: Typecheck fails on a type error and on an implicit any
- Verifies: AC#2, AC#5
- Behaviour: Given a sandbox probe `src/ui/probe.ts` = `export const n: number = 'x';\n`, When `npm run typecheck` runs, Then it exits non-zero and the output contains `TS2322` and `src/ui/probe.ts`. Given the probe `export function f(a) { return a; }\n`, Then it exits non-zero and the output contains `TS7006`.
- Verification: acceptance `tests/tooling/commands.test.ts::typecheck fails on a type error and on an implicit any`

### SPEC-05: A failing unit test fails `npm test`
- Verifies: AC#2
- Behaviour: Given a sandbox with `tests/probe.test.ts` = `it('probe fails', () => expect(1).toBe(2))` (imports from `vitest`), When `npm test` runs, Then the output contains `probe fails` and the exit code is non-zero. With `toBe(1)`, Then it exits 0.
- Verification: acceptance `tests/tooling/commands.test.ts::npm test fails when a unit test fails`

### SPEC-06: A failing e2e spec fails `npm run e2e`
- Verifies: AC#2
- Behaviour: Given a sandbox with `e2e/probe.spec.ts` whose only test, `probe fails`, opens `/` and expects `#app-root` to have the text `not the app`, When `npm run e2e -- --project=chromium-375x667 e2e/probe.spec.ts` runs, Then the output contains `probe fails` and `1 failed`, and the exit code is non-zero.
- Verification: acceptance `tests/tooling/commands.test.ts::npm run e2e fails when an e2e spec fails`

### SPEC-07: Lint fails on one ESLint warning and on one unformatted line
- Verifies: AC#5, DoD#3
- Behaviour: Two probes, each must fail lint.
  - Given a sandbox probe `src/ui/probe.ts` = `/* eslint no-console: "warn" */\nconsole.log('x');\n`, When `npm run lint` runs, Then it exits non-zero and the output contains `no-console` and `too many warnings`.
  - Given the probe `export const x = {a:1}\n`, which passes ESLint but is not Prettier-formatted, Then lint exits non-zero, and the output contains `src/ui/probe.ts` and `Code style issues found`.
- Verification: acceptance `tests/tooling/commands.test.ts::lint fails on one warning and on one unformatted line`

### SPEC-08: Strict mode is on
- Verifies: AC#5
- Behaviour: Given `tsconfig.json`, When it is read, Then `compilerOptions.strict` is `true` and `noUncheckedIndexedAccess` is `true`. SPEC-04 shows the effect.
- Verification: unit `tests/tooling/commands.test.ts::tsconfig turns on strict mode`

### SPEC-09: Pure modules may not import React, DOM APIs or storage code
- Verifies: AC#6
- Behaviour: Given a sandbox probe under `src/core/`, When `npm run lint` runs, Then it exits non-zero and the output names the forbidden item. Each case below is a separate probe:
  - (a) `src/core/probe.ts` importing `useState` from `react` → output contains `no-restricted-imports` and `'react'`
  - (b) importing `createRoot` from `react-dom/client` → contains `'react-dom/client'`
  - (c) `export const t = () => document.title;` → contains `no-restricted-globals` and `'document'`
  - (d) `window.innerWidth` → contains `'window'`
  - (e) `navigator.onLine` → contains `'navigator'`
  - (f) `localStorage.getItem('k')` → contains `'localStorage'`
  - (g) `import { load } from '../storage/store';` → contains `'../storage/store'`
  - (h) importing from `idb-keyval` → contains `'idb-keyval'`
- Verification: acceptance `tests/tooling/pure-boundary.test.ts::lint names each forbidden import or DOM global in src/core`

### SPEC-10: The boundary covers only pure modules and allows Node-safe globals
- Verifies: AC#6
- Behaviour: Given the probe from SPEC-09 (a) placed at `src/ui/probe.tsx` (a component using `useState`), When lint runs, Then it exits 0. Given `src/core/probe.ts` using `Math.max`, `new URL('https://x.test/')`, `setTimeout` and `structuredClone`, When lint runs, Then it exits 0.
- Verification: acceptance `tests/tooling/pure-boundary.test.ts::the boundary applies only to src/core and allows Node-safe globals`

### SPEC-11: Coverage below the thresholds fails `npm test`
- Verifies: AC#7, DoD#4
- Behaviour: Three sandboxes, run with `npm test`.
  - Given a sandbox where `src/core/probe.ts` is about 50% line-covered by its test and overall coverage is above 70%, When `npm test` runs, Then it exits non-zero and the output contains `src/core/**`.
  - Given a sandbox where `src/core/` is 100% covered but overall line coverage is below 70% (an uncovered `src/ui/gap.ts`), Then it exits non-zero and the output contains `70%`.
  - Given both thresholds met, Then it exits 0.
- Verification: acceptance `tests/tooling/coverage.test.ts::npm test enforces 90% lines in src/core and 70% overall`

### SPEC-12: Tooling and slow tests are kept out of `npm test`
- Verifies: AC#8, AC#1
- Behaviour: Tooling tests run only under `npm run test:tooling`, and slow tests only under `npm run test:slow`.
  - Given a sandbox with a failing `tests/tooling/probe.test.ts` (title `tooling probe`) and a failing `tests/probe.slow.test.ts` (title `slow probe`), When `npm test` runs, Then it exits 0 and the output contains neither title.
  - When `npm run test:slow` runs, Then it exits non-zero and the output contains `slow probe` but not `tooling probe`.
  - With no slow test file, `npm run test:slow` exits 0.
- Verification: acceptance `tests/tooling/commands.test.ts::npm test excludes tooling and slow tests and test:slow runs only slow tests`

### SPEC-13: The smoke spec loads the shell, sees the root and passes axe
- Verifies: AC#4, DoD#5, DoD#2
- Behaviour: Given the built app served by `vite preview`, When `e2e/smoke.spec.ts` test `app shell loads with a visible root and no axe violations` opens `/`, Then:
  - the response status is 200 and the page title is `LimitFlash`
  - `#app-root` is visible and contains the heading `LimitFlash` (`getByRole('heading', { level: 1, name: 'LimitFlash' })`)
  - `expectNoAxeViolations(page)` resolves
- Verification: acceptance `e2e/smoke.spec.ts::app shell loads with a visible root and no axe violations`

### SPEC-14: The axe helper fails on a violation
- Verifies: DoD#5
- Behaviour: Given a page set with `page.setContent` to `<html lang="en"><head><title>Probe</title></head><body><main><h1>Probe</h1><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></main></body></html>`, When `expectNoAxeViolations(page)` runs, Then it rejects with a message matching `/image-alt/`. Given the same content with `alt=""`, Then it resolves. This lives in the smoke spec, so it runs in all six projects.
- Verification: acceptance `e2e/smoke.spec.ts::axe helper fails on a violation and passes when it is fixed`

### SPEC-15: The smoke spec runs in all six projects and other specs only at 375×667
- Verifies: AC#4
- Behaviour: The project matrix follows REQ-047.1.
  - Given a sandbox with the real `e2e/smoke.spec.ts`, an extra `e2e/other.spec.ts` and `e2e/layout-sweep.spec.ts` (each with one trivial test), When `npx playwright test --list` runs, Then the listing shows:
    - `smoke.spec.ts` under exactly the projects `chromium-375x667`, `webkit-375x667`, `chromium-390x844`, `webkit-390x844`, `chromium-1280x800`, `webkit-1280x800`
    - `layout-sweep.spec.ts` under the same six
    - `other.spec.ts` under exactly `chromium-375x667` and `webkit-375x667`
  - The test also imports `playwright.config.ts` and checks that each project's `use.viewport` matches its name and that `browserName` is `chromium` or `webkit` as named.
- Verification: acceptance `tests/tooling/e2e-projects.test.ts::smoke and layout sweep run in six projects, other specs in two`

### SPEC-16: Slow e2e specs run only in the slow group
- Verifies: AC#4
- Behaviour: Given a sandbox with `e2e/probe.slow.spec.ts`, When `npx playwright test --list` runs, Then that file is not listed. When it runs with env `SLOW_TESTS=1`, Then it is listed under `chromium-375x667` and `webkit-375x667` only, and `smoke.spec.ts` is not listed.
- Verification: acceptance `tests/tooling/e2e-projects.test.ts::slow e2e specs run only under SLOW_TESTS=1`

### SPEC-17: CI runs three parallel 30-minute jobs, coverage once, any failure fails the run
- Verifies: AC#3, DoD#2
- Behaviour: Given `.github/workflows/ci.yml` read as text, Then:
  - (a) `on:` has `push:` and `pull_request:` and no `paths:`/`paths-ignore:`/`branches:` filter
  - (b) the jobs are exactly `checks`, `unit` and `e2e`, none has `needs:`, and each has `timeout-minutes: 30`
  - (c) `checks` runs `npm run lint` and `npm run typecheck`, `unit` runs `npm test`, and `e2e` runs `npm run e2e`
  - (d) `npm test` and `--coverage` appear only in `unit`
  - (e) `e2e` has `container:` with image `mcr.microsoft.com/playwright:v<V>-noble`, where `<V>` equals the exact `@playwright/test` version in `package.json` `devDependencies`
  - (f) the file contains no `continue-on-error`, `|| true`, `playwright install`, `apt-get` or `tools/ci`
  - (g) every `uses:` value is `<owner>/<repo>@<40 hex chars>`
  - (h) `permissions:` is `contents: read`
- Verification: acceptance `tests/tooling/workflows.test.ts::ci.yml runs lint+typecheck, unit with coverage and e2e as parallel 30-minute jobs`

### SPEC-18: A deliberately failing test fails the real CI run
- Verifies: AC#3, DoD#2
- Behaviour: Given the finished workflow pushed to `doit/TASK-1.1` on GitHub (`gregswhiteaz/limitflash`), When the orchestrator pushes commit R1 to `doit/TASK-1.1`, which only adds `tests/red-probe.test.ts` (`it('red probe fails', () => expect(1).toBe(2))`), Then the `CI` run for R1 ends with conclusion `failure`, its `unit` job is `failure`, and `checks` and `e2e` still ran to completion. When the orchestrator then pushes R2 = `git revert --no-edit R1` (a plain push, no force), Then the `CI` run for R2 ends with `success`. The orchestrator records both run IDs in `doit/TASK-1.1/changes.md` (A-14).
- Verification: manual `gh run view <R1 run id> --json conclusion,headSha,jobs` → conclusion `failure`, headSha = R1, `unit` job `failure`, `checks` and `e2e` jobs completed; `gh run view <R2 run id> --json conclusion,headSha` → conclusion `success`, headSha = R2; `git show --stat R2` shows it reverts R1 (Judge verifies)

### SPEC-19: Tooling tests run only on tooling path changes and daily
- Verifies: AC#8
- Behaviour: Given `.github/workflows/tooling.yml` read as text, Then:
  - (a) `on.push.paths` and `on.pull_request.paths` each list exactly the D-5 paths
  - (b) `on.schedule` has one `cron:` entry
  - (c) the single job runs `npm run test:tooling`, has `timeout-minutes: 30`, and uses the same Playwright container image as `ci.yml`
  - (d) all `uses:` are pinned by SHA
  - (e) `ci.yml` does not contain `test:tooling` or `tests/tooling`
  - Because `npm test` excludes `tests/tooling/**` (SPEC-12), a push that changes none of those paths starts only the `CI` workflow, and its runs contain no tooling tests.
- Verification: acceptance `tests/tooling/workflows.test.ts::tooling.yml runs tooling tests on tooling path changes and on a daily schedule`

### SPEC-20: README lists the commands
- Verifies: DoD#1, DoD#8
- Behaviour: Given `README.md`, When read, Then it contains each of `npm run lint`, `npm run typecheck`, `npm test`, `npm run e2e`, `npm run test:slow`, `npm run e2e:slow`, `npm run test:tooling`, `npm run format`, `npm run dev`, `npm run build`, `npm ci` and `npx playwright install chromium webkit`. It also states the pure-module folder `src/core/` and the thresholds `90%` and `70%`.
- Verification: unit `tests/readme.test.ts::README lists setup and every npm command`

### SPEC-21: App renders only the app root
- Verifies: AC#4
- Behaviour: Given `App`, When rendered with `renderToStaticMarkup(<App />)` from `react-dom/server`, Then the HTML equals `<main id="app-root"><h1>LimitFlash</h1></main>`.
- Verification: unit `src/ui/App.test.tsx::App renders only the app root with its heading`

### SPEC-22: The shell makes no request to another origin
- Verifies: DoD#7
- Behaviour: Given the smoke test of SPEC-13, When the page loads, Then every request recorded with `page.on('request')` from navigation start until `load` has the origin `http://localhost:4173`.
- Verification: acceptance `e2e/smoke.spec.ts::app shell requests only its own origin`

### SPEC-23: The shell adds no control and no screen for the layout sweep yet
- Verifies: DoD#6, DoD#9
- Behaviour: Given the loaded shell, When the smoke spec counts `button, a[href], input, select, textarea, [role=button], [tabindex]` inside `#root`, Then the count is 0, so there is no control to measure at 44 × 44. DoD#6/#9 are met trivially by the shell (Approved by Q-1, D-6): it registers nothing in the layout sweep, which TASK-2.1 AC#1 creates along with Home, the page that replaces the shell. Record this in the task's implementation notes.
- Verification: acceptance `e2e/smoke.spec.ts::app shell has no interactive controls`

## 7. Edge cases
- Empty `src/core/` (today's state): the 90% glob matches no files, and the build must still pass. A zero-line total
  counts as 100% in istanbul summaries. SPEC-01 shows this on the clean tree. If Vitest 5 instead reports a failure
  for an unmatched glob, that is a builder finding to escalate, not a reason to add a placeholder file.
- Empty slow groups: `--passWithNoTests` / `--pass-with-no-tests` → SPEC-12 (last clause). `npm run e2e:slow` with no
  slow spec exits 0 → run in the Test plan.
- Nested Vitest inside Vitest, and inherited `SLOW_TESTS`/`TOOLING_TESTS`/`CI` in sandbox runs: the env is scrubbed
  in `runInSandbox`, and SPEC-12/SPEC-16 exercise it. Without the scrub, a sandbox `npm test` would run in tooling
  mode.
- Port 4173 already in use: `--strictPort` fails fast. Tooling tests run serially (A-11), so only one sandbox e2e
  webServer is up at a time.
- A sandbox run that hangs: `spawnSync` `timeout` 120 s → `timedOut: true`, and the test fails with the output.
- Clean-up on failure: `finally` removes the temp dir. Ctrl-C may leave a `limitflash-sandbox-*` dir in the OS temp
  folder, which is harmless.
- `test.only` committed by mistake: `forbidOnly` in CI fails the e2e run. In Vitest, `--allowOnly` is off by default in
  CI, so the run fails.
- Unformatted generated files (`package-lock.json`, `coverage/`, `playwright-report/`) are ignored by Prettier and
  ESLint.
- Invalid user input, persisted data, concurrency between users, permissions: N/A. There is no user input or storage
  in this task.

## 8. Security considerations
- Trust boundaries: none at runtime. The shell has no input, storage or network calls (SPEC-22).
- CI:
  - `permissions: contents: read` in both workflows. No secrets are used.
  - `pull_request` runs from forks get a read-only token.
  - Actions are pinned by full commit SHA (SPEC-17g, SPEC-19d).
  - Dependencies are installed with `npm ci` from the committed lock.
- New dependencies: the dev toolchain listed in A-1, named by the task Notes. react/react-dom are the only runtime
  deps. All are exact-pinned.
- Sandbox tests write only to `os.tmpdir()` and remove what they write. Probe content is fixed in the test source, so
  no untrusted data is involved.
- Randomness, authn/authz, injection, logging of sensitive data: N/A.

## 9. Non-functional
- CI wall time: each job must finish within `timeout-minutes: 30`. Expected: checks < 2 min, unit < 2 min, e2e
  < 5 min (6 smoke runs + build), tooling < 10 min. No timing assertions are written (those would belong to the opt-in
  slow group).
- Coverage: ≥ 90% lines in `src/core/**`, ≥ 70% overall (enforced by SPEC-11 and the CI `unit` job).
- Browsers/viewports: Chromium and WebKit at 375×667, 390×844 and 1280×800 for the smoke spec (REQ-047.1).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173` (open http://localhost:4173 and see the "LimitFlash" heading). The full end-to-end check is `npm run e2e`.
- Extra commands the Judge runs: `npm run e2e`, `npm run test:tooling`, `npm run test:slow`, `npm run e2e:slow`
  (each exits 0 on the finished tree).
- New tests (path → SPEC ids):
  - `tests/tooling/commands.test.ts` → SPEC-02, 03, 04, 05, 06, 07, 08, 12
  - `tests/tooling/pure-boundary.test.ts` → SPEC-09, 10
  - `tests/tooling/coverage.test.ts` → SPEC-11
  - `tests/tooling/e2e-projects.test.ts` → SPEC-15, 16
  - `tests/tooling/workflows.test.ts` → SPEC-17, 19
  - `e2e/smoke.spec.ts` → SPEC-13, 14, 22, 23
  - `src/ui/App.test.tsx` → SPEC-21
  - `tests/readme.test.ts` → SPEC-20
- End-to-end scenario for the Judge:
  1. Fresh clone, then `npm ci`.
  2. Run the four checks (SPEC-01), then `npm run test:tooling`.
  3. Introduce one lint error, then one type error, then one failing unit test, then one failing e2e spec. Each time,
     run the matching command, see it exit non-zero, and revert.
  4. Push the branch and check that the `CI` run shows three parallel jobs and goes green. Check the two run IDs
     from SPEC-18 (red for the failing-test commit, green for its revert).
  5. Check that the `Tooling` workflow ran on this push (it changed `.github/**`), and that a later README-only push
     would not trigger it (path filter in `tooling.yml`).

## 11. Open questions
- None. Q-1 is answered (shell exempt from DoD#6/#9, see D-6). The qa.md D-1 addition is folded in as A-14 / SPEC-18.

## 12. Clarifications log
See `doit/TASK-1.1/qa.md`.
