
## BUILD
- Implemented `end()` in `useDeckRun` (R1–R4, A-3 deferred end), `EndDeck` in deck-view, rendered in BasicDeck/AdvancedDeck, CSS pinning it on the Back to Home row, README paragraph.
- Re-pinned 4 locked tests by expected values only (SPEC-08); appended 2 sweep states + `EndDeck` import (SPEC-09).
- New `src/ui/deck-end-early.acceptance.test.tsx` (6 tests, SPEC-01..06) and `ending a deck early` in `deck-drill.test.tsx` (SPEC-07 a–g).
- `npm test`: 132 files, 583 tests passed, wall 15 s; coverage all files 99.07% statements, core ≥ 99%.
- `npm run e2e`: 372 passed, 22 skipped, wall 53 s.
- `npm run lint`, `npm run typecheck`: clean. `npm run format` run.
