# Changes — TASK-3.12

- `src/core/record/counted-answers.ts` — `isCounted` also drops `mode === 'lesson'` records; input type widened to optional `mode` (A-1); doc comments updated.
- `src/core/record/counted-answers.test.ts` — re-pinned for the lesson rule: MIX counts `[1, 3, 6]`, new lesson check, SPEC-05 `isCounted` cases; no assertion dropped.
- `src/storage/lesson-counted.acceptance.test.ts` — new acceptance tests for AC#1–#4 (SPEC-01..04).
- `README.md` — one sentence: lesson practice answers are left out of counted figures but still move the review schedule.

No new dependency.
