# Build log — TASK-9.2

## BUILD
- Added `src/core/rank/rank.ts` per spec §5 (rules as data, one evaluation returning every condition's value; rank = last met rule).
- Exported `isAdvancedCard` from `mastery.ts` and used it for the "Advanced overall" category.
- Progress renders `<h2>Rank</h2><p>Current rank: <strong data-part="rank">…</strong></p>` after the notices (Q-1).
- README Progress paragraph: one sentence on the rank rules and TASK-9.3.
- Notes:
  - `data-part="rank"` is also used by the playing-card SVG rank glyph (`src/ui/cards/PlayingCard.tsx:62`). Kept Q-1's
    markup; the new tests select `strong[data-part="rank"]` so a dealt card on the same page does not match.
  - Spec §5/SPEC-08/SPEC-09 say "levels [1,2,3]" for histories with 100 BTN raise answers. With levels replayed, 50
    consecutive Correct BTN raise answers also unlock level 4 (`levelUnlocks`). The "levels through 3" condition is
    still met, and the tests assert the real values: SPEC-08 levels [1,2,3,4], SPEC-09 levels value 4. The SPEC-07 and
    SPEC-11 assertions on `[...B100, ...L3]` = [1,2,3] hold as written.
- Commands:
  - `npm test`: 150 files, 676 tests passed; coverage all files 99.17% stmts / 99.76% lines; wall 14.8 s.
  - `npx playwright test` (full e2e): 428 passed, 26 skipped; wall 68.6 s.
  - `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with seeded history"`: 6 passed.
  - `npm run lint`, `npm run typecheck`: clean. `npm run format` run.
