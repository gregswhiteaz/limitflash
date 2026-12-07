# Q&A — TASK-7.8 (autopilot)

## Q-1 — Where and how the level-unlocked notice shows (user-visible UX)
Recommended: feedback — a bold line under the reason (end of feedback), included in Continue's description; summary — one bold line per level under the figures, above "Another deck"/"Home". Text "Level <n> unlocked: <raw situation ids, comma-joined>". Measured fit at 375×667 with the tallest Advanced feedback: ends at 613 px.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — append two states + one import; additive only; unlocked under its owners.
