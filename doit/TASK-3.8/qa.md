# Q&A — TASK-3.8 (autopilot)

## Q-1 — Text of lessons 6 and 7 (spec §5)
4 pages each (79/56/95/115 and 84/64/75/101 words), 12 chart-checked examples per lesson; prose says "third bet / fourth bet / cap" because the free-text ban on "raise" also matches "re-raise". Recommended: approve as drafted.
**Answer: auto-accepted (recommended)** — DoD#1 (user sign-off) NOT ticked; listed for user review.

## Q-2 — Locked-test re-pins (no assertion or sweep state removed)
- src/ui/Learn.test.tsx :101–107, :130–136 (TASK-3.1): add '6 Re-raises', '7 Playing the blinds'.
- src/ui/Learn.advanced-practice.test.tsx :105–111 (TASK-3.6): same.
- src/ui/Learn.limpers-raise-practice.test.tsx :92–98 (TASK-3.7): same; test name kept.
- src/ui/Learn.practice.test.tsx :83–85 (TASK-3.2): fake no-practice lesson 6 → { id 'lesson-99', number 99, title 'No practice' }, button '99 No practice'.
- src/core/lesson/advanced-practice.test.ts :83–89 (TASK-3.6): same 6 → 99.
- src/core/lesson/limpers-raise-practice.test.ts :112–113 (TASK-3.7): same 6 → 99.
- e2e/layout-sweep.spec.ts (14 owners): 6 states appended only.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
