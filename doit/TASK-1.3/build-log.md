# Build log — TASK-1.3

## BUILD
- Generated `src/core/tier/full-ring.tiers.tsv` once with the spec §5 script (`python3 -I gen_tiers.py src/core/chart/full-ring.expected.tsv`, scratch file deleted). Counts: premium 6, strong 14, playable 21, speculative 32, trash 96.
- Wrote `src/core/tier/tier.ts` (rule table per §5, first match wins, only `cell.action` read via `chartCell`).
- Wrote `tier.test.ts` (7 acceptance tests, SPEC-01..07) and `tier-rules.test.ts` (9 unit tests, SPEC-08..16; `chartWith` synthetic-chart helper).
- `npm run format` — ok.
- `npm test` — 7 files, 32 passed (16 existing + 16 new); coverage 100% lines overall (tier.ts 100%).
- `npm run lint` — 0 warnings, Prettier clean. `npm run typecheck` — clean.
- SPEC-18 checks: protected-path `git diff` empty; network grep on `src/core/tier` finds nothing; `npm run e2e` 24 passed.
