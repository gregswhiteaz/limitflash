# Q&A — TASK-3.6 (autopilot)

## Q-1 — Text of lessons 2 and 3 (spec §5 "Lesson text")
4 pages each, all ≤ 120 words, 18 action examples checked against the chart, D-4 free-text rule kept. Recommended: approve as drafted.
**Answer: auto-accepted (recommended)** — the draft is built. DoD#1 ("the user has reviewed and signed off the text") is NOT ticked: autopilot cannot sign off for the user. Listed for user review in the final report.

## Locked-test re-pins (auto-accepted, recommended)
- src/ui/Learn.test.tsx:101 and :124 (TASK-3.1): lesson list expectation becomes ['1 Hand tiers', '2 Position and seat groups', '3 Folded to you'].
- src/ui/Learn.practice.test.tsx:83-87 (TASK-3.2): the "no Start practice" fake lesson moves from lesson 3 to a fake lesson 4 "Behind limpers"; both expects unchanged.
- e2e/layout-sweep.spec.ts: 4 additive states; unlocked under its 12 owners.
**Answer: auto-accepted (recommended)**
