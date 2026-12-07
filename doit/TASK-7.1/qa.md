# Q&A — TASK-7.1 (autopilot)

## Q-1 — Persisted schedule format (D-1)
The `schedules` IndexedDB store exists but has no value shape. Recommended (a): key `basic:<hand>` / `adv:<seat>:<situation>:<hand>`; value `{ box: 1–5, dueAt, answeredAt }` (epoch ms), exactly these keys, no per-value schema version (DB version is the schema version, as for settings). Alternatives: (b) per-value schemaVersion; (c) derive dueAt; (d) keep history. Nothing is stored yet, so this is reversible until TASK-7.15 writes schedules.
**Answer: auto-accepted (recommended)** — option (a).
