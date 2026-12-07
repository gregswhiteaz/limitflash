# Q&A — TASK-8.4 (autopilot)

## Q-1 — How the Tiers view opens (user-visible behaviour)
Recommended: a "Tiers" toggle button (aria-pressed), last in the .chart-picker row. Pressing it shows the Tiers view; pressing it again, or changing Seat or Situation, returns to the spot grid.
**Answer: auto-accepted (recommended)**

## Q-2 — Tier colours (new palette values)  ⚠ listed for user review
Recommended: --tier-premium #6d28d9 (white text, 7.10:1), --tier-strong #1d4ed8 (white, 6.70:1), --tier-playable #0f766e (white, 5.47:1), --tier-speculative #f2c94c (#14171c text, 11.32:1), --tier-trash #dfe2e6 (#14171c text, 13.82:1; same as --action-fold).
**Answer: auto-accepted (recommended)**

## Q-3 — Tiers view text (user-visible)
Recommended: caption "Tiers"; legend <ul class="tier-legend" aria-label="Tier legend"> with items "1 Premium: re-raises even an early raise" …; cell accessible name "AA Premium" ("…, your hand" when highlighted).
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — append one state ("Chart Tiers view"); additive only; unlocked under its owners.
