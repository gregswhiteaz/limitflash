# Q&A — TASK-5.4 (autopilot)

## Q-1 — How are limpers drawn? (randomness/fairness, D-4)
Recommended (a): limper count uniform over 1..min(3, L), limping seats uniform among earlier seats, SB limp before the BB = complete (same rule as TASK-5.3 Q-1 (a) BB re-raise limp round). Alternatives: (b) every limper set equally likely; (c) weighted to later seats; (d) SB completes half the time.
**Answer: auto-accepted (recommended)** — option (a).

## Q-2 — Re-pin one assertion in TASK-5.8's locked test (D-5)
src/core/deal/advanced-card.test.ts:123-125 expects CO limpers with no random source to throw "No prior action yet"; once limpers is built it throws "A random source is needed". Recommended: unlock under TASK-5.8 and re-pin that one assertion to BB blind-defence → "No prior action yet for BB blind-defence"; check count unchanged.
**Answer: auto-accepted (recommended)** — unlocked under TASK-5.8 with reason "TASK-5.4 Q-2"; noted on TASK-5.8.
