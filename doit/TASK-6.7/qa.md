# Q&A — TASK-6.7 (autopilot)

## Q-1 — Making room for the 169-cell tier grid in Basic feedback (user-visible layout)  ⚠ listed for user review
Recommended (A): hide the hole cards once answered (hidden, as TASK-6.4); compact TierGrid below Continue — under 560 px wide each cell stacks hand over tier number in 8 px text/8 px lines; from 560 px "AKo 1" on one line in 12 px with 13 px rows; "Tiers" caption kept. Tallest Basic state 626/667 at 375×667 (33 px to the 659 spare line).
**Answer: auto-accepted (recommended)** — extends the 8 px legibility flag (TASK-8.4 J-1-01) to Basic feedback.

## Locked-test edits
- src/ui/BasicDrill.feedback.test.tsx (owners TASK-6.1, TASK-6.6): "JJ picked Strong is Acceptable…" counts tier words in a clone of the page with its table removed (the grid adds 169 tier names); "also OK" check stays on the whole page. Same assertions, re-pinned.
- e2e/layout-sweep.spec.ts: one state appended; additive only.
