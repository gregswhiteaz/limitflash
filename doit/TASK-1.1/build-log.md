# Build log — TASK-1.1

## BUILD
- Wrote package.json (A-1 pins, A-13) and `.nvmrc`. `npm install --save-exact` on an empty tree crashed inside npm
  10.9.3's arborist (`Cannot read properties of null (reading 'edgesOut')` in `#loadPeerSet`), a known npm bug. Worked
  around it by seeding `package-lock.json` from TLH's lock (same pinned versions) and running `npm install --save-exact`,
  which pruned the unused deps (happy-dom stays only as vitest's optional-peer metadata entry). `rm -rf node_modules &&
  npm ci` then succeeds. `npm audit`: 1 low (minimatch, transitive), no action (audit steps are out of scope).
- Configs, app shell, axe helper, smoke spec, sandbox, 5 tooling test files, README test, two workflows, README.
- Fixes during iteration: the coverage probes needed multi-line function bodies (one-line arrow exports count as covered
  on module load). Playwright device descriptors set `defaultBrowserType`, not `browserName`, so the projects set
  `browserName` explicitly for SPEC-15's config check. Under `SLOW_TESTS=1` the non-375 projects get `testMatch: []`
  (match nothing), so slow specs list only under the two 375x667 projects and `smoke.spec.ts` is not listed (SPEC-16).
- Results:
  - `npm run lint` → exit 0 (no warnings; "All matched files use Prettier code style!")
  - `npm run typecheck` → exit 0
  - `npm test` → 2 files, 2 tests passed, coverage 100% lines, no `ERROR: Coverage`
  - `npm run e2e` → 24 passed (4 smoke tests x 6 projects)
  - `npm run test:tooling` → 5 files, 16 tests passed (~19 s)
  - `npm run test:slow` → exit 0 (no files); `npm run e2e:slow` → exit 0 (no specs)
- Spec discrepancy (not blocking): SPEC-01's Verification says the e2e output contains `6 passed` ("smoke spec x 6
  projects"), but SPEC-13, 14, 22 and 23 put four named tests in `e2e/smoke.spec.ts`, so the run reports `24 passed`.
  All four tests pass in all six projects, which is SPEC-01's intent.
- Scope: 25 files (budget 25); 4624 lines vs budget 4300 (warn). `package-lock.json` is 3432 lines (the spec estimated
  about 3300); the rest is about 1190.
- SPEC-23 asks for the DoD#6/#9 exemption to be recorded in the task's implementation notes. The task files are
  off-limits to the builder, so that is left to the orchestrator. SPEC-18 pushes are also the orchestrator's.
