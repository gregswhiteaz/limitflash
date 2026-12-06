## BUILD (2026-12-06)
- Added `gradeAdvanced` and the shared `echo` helper to `src/core/grade/grade.ts`; renamed `p` → `pickIndex`.
- Wrote `grade-advanced.test.ts` (8 acceptance), `grade-advanced-rules.test.ts` (2 unit), +1 test in `grade-rules.test.ts`.
- First typecheck failed (discriminated-union narrowing made `result` `never` in the property test); fixed by annotating the result as `{ grade: GradeLevel; major: boolean }`.
- AC#7 property test runtime: 25 ms (isolated run), 67 ms in full coverage run — well under 2 s, stays in the normal suite.
- `npm run format`: done. `npm run lint`: pass, 0 warnings. `npm run typecheck`: pass.
- `npm test`: Test Files 27 passed (27), Tests 117 passed (117); coverage all files 100% lines.
- `npm run test:tooling`: Test Files 6 passed (6), Tests 20 passed (20).
