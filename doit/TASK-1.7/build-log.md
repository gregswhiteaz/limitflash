## BUILD — TASK-1.7
- Created `src/core/answer/answer.ts` per spec §5 (two precomputed legal-answer arrays; `nothingOwed` = BB limpers; alternative collapsed when equal to answer).
- Created `answer.test.ts` (5 acceptance tests, SPEC-01..05) and `answer-rules.test.ts` (3 unit tests, SPEC-06..08), plain `it` with loops.
- `npm run format`: ok. `npm run lint`: 0 warnings, Prettier clean. `npm run typecheck`: ok.
- `npm test`: Test Files 21 passed (21), Tests 94 passed (94); coverage All files 100% lines.
- `npm run test:tooling`: Test Files 6 passed (6), Tests 19 passed (19).
