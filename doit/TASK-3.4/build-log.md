
## BUILD
- Added `createSeedSource`/`nextAppSeed` to `src/core/random/random.ts`; wired Learn's Start practice to draw a seed per practice (`seeds` hook) and pass `open.seed` to `LessonPractice`.
- Found while running SPEC-05(b): a default parameter of `Date.now` captures the original function at module load, so `nextAppSeed` ignored a faked `Date`. Default changed to `() => Date.now()` (same behaviour, late-bound).
- Wrote `src/core/random/seed-source.test.ts` (SPEC-06) and `src/ui/Learn.replay.test.tsx` (SPEC-01..05); README Lessons paragraph (SPEC-09).
- `npm run format`; `npm test`: 100 files, 390 tests passed (coverage thresholds met); `npm run lint`: clean; `npm run typecheck`: clean.
- SPEC-08: `git diff --stat main -- e2e src/ui/app.css` empty; no URL/fetch added to src. e2e layout sweep not run locally (no e2e or CSS change).
- Scope: 5 files, about 331 changed lines against a 300-line budget (warn band). The replay test needs about 250 lines for 5 UI journeys; it was already trimmed by sharing a mountLearn/playLesson1 helper.
