# Q&A — TASK-9.6 (autopilot)

No questions: the prototype passed offline in Chromium and WebKit with no app or service-worker fix. Assumptions A-1..A-4 in spec.md.

## Orchestrator decision
Do not edit playwright.config.ts (the comment naming the new spec): it would trigger the Tooling workflow for no functional gain (Lean CI). Budget files=2 (new e2e/offline-journey.spec.ts, README).

## Locked-test edits
None.
