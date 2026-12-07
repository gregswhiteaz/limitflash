# Q&A — TASK-9.5 (autopilot)

## Q-1 — Chart size, axes, labels and placement (user-visible)
Recommended: "Decks" section at the end of Progress (after Levels): totals, then "Accuracy of each of your last 30 finished decks, oldest to newest.", then an inline SVG (320×160 viewBox, full width up to 480 px), y gridlines/labels 0%/50%/100%, x caption "Oldest to newest", line and 3 px points in --tier-strong, gridlines #dfe2e6; SVG aria-hidden with a visually hidden table of the points.
**Answer: auto-accepted (recommended)**

## Q-2 — Empty-state text
Recommended: "Finish a deck to see its accuracy here."
**Answer: auto-accepted (recommended)**

## Q-3 — Totals wording
Recommended: two lines, "Cards answered: 120" and "Decks finished: 2".
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — one state inserted after the existing Progress state (additive; no existing line changed); unlocked under its owners.
