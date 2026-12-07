# Q&A — TASK-2.17 (autopilot)

## Q-1 — Custom radio look and 2 px ring test rule (user-visible)
Recommended: unselected radios get a 2px #a7aeb8 ring (--text-muted) on the page colour; selected gets a #6ea8ff ring (--chart-line) and a 24px #6ea8ff dot inside a dark gap; same in Chromium and WebKit; forced-colors falls back to native radios. Test: pixels at 0.5 and 1.5 CSS px in from all four edges of each unselected radio >= 3:1 (fails before the fix, passes after).
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts: one appended state + appended helper (additive), unlocked under its owners.
