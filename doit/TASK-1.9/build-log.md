## BUILD (TASK-1.9)
- Added `FULL_RING_CHART_VERSION` to `src/core/chart/full-ring.ts`; created `src/core/record/answer-record.ts` per spec §5 (check order 1–8, exact error messages, 20-char echo copied from grade.ts).
- Wrote `answer-record.test.ts` (SPEC-01..06) and `answer-record-rules.test.ts` (SPEC-07..09; 845 Basic + 23,660 Advanced cases, plus focus/lesson for each spot's first hand).
- The spec's doc comment for `answeredAt` ("e.g. Date.now() in the caller") would trip SPEC-11's grep for `Date\.now`; reworded to "read from the clock by the caller".
- First lint run flagged two non-null assertions in the rules test; replaced the lookup map with a direct `dealBasicCard(createRandom(1), hand)` call. (test:tooling failed only because of that lint error; green after.)
- Commands: `npm run format`; `npm run lint` clean; `npm run typecheck` clean; `npm test` → Test Files 29 passed (29), Tests 126 passed (126), `answer-record.ts` 100% lines (98.11% branches); `npm run test:tooling` → Test Files 6 passed (6), Tests 20 passed (20); SPEC-11 grep over `src/core/record` finds nothing.
