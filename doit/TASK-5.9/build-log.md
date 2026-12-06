## BUILD

- Added `actionLine` with unit tests, then `ACTION_FIXTURES`, the `TableDiagram` markers, the action line in `AdvancedCardView`, CSS, the acceptance DOM tests, the e2e journey and README.
- Visually checked the HJ re-raise and BB limpers fixture pages at 320 px (temporary screenshot spec, deleted).
- `npm run format` (ok), `npm run lint` (0 warnings, Prettier clean), `npm run typecheck` (ok).
- `npm test`: 58 files, 247 tests passed; coverage 99.62% lines overall.
- `npm run e2e`: 130 passed, 22 skipped (probe self-tests outside their projects), 0 failed.
- SPEC-13 grep: `src/core/prior-action/action-line.ts` and "Folded to you" present in README.md.
- SPEC-14: `git diff --exit-code b9df3b9 -- <locked files>` clean.
