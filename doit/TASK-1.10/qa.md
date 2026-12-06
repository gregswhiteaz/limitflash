# Q&A — TASK-1.10 (autopilot)

## Q-1 Seat group id values (persisted later by TASK-7.12 / TASK-9.1)
**Answer: auto-accepted (recommended)**. The orchestrator took the recommended option in autopilot; the user did not answer.
- Ids are lower-case: `'early' | 'middle' | 'late' | 'blinds'`.
- Display text lives in `SEAT_GROUP_NAMES`, matching `Tier` and `Answer`.

## Detective notes (orchestrator)
- **Diff base moved.** The branch was created at a2cdf8d before autopilot paused for the TASK-1.14 fix. It has been fast-forwarded to main, and state.json `base_commit` is now d9e7b33. Every spec reference to a2cdf8d (e.g. the SPEC-05 diff command) must use d9e7b33. Re-run the dry runs against d9e7b33.
- **Counts.** `npm test` stays 21 files / 94 tests before the build; TASK-1.14 changed only CI, tooling tests and README. Tooling is now 20, from the runner summary.
- **A-1..A-4** are accepted.
