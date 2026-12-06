# Changes — TASK-1.14

- `.github/workflows/ci.yml` — new unprivileged `pages-build` job (checkout with `persist-credentials: false`, build, upload Pages artifact); `deploy` reduced to the single `actions/deploy-pages` step and `needs` extended with `pages-build` (SPEC-01, SPEC-02).
- `tests/tooling/workflows.test.ts` — (unlocked under TASK-1.1/TASK-2.2, strengthen-only) six-job list, deploy re-pinned (needs pages-build, no build/upload/run steps, only `actions/deploy-pages`), new `it` for `pages-build` (SPEC-01, SPEC-02).
- `README.md` — CI and Deployment sections describe `pages-build`/`deploy` and the "Re-run failed jobs" recovery (SPEC-06).

No new dependencies.
- CI run 47636390805 on bcb9f2c
- Tooling run 47636390728 on bcb9f2c

## SPEC-08 — post-merge live proof (orchestrator, 2026-12-06)
- Merge SHA on main: 9cb8a1bcbed40ad9b1605a35f2728d691a1c05bd
- main CI run 47636926341: success — checks, unit, e2e, "Build the Pages artifact", "Deploy to GitHub Pages", "Smoke test the deployed site" all success
- main Tooling run 47636926354: success
- github-pages artifacts in run 47636926341: 1
- curl https://gregswhiteaz.github.io/limitflash/ → 200 with /limitflash/assets/ references
- SPEC-05 (optional live re-run): not exercised — no real deploy failure occurred after merge
