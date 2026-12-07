# Q&A — TASK-6.4 (autopilot)

## Q-1 — Feedback layout with the grid (user-visible layout)
Recommended: after answering, hide hole cards and action line, keep the answer row with the pick marked, show a compact grid (letters only, 14 px rows; hand named by caption + rank headers + outline) under the feedback; a tap on the grid does not continue. Tallest state 643/667 (Chromium and WebKit); no existing test needs a re-pin.
**Answer: auto-accepted (recommended)**

## Q-2 — Screen-reader text of the highlighted cell
Recommended: the cell's usual text plus ", your hand" (e.g. "AKs Raise, your hand"), with a 3 px dark outline.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — append one state to SWEEP_STATES; additive only; unlocked under its owners.
