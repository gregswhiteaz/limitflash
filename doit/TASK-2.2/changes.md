# Changes — TASK-2.2

## Created
- `src/ui/build-flags.d.ts` — declares the build-time constant `__LIMITFLASH_E2E_STUB_ROUTES__` (D-2)
- `src/ui/e2e-stub-routes.tsx` — `E2E_STUB_ROUTES` with the single stub "Basic drill" entry (A-4)
- `e2e/pages-base-path.spec.ts` — SPEC-02/SPEC-03: assets under `/limitflash/` on the production and stub builds
- `e2e/deployed.spec.ts` — SPEC-05: deployed-site smoke, skipped without `DEPLOYED_URL`, 60 s retry (A-8)

## Modified
- `.github/workflows/ci.yml` — new `deploy` (Pages, gated on checks/unit/e2e and push to main) and `deployed-smoke` jobs (D-1, A-2, A-5, A-7)
- `vite.config.ts` — `base: '/limitflash/'` (A-1) and `define` of `__LIMITFLASH_E2E_STUB_ROUTES__` (D-2)
- `playwright.config.ts` — two web servers (4173 production, 4174 stub build in `dist-e2e-stub`) ready at `/limitflash/`; none when `DEPLOYED_URL` is set (A-3, A-9)
- `src/ui/routes.ts` — `ROUTES` spreads `E2E_STUB_ROUTES` only when the build flag is true
- `tests/tooling/workflows.test.ts` — LOCKED (TASK-1.1), unlocked for TASK-2.2, strengthen-only: five-job list, no `needs`/`if`/`permissions` on the three check jobs, new deploy-gating `it` (SPEC-01)
- `tests/readme.test.ts` — new `it` for the deploy section (SPEC-09)
- `README.md` — Deployment section, CI section rewritten, `npm run dev` URL at `/limitflash/`
- `.gitignore` — `dist-e2e-stub/`
- `.prettierignore` — `dist-e2e-stub`
- `eslint.config.js` — `dist-e2e-stub` in `ignores`

## New dependencies
- none
- CI run 47627159314 on 67f15a1
- Tooling run 47627159414 on 67f15a1

## SPEC-11 — post-merge live proof (orchestrator, 2026-12-06)
- Merge SHA on main: 386bd39e08b1c4ffbadd7d497c2617ed2f516e4e
- main CI run 47628120956: success — checks, unit, e2e success; "Deploy to GitHub Pages" success; "Smoke test the deployed site" success
- main Tooling run 47628120959: success
- curl https://gregswhiteaz.github.io/limitflash/ → 200; index.html references /limitflash/assets/index-BX6fOuWf.js and /limitflash/assets/index-_-EiyrzA.css
- Local: DEPLOYED_URL=https://gregswhiteaz.github.io/limitflash/ npx playwright test e2e/deployed.spec.ts --project=chromium-375x667 → 1 passed
