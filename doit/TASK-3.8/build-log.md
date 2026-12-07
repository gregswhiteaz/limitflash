## BUILD (TASK-3.8)
- Added lessons 6 and 7 as data (spec §5 text verbatim), two `LESSON_PRACTICE_SITUATIONS` entries, 3 test-only lesson fixtures.
- Wrote SPEC-01..09 tests at the named paths; applied the Q-2 re-pins exactly (Prettier wrapped the two `lesson99` objects onto several lines); appended 6 sweep states.
- README Lessons section updated.
- `npm run format`, `npm run lint` (0 warnings), `npm run typecheck`: clean.
- `npm test`: 110 files, 412 tests passed; coverage lines 99.72 %, statements 99.05 %.
- `npx playwright test e2e/lesson-blinds.spec.ts e2e/layout-sweep.spec.ts -g "blinds|Re-raises"`: 38 passed.
- Full e2e `npx playwright test`: 298 passed, 22 skipped, 45.5 s reported (47 s wall).
