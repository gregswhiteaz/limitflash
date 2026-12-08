# Q&A — TASK-7.16 (autopilot)

## Q-1 — Persisted format: optional `timer` field in the unfinished-deck slot
Recommended: write `timer` on every new slot; no DB version bump (stays 2), no slot schemaVersion bump (stays 1), no migration; a slot saved before this change has no `timer` and resumes with the current setting, as today. No re-pins. Side effect noted: an older app version would treat a new slot's extra key as invalid and skip resuming it (logged once) — only matters on a rollback. **Answer: auto-accepted (recommended)** — additive and reversible; flagged for user review.
