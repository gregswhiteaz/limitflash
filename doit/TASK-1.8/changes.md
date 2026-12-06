# Changes: TASK-1.8

- `src/core/grade/grade.ts` — modified: new export `gradeAdvanced(spot, hand, answer, chart?)` (REQ-006, REQ-005.3); module-private `echo` helper shared by both error messages; local `p` renamed to `pickIndex` in `gradeBasic` (no behaviour change).
- `src/core/grade/grade-advanced.test.ts` — created: acceptance tests SPEC-01 … SPEC-08 (8 tests, incl. the AC#7 property test). FIX round 1: AC#7 property test now derives the expected Correct and Acceptable answers from the cell itself instead of calling gradeAdvanced.
- `src/core/grade/grade-advanced-rules.test.ts` — created: unit tests SPEC-09, SPEC-10 (2 tests).
- `src/core/grade/grade-rules.test.ts` — modified: one new test SPEC-11 (unknown tier rejected before hand lookup).

No new dependencies.
- CI run 47641000580 on af90341
