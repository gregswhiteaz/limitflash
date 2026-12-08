# Q&A — TASK-6.14 (autopilot)

## Q-1 — Dealt-cell marker from 560 px on Basic and on Advanced (user-visible; re-pins locked sweep checks)
Recommended (B): Basic uses the two 3px bars at every width (move the rule out of the below-560 media query); Advanced keeps the ring and adds padding 5px 0 plus the TASK-6.13 F-1 space savings at every width. Re-pins the TASK-6.7 entry (:1979-1992) and TASK-6.13 entry (:2376-2387) from-560 ring expectation to the bars expectation; no assertion dropped. Advanced sweep, AdvancedDrill.chart.acceptance and palette.acceptance unchanged.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts: two re-pins (owners TASK-6.7, TASK-6.13) + two appended entries + one helper; unlocked under its owners.
