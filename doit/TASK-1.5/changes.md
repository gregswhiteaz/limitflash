# Changes — TASK-1.5

- `src/core/random/random.ts` — created: the seeded random source (`Random`, `MAX_SEED`, `isSeed`, `createRandom`, `clockSeed`); xoshiro128** seeded by SplitMix32 with exact Lemire `int(n)`, ported from TLH Trainer.
- `src/core/random/random.test.ts` — created: acceptance tests SPEC-01 (AC#1) and SPEC-02 (AC#2).
- `src/core/random/random-rules.test.ts` — created: unit tests SPEC-05..SPEC-09 (golden vectors, int bounds, uniformity, errors, clockSeed).
- `eslint.config.js` — modified: `SEEDED_RANDOM_FILE` export, `seeded-random-only` (`no-restricted-properties` for `Math.random` and `getRandomValues`) and `seeded-random-source` override blocks.
- `tests/tooling/seeded-random-lint.test.ts` — created: acceptance tooling tests SPEC-03 and SPEC-04 (sandbox `npm run lint`).
- `README.md` — modified: "Randomness" section documenting the source and the lint rule.

No new dependencies.
- CI run 47622482273 on 8d6cf33
- Tooling run 47622482237 on 8d6cf33
