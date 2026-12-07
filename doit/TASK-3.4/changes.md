# Changes — TASK-3.4

- `src/core/random/random.ts` — modified: `createSeedSource(now)` (seed = clockSeed(max(now(), last + 1)), so consecutive seeds always differ; the clock is read late-bound so a replaced `Date` is honoured) and the app-wide `nextAppSeed`.
- `src/core/random/seed-source.test.ts` — created: SPEC-06 unit test for the seed source.
- `src/ui/Learn.tsx` — modified: `seeds` test hook (default `nextAppSeed`); Start practice draws one seed (unless the fixed `seed` hook is set), stores it in `open.seed` and passes it to `LessonPractice`.
- `src/ui/Learn.replay.test.tsx` — created: SPEC-01..05 acceptance tests for replaying lesson 1.
- `README.md` — modified: Lessons section describes replay from page 1, a new seed per practice, and kept tick.

No new dependencies.
