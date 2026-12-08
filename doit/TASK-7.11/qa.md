# Q&A — TASK-7.11 (autopilot)

## Q-1 — Fold budget
Recommended: plan new-card count N before drawing (free slots, lowered only if unanswered edge hands run out); budget floor(N/5). **Answer: auto-accepted (recommended)**

## Q-2 — Edge-vs-fold draw (fairness)
Recommended: spot first; if both kinds remain and budget remains, fold when random.int(r) < b (budget left / new cards left). **Answer: auto-accepted (recommended)**

## Q-3 — Re-raise reachability
Recommended: classify over the whole spot, then keep only reRaiseHands(seat) in both lists. **Answer: auto-accepted (recommended)**

## Q-4 — Few edge hands left (Focus filters, long histories)
Recommended: fewer new cards; fill from soonest-due; folds never exceed 20%. **Answer: auto-accepted (recommended)**

## Q-5 — Literal edge rule leaves 21 spots (25 with re-raise) with no obvious folds
Recommended: keep the rule as written (REQ-026 confirmed). **Answer: auto-accepted (recommended)** — **flagged for user review** (the feature is a no-op in those spots, incl. CO/BTN unopened).

## Q-6 — Re-pins (seed constants only; every assertion kept; hidden precondition made explicit)
(a) src/ui/deck-progress.acceptance.test.tsx (TASK-7.3, locked); (b) src/ui/deck-drill.acceptance.test.tsx (TASK-7.15, locked); (c) src/ui/deck-discard.test.tsx case (e) (TASK-7.9, unlocked: click the chart-correct answer). **Answer: auto-accepted (recommended)**
