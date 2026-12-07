
## Build (TASK-6.12)
Implemented guardFirstCard threading Learn -> LessonPractice -> BasicCardView. Unfixed check (guard line reverted): unit 2 of 4 failed (guards card 1, answers once); e2e failed in chromium and webkit at the `status` count 0 assertion. With fix: unit 4/4, e2e new spec 2/2 (chromium 963 ms, webkit 1.5 s). Full `npm test`: 98 files, 384 tests pass. Full `npm run e2e`: 202 passed, 22 skipped, 37.9 s (38.3 s wall). lint, typecheck, format clean.
