# Changes — TASK-2.8

- `tools/privacy/csp-plugin.ts` — new: `CONTENT_SECURITY_POLICY` (D-1), `injectCsp` (D-2), build-only `cspPlugin` (D-3).
- `vite.config.ts` — registers `cspPlugin()` before `precachePlugin()` so the precached index.html carries the CSP.
- `playwright.config.ts` — global `bypassCSP: true` (Q-2 A) for specs that inject inline style/script.
- `tests/tooling/support/sandbox.ts` — copies `tools/privacy` into the tooling sandbox (vite.config.ts imports it).
- `tests/privacy/csp-plugin.test.ts` — new unit tests for `injectCsp` and `cspPlugin` (SPEC-05).
- `tests/privacy/privacy-build.acceptance.test.ts` — new: production build in a tmp dir; CSP policy, build/package scan, precache (SPEC-01, 04, 06).
- `e2e/privacy.spec.ts` — new: cross-origin fetch/script/image blocked and reported, with negative control; Home and every route request only the app origin with no CSP violation (SPEC-02, 03).
- `e2e/deployed.spec.ts` — one additive describe block checking the deployed CSP (SPEC-07, Q-3 A); existing test unchanged.
- `README.md` — "Privacy:" paragraph under Deployment (SPEC-09).
- `doit/TASK-2.8/changes.md`, `doit/TASK-2.8/build-log.md` — build records.

No new dependencies.
