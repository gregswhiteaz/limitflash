# Q&A — TASK-6.6 (autopilot)

No user-text questions (template and strings fixed by ACs / REQ-004.8).

## Q-1 — Re-pin one assertion in TASK-6.1's locked BasicDrill.feedback.test.tsx (A-6)
The JJ test expects tier words ['Strong','Premium']; with the reason "Premium: re-raises even an early raise." it becomes ['Strong','Premium','Premium']. Still proves no third tier and no "also OK". Recommended: unlock under TASK-6.1 and re-pin.
**Answer: auto-accepted (recommended)** — unlocked under TASK-6.1; noted there. e2e/layout-sweep.spec.ts unlocked under its 10 owners for one additive state.
