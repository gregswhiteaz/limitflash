# Q&A: TASK-2.4 (autopilot)

## Q-1: Update timing until TASK-2.10
**Answer: auto-accepted (recommended).** The worker does not call `skipWaiting`. A new deploy reaches the learner on the launch after the one that downloaded it, once every LimitFlash window has closed. An open session is never switched mid-drill. This follows TLH's model, and TASK-2.10's "Update available" + Reload builds on the waiting worker.

## Q-2: The worker URL is permanent
**Answer: auto-accepted (recommended).** The worker is `/limitflash/sw.js` and is never renamed or removed. If it is ever retired, a `sw.js` that unregisters itself is shipped at the same URL.
- Orchestrator note: both options were equally permanent, and the self-unregistering worker leaves a way back. So this is a naming commitment, not a destructive or irreversible operation in the autopilot stop-list sense. It is flagged for user review in the final report.

## Detective notes (orchestrator)
- A-1..A-6 and D-4..D-7 are accepted.
- A note was added to TASK-2.8 (CSP: `worker-src 'self'`; the CSP rewrite must happen before precache hashing).
- A note was added to TASK-2.16 (re-check Chrome's Install offer now that the worker ships; TASK-2.3 A-8).
