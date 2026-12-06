# Build log

## BUILD (TASK-2.9)
- Added `ACTIVITIES`/`routeTableErrors` to `src/ui/routes.ts`, `src/ui/stub-routes.tsx`, the two acceptance test files, `e2e/support/home-fixture.ts`, `expectInView` in `e2e/support/layout.ts`, the append-only sweep edit (new state, `check` hook, probe) and two README sentences.
- First `npm run e2e` failed at load: `TypeError: Module ".../src/core/chart/full-ring.json" needs an import attribute of "type: json"`. The spec's design imports `SEVEN_STUB_ROUTES` (and Home, via routes.ts -> BasicDrill -> core) into Playwright, which runs under Node ESM. Fixed with `with { type: 'json' }` on the two JSON imports in `src/core/chart/full-ring.ts` (2 lines, behaviour-neutral). This is a 9th file against the spec budget of 8.
- `npm run format`: clean. `npm run lint`: 0 warnings, Prettier clean. `npm run typecheck`: pass.
- `npm test`: 36 files, 152 tests passed; coverage 99.2% statements / 99.77% lines overall; `routes.ts` and `stub-routes.tsx` 100%.
- `npm run e2e`: 66 passed, 22 skipped (the seven-stub state is green in all 6 projects; the in-view probe runs in the 2 375x667 projects).
- `npm run build && ! grep -rqF "stub screen" dist`: pass. README grep (SPEC-10): pass.
