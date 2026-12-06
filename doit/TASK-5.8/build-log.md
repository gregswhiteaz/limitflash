## BUILD

- Built the core modules (`seat-action.ts`, `advanced-card.ts`) with their tests, then `TableDiagram`, `AdvancedDrill`, the test-only fixtures, the route, CSS, the fixture-page helper, the e2e journey and README.
- Locked-test edits limited to spec section 5 / Q-2: sweep state appended; smoke counts 2→3 and link list; BasicDrill.test and Learn.test expected Home lists gain Advanced drill. No assertion removed or loosened.
- Visually checked the CO and SB fixture pages at 375 and 320 px (temporary screenshot spec, deleted).
- `npm run format` (ok), `npm run lint` (0 warnings, Prettier clean), `npm run typecheck` (ok).
- `npm test`: 56 files, 236 tests passed; coverage 99.61% lines overall, new core files 100%.
- `npm run e2e`: 128 passed, 22 skipped (probe self-tests outside their projects), 0 failed.
- SPEC-16 grep: `#/advanced` and `src/core/deal/advanced-card.ts` both present in README.md.
