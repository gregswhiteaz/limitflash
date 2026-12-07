# Q&A — TASK-6.10 (autopilot)

## Q-1 — Unlock e2e/basic-drill-seed.spec.ts (TASK-4.2) to add `test.setTimeout(60_000);`
The tap guard (pointer-events off for 500 ms) makes each of its 30 Continue clicks wait ~0.9 s (Playwright hit-target retries), taking WebKit past the 30 s default. Recommended: yes — additive line, no assertion change, precedent e2e/deployed.spec.ts:7. Alternatives: shorter guard (flaky, against AC#1); detail>=2-only guard (misses iOS touch double-taps); leave it.
**Answer: auto-accepted (recommended)** — unlocked under TASK-4.2; noted there.

Cost note: the guard adds roughly 35–40 s of e2e time per browser (Continue clicks wait out the 500 ms window). Accepted as the price of a real-browser guard; no CI config change.
