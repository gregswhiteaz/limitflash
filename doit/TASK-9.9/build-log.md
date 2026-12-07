## BUILD (2026-12-07)
- Added `src/core/rank/next-rank.ts` + unit tests, `src/ui/NextRank.tsx`, wired into `Progress.tsx` (single `evaluateRank` memo), acceptance tests SPEC-01..06, additive sweep lines + one fixture state, README paragraph.
- Histories in acceptance tests verified as specified: SPEC-03 last 100 = 85.0%, last 200 = 176/200; SPEC-04 12 time-outs + 1 Major (i = 198, BTN raise fold) → 187/200 = 93.5%.
- `npm run format`, `npm run lint` (eslint + prettier, 0 warnings), `npm run typecheck`: clean.
- `npm test`: 169 files, 751 tests passed, all-files coverage 99.19% stmts / 99.72% lines; wall 19.3 s.
- `npm run e2e`: 460 passed, 26 skipped (probes outside 375x667); wall 72.7 s.
- Targeted `playwright test e2e/layout-sweep.spec.ts -g "Progress|best rank Regular"`: 84 passed (incl. the new state in all 10 projects).
- Locked sweep file: `git diff` shows 75 additions, 0 deletions.
