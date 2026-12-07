# Q&A — TASK-1.18 (autopilot fix story)

No ask items. AC#4 added at spec time (commands.test.ts at 164-177 s of 180 s, same cause).

## Locked-test edits (auto-accepted, recommended; nothing dropped)
- tests/tooling/coverage.test.ts (TASK-1.1): config-only sandbox, fixed probe sizes; all 9 expects kept, one added.
- tests/tooling/commands.test.ts (TASK-1.1): npm test / test:slow cases use CONFIG_DIRS; one passing probe added; 34 asserts unchanged.
