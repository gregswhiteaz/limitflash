# Changes — TASK-1.18

- `tests/tooling/support/sandbox.ts` — split the copied dirs into `APP_DIRS` and exported `CONFIG_DIRS`; `runInSandbox` gains an optional 5th `dirs` parameter (default: the same 7 dirs as before).
- `tests/tooling/coverage.test.ts` — locked re-pin (spec §5): config-only sandbox (`CONFIG_DIRS`), fixed probe sizes (no `APP_LINES`), exact-figure comments; all 9 assertions kept, `Test Files  2 passed (2)` added (matched against `stripVTControlCharacters(met.output)` so CI colour codes don't break it).
- `tests/tooling/commands.test.ts` — locked re-pin (spec §5): the two `npm test` cases run in the config-only sandbox; passing `tests/probe.test.ts` probe added to the exclusion case; assert count 34 unchanged.

No new dependencies.
