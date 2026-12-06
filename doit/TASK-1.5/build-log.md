## BUILD (2026-12-06)

- Ported TLH `seeded-random.ts` (SplitMix32 seeding, xoshiro128** step, `nextIntUnbiased` + `multiply32`) into `src/core/random/random.ts` as a `createRandom` factory; added `isSeed`, `MAX_SEED`, `clockSeed`.
- Wrote acceptance tests (`random.test.ts`, `tests/tooling/seeded-random-lint.test.ts`) and unit tests (`random-rules.test.ts`); golden vectors from spec §5 matched on first run.
- Added `SEEDED_RANDOM_FILE` and the `seeded-random-only` / `seeded-random-source` ESLint blocks; README "Randomness" section.
- Commands: `npx vitest run src/core/random` 7 passed; `npm run format`; `npm run lint` clean; `npm run typecheck` clean; `npm test` 50 passed (11 files), coverage thresholds met; `npm run test:tooling` 18 passed (6 files).
