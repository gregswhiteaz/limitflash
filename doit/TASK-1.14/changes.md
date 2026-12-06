# Changes — TASK-1.14

- `.github/workflows/ci.yml` — new unprivileged `pages-build` job (checkout with `persist-credentials: false`, build, upload Pages artifact); `deploy` reduced to the single `actions/deploy-pages` step and `needs` extended with `pages-build` (SPEC-01, SPEC-02).
- `tests/tooling/workflows.test.ts` — (unlocked under TASK-1.1/TASK-2.2, strengthen-only) six-job list, deploy re-pinned (needs pages-build, no build/upload/run steps, only `actions/deploy-pages`), new `it` for `pages-build` (SPEC-01, SPEC-02).
- `README.md` — CI and Deployment sections describe `pages-build`/`deploy` and the "Re-run failed jobs" recovery (SPEC-06).

No new dependencies.
- CI run 47636390805 on bcb9f2c
- Tooling run 47636390728 on bcb9f2c
