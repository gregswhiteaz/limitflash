# Changes — TASK-1.1

## Created
- `package.json` — scripts (dev, build, preview, lint, typecheck, format, test, test:slow, test:tooling, e2e, e2e:slow), engines, exact-pinned deps (A-1, A-13)
- `package-lock.json` — committed lock for `npm ci` (seeded from TLH's lock, then pruned by `npm install --save-exact`; see build-log)
- `.nvmrc` — Node 22.18.0 (A-2)
- `tsconfig.json` — strict TypeScript (TLH options; SPEC-04, SPEC-08)
- `eslint.config.js` — flat config with the `pure-modules` boundary for `src/core/**`; exports `PURE_MODULE_FILES`, `BROWSER_ONLY_GLOBALS` (SPEC-09, SPEC-10)
- `.prettierrc.json` — Prettier options (A-12)
- `.prettierignore` — generated/managed folders excluded from Prettier
- `vite.config.ts` — React plugin, Vitest test groups (normal/slow/tooling) and v8 coverage thresholds 90% `src/core/**`, 70% overall (SPEC-11, SPEC-12)
- `playwright.config.ts` — six viewport projects, full-matrix specs, slow switch, build+preview webServer on 4173 (SPEC-15, SPEC-16)
- `index.html` — app shell document
- `src/main.tsx` — mounts `<App />` into `#root`
- `src/ui/App.tsx` — app root component
- `src/ui/App.test.tsx` — SPEC-21
- `e2e/support/axe.ts` — `expectNoAxeViolations` (fails on any violation, A-8)
- `e2e/smoke.spec.ts` — SPEC-13, SPEC-14, SPEC-22, SPEC-23
- `tests/readme.test.ts` — SPEC-20
- `tests/tooling/support/sandbox.ts` — `runInSandbox`, `REPO_ROOT`, `TOOLING_TIMEOUT_MS`
- `tests/tooling/commands.test.ts` — SPEC-02..08, SPEC-12
- `tests/tooling/pure-boundary.test.ts` — SPEC-09, SPEC-10
- `tests/tooling/coverage.test.ts` — SPEC-11
- `tests/tooling/e2e-projects.test.ts` — SPEC-15, SPEC-16
- `tests/tooling/workflows.test.ts` — SPEC-17, SPEC-19
- `.github/workflows/ci.yml` — checks / unit / e2e parallel jobs (SPEC-17)
- `.github/workflows/tooling.yml` — tooling tests on path changes + daily (SPEC-19)
- `README.md` — setup, commands, test groups, pure-module rule, coverage thresholds (SPEC-20)

## New dependencies
All exact-pinned, the A-1 set (TLH's versions minus fast-check, fake-indexeddb, happy-dom, jpeg-js):
runtime `react`, `react-dom` (the app); dev `vite`, `@vitejs/plugin-react` (build), `typescript`, `@types/node`,
`@types/react`, `@types/react-dom` (typecheck), `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`,
`eslint-config-prettier`, `globals` (lint and the pure boundary), `prettier` (format), `vitest`, `@vitest/coverage-v8`
(unit + coverage), `@playwright/test`, `@axe-core/playwright` (e2e + axe).

## SPEC-18 run IDs
(recorded by the orchestrator)

- R1 = 0657b1bf875dc21f30a299df97ae6968c6193cc2 (adds tests/red-probe.test.ts only), CI run 47617885577: conclusion failure; Unit tests with coverage = failure, Lint and typecheck = success, E2E = success.
- R2 = b7953951f7d7a3f599e8822ef377ab19154da39e (`git revert --no-edit` of R1), CI run 47617995307: conclusion success (all 3 jobs green).
