
## BUILD (builder)
- Added `practice.ts` + tests, `store-answer.ts` + tests, extracted `BasicCardView`, `LessonPractice.tsx` + tests, Learn wiring + tests, 2 additive sweep states + 1 expect line, README Lessons paragraph.
- Deviation note (SPEC-07): the "box 4 + acceptable stays in box 4" case uses JJ picked Strong instead of QQ, because QQ is not a boundary hand and no Basic pick grades it Acceptable (`gradeBasic`, `src/core/grade/grade.ts:39-50`); the record is real (built by `buildAnswerRecord`) and the behaviour checked is the same.
- `npm run format` → clean. `npm run lint` → 0 warnings, Prettier clean. `npm run typecheck` → 0 errors.
- `npm test` → Test Files 91 passed (91), Tests 358 passed (358); coverage thresholds pass (all files 99.2% stmts / 99.69% lines; new files not listed as uncovered).
- `npx playwright test --list` → Total: 210 tests in 13 files. `npx playwright test e2e/layout-sweep.spec.ts` → 142 passed, 20 skipped. `npx playwright test` → 188 passed, 22 skipped.
- SPEC-14 network grep → no matches.
