## BUILD (TASK-2.4)
- Ported the spec writer's prototype (itself a port of TLH's precache plugin, worker and registration), renamed TLH task references to TASK-2.4 decisions, reworded the template comment so the rendered worker contains no `skipWaiting` text, and added the SPEC-05 assertion for that.
- Wrote `src/pwa/register-service-worker.test.ts` (6 tests, `/limitflash/` base) and `tests/tooling/precache-plugin.test.ts` (6 tests incl. plugin metadata, `closeBundle(error)` writes nothing, `closeBundle()` writes the listed `sw.js`).
- Sandbox copies `src/pwa`; README Offline paragraph; Playwright blocks workers by default.
- Commands:
  - `npm run format`, `npm run lint`: exit 0. `npm run typecheck`: exit 0.
  - `npm test`: 31 files / 138 tests passed; coverage All files 100% lines, `pwa` 100% lines.
  - `npm run test:tooling`: 9 files / 32 tests passed.
  - `npm run e2e`: 56 passed / 18 skipped.
  - `npm run e2e:slow`: 2 passed (offline launch to interactive: 74 ms, 60 ms).
  - SPEC-09 `git diff --stat 672cf52 -- src/ui e2e/layout-sweep.spec.ts e2e/support/layout.ts e2e/support/axe.ts`: empty. SPEC-10 greps + `tests/readme.test.ts`: pass (3 tests). §8 URL grep: no output.
- Mutants (all reverted): no registration call → offline.spec 2 failed; `.css` filtered from `listOutputFiles` → 2 failed; no navigate → `index.html` mapping → 2 failed; activate filter `name !== CACHE` → `service-worker.test.ts` 1 failed. Reverted state: offline.spec 2 passed.
- SPEC-11 not run (orchestrator, post-merge).

## FIX round 1
- Item 1 [MAJOR] spec01-missing-js-css-icon-presence-assertions: fixed. `e2e/offline.spec.ts` now also asserts that the build list holds `icons/apple-touch-icon-180.png`, `icons/icon-192.png` and `icons/icon-512.png` (added to the arrayContaining list), plus at least one `assets/*.js` and one `assets/*.css`. All existing assertions are kept, and the test count is unchanged.
- Optional MINOR comment in the slow offline-launch spec: not changed. The gate refused the edit because the file is locked. The comment is at line 22, not 46.
- `npm run e2e`: 56 passed, 18 skipped.
- Mutation proof: added `.css` filtering to both `listOutputFiles` in `tools/pwa/precache-plugin.ts` and `builtAssetUrls` in the spec, so the cache and dist still agree. Ran `npx playwright test e2e/offline.spec.ts`: 2 failed (chromium and webkit) at the new `assets/*.css` assertion (line 50). Reverted both files (grep found no leftover filter), then ran `npm run e2e` again: 56 passed, 18 skipped. Prettier check is clean.
