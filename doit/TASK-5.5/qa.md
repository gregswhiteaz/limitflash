# Q&A — TASK-5.5 (autopilot)

## Q-1 — How is the blind-defence raiser drawn? (randomness/fairness, D-4)
Recommended (a): one uniform pick from the allowed raisers (¼ each early; ⅓ each HJ/CO/BTN for SB; ¼ each HJ/CO/BTN/SB for BB), matching TASK-5.3/5.4 Q-1 (a). Alternatives: (b) chart open-frequency weights; (c) real-game steal weights.
**Answer: auto-accepted (recommended)** — option (a).

## Q-2 — Re-pin TASK-5.8's locked assertion (D-6)
The "No prior action yet" branch becomes dead and is replaced by an exhaustive switch. Recommended: unlock src/core/deal/advanced-card.test.ts under TASK-5.8 (reason "TASK-5.5 Q-2"), keep the BB blind-defence call, expect "A random source is needed for BB blind-defence", rename the test accordingly; check count unchanged.
**Answer: auto-accepted (recommended)** — unlocked under TASK-5.8; noted on TASK-5.8.
