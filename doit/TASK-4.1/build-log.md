
## BUILD — TASK-4.1
- Added `src/core/cards/cards.ts` (TLH card model port) and `src/core/deal/basic-deal.ts` (D-6 seeded suit draw), with tests for SPEC-01..04, 09, 10.
- Added `src/ui/BasicDrill.tsx` and registered it in `ROUTES` (`basic`, `/basic`, order 2); CSS for hole cards and the answer column. Tests for SPEC-05..08, 11 in `src/ui/BasicDrill.test.tsx`.
- Removed the TASK-2.2 stub (D-2): stub route file, build-flag d.ts, vite define, 4174 preview server, `dist-e2e-stub` ignores. Deleted the stale untracked `dist-e2e-stub/` build output (lint scanned it once the ignore was removed).
- Re-pinned `src/ui/App.test.tsx` (SPEC-13), `e2e/smoke.spec.ts` test 4 (SPEC-14), `e2e/pages-base-path.spec.ts` test 2 (SPEC-12); appended two sweep states (SPEC-15). Test counts per file kept.
- Sandbox copies `src/core`; coverage probe counts `src/ui` + `src/core` and is rescaled per spec §5 (D-5).
- README: Basic drill paragraph and the Home → Basic drill → Home sentence (SPEC-18 grep passes).
- Commands: `npm run format` ok; `npm run lint` 0 problems; `npm run typecheck` ok;
  `npm test` → 16 files, 71 tests passed, lines 100% (core and overall);
  `npx playwright test --list` → 72 tests in 4 files; `npm run e2e` → 54 passed, 18 skipped;
  `npm run test:tooling` → 6 files, 19 tests passed (no tooling test added or removed).
- Note: the judge-scenario grep (spec §10 step 6) still matches `STUB_ROUTES` in `src/ui/App.routing.test.tsx` (its own local test fixture, TASK-2.1, spec says unchanged) and `LIMITFLASH_E2E_STUB_ROUTES` in `tests/tooling/workflows.test.ts:135` (the spec says it stays). No app/config references remain.
