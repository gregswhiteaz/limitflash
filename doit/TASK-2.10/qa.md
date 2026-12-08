# Q&A — TASK-2.10 (autopilot)

## Q-1 — How the new version takes over (user-visible, security-relevant)
Recommended (a): the new worker waits until the learner picks Reload on Home; Reload posts `{ type: 'SKIP_WAITING' }` to the waiting worker, which calls `skipWaiting()` for that exact message only; only the asking tab reloads, once; other tabs (maybe mid-deck) are never reloaded. **Answer: auto-accepted (recommended)**

## Q-2 — TASK-2.4's assertion `expect(SOURCE).not.toContain('skipWaiting')` (src/pwa/service-worker.test.ts:95, not locked)
Recommended: replace with exactly one `skipWaiting(` call; keep the three "not called on install/activate" assertions; add a message test proving only `{ type: 'SKIP_WAITING' }` triggers it. **Answer: auto-accepted (recommended)**

## Q-3 — Notice placement and lifetime (user-visible UX)
Recommended: directly under the "LimitFlash" heading, a bordered box with "Update available" and a Reload button; no dismiss; stays until Reload or the next launch. **Answer: auto-accepted (recommended)**
