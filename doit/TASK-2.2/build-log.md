## BUILD — TASK-2.2

- Confirmed A-5 pins with `git ls-remote --tags`: upload-pages-artifact v5.0.0 = fc324d35…, deploy-pages v5.0.1 = 368f8252…. upload-pages-artifact v5 uploads via actions/upload-artifact v7 (v4+ artifact backend, the one deploy-pages v4+ reads by name `github-pages`); deploy-pages README names upload-pages-artifact as its uploader. Pair kept.
- Added `deploy` and `deployed-smoke` jobs to `ci.yml`; Vite `base` `/limitflash/` and stub-route `define`; Playwright two web servers (none with `DEPLOYED_URL`); stub route entry behind the flag; e2e specs `pages-base-path.spec.ts` and `deployed.spec.ts`; workflows/readme tests; README and ignore files.
- `deployed.spec.ts` sets `test.setTimeout(90_000)` so the 60 s `toPass` cap fits inside the test timeout (Playwright default 30 s).
- Commands:
  - `npm run format` → clean; `npm run lint` → 0 warnings, Prettier clean; `npm run typecheck` → 0 errors
  - `npm test` → 13 files, 59 passed
  - `npm run e2e` → 42 passed, 18 skipped, 0 failed (60 tests)
  - `DEPLOYED_URL=http://localhost:4173/limitflash/ npx playwright test e2e/deployed.spec.ts --project=chromium-375x667` (against a local `vite preview`, no web server started) → 1 passed
  - `npm run test:tooling` → 6 files, 19 passed (19), including the sandbox `npm run e2e` probe with both servers
- Count note: spec SPEC-01/SPEC-08 expect "27" tooling tests; that figure is the `vitest list` line count, which includes 8 probe-file entries from sandbox runs. The real run was 18 before (TASK-2.1 log) and is 19 now (+1 new `it`), consistent with the intended delta.
