# Build log — TASK-7.1

## BUILD
- Added `src/core/schedule/schedule.ts` per spec §5 (anchor = max(now, previous.answeredAt); 24 h days; inclusive due; sort by dueAt then key; local `echo` and plain-object/exact-keys guard).
- Tests: `schedule.test.ts` (SPEC-01..08, 8 tests), `schedule-rules.test.ts` (SPEC-09..14, 6 tests).
- `npm run format` ok; `npm run lint` ok; `npm run typecheck` ok.
- `npm test`: Test Files 87 passed (87), Tests 347 passed (347); coverage all files 99.67% lines, `schedule.ts` 100% lines.
- `npm run test:tooling`: Test Files 9 passed (9), Tests 32 passed (32) (unchanged).
- SPEC-16 diff/grep command: ok.
