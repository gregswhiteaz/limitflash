# Changes — TASK-1.4

## Created
- `src/core/grade/grade.ts` — `GradeLevel`, `Grade` (discriminated union, only Wrong can be Major), `isBoundaryHand`, `boundaryHands`, `gradeBasic`
- `src/core/grade/grade.test.ts` — acceptance SPEC-01..SPEC-07 (golden 20-hand boundary list, 169 x 5 exhaustive property test)
- `src/core/grade/grade-rules.test.ts` — unit SPEC-08..SPEC-11 (tier-setting spots only, synthetic charts, chart parameter, errors)

## Modified
- None.

## Deleted
- None.

## New dependencies
- None.

## SPEC-12 CI (orchestrator)
- Build commit 15c7200 on doit/TASK-1.4; CI run 47621317697: success.
