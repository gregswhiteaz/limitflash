# Build log — TASK-1.14

## BUILD
- Split the CI `deploy` job into `pages-build` + `deploy` in `.github/workflows/ci.yml` using the spec's exact text.
- Re-pinned `tests/tooling/workflows.test.ts` strengthen-only: `it` 1 job list now six jobs; `it` 2 needs regex includes
  `pages-build`, positive build/upload asserts replaced by negatives plus `uses` list == `['actions/deploy-pages']` and
  no `run:` step; new `it` "ci.yml builds and uploads the Pages artifact once, in a job with no Pages or OIDC permission".
  No assertion removed except the two moved into the new `it`; assert count rises.
- README CI/Deployment sections replaced with the spec text.
- Commands:
  - `npm run format` (prettier): all three files unchanged after formatting.
  - `npm run test:tooling`: Test Files 6 passed (6), Tests 20 passed (20).
  - `npm test`: Test Files 21 passed (21), Tests 94 passed (94).
  - `npm run lint`: exit 0 (ESLint + prettier --check clean). `npm run typecheck`: exit 0.
  - `grep -c -F '**Re-run failed jobs**' README.md` → 1; `grep -c -F '`pages-build`' README.md` → 3;
    `npx vitest run tests/readme.test.ts` → Tests 3 passed (3).
- SPEC-04, SPEC-05, SPEC-08 are orchestrator steps (not done here).
