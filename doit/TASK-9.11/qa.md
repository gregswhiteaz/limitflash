# Q&A — TASK-9.11 (autopilot)

## Q-1 — Stored Focus answers count from the next load (user-visible numbers may change)
Recommended: yes, all stored Focus answers count; no migration, no notice (REQ-020.4 has no cutoff). **Answer: auto-accepted (recommended)**

## Q-2 — Re-pins of unlocked unit tests (TASK-9.1 mastery.test.ts:143; TASK-9.2 rank.test.ts:146, :280; TASK-9.3 rank.test.ts:239)
Recommended: no assertion dropped — mark the Focus noise records retry: true; flip :280 to true and add a focus-with-null-spot false case; add one Focus-counts mastery test. **Answer: auto-accepted (recommended)**
