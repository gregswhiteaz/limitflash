## BUILD (TASK-3.12)
- `isCounted` now returns false for retry-flagged and lesson records; `countedAnswers` inherits it.
- Re-pinned `counted-answers.test.ts` per spec §10; added `src/storage/lesson-counted.acceptance.test.ts` (4 tests, SPEC-01..04); README sentence.
- `npm run format` ok; `npm run lint` ok (0 warnings, Prettier clean); `npm run typecheck` ok.
- `npm test`: 129 files, 516 tests passed; coverage all files 99.11% statements / 99.7% lines.
- `npm run e2e` (smoke only, no e2e changes): 352 passed, 22 skipped.
