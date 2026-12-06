# TASK-5.2 Q&A (autopilot: /doit auto 500)

## Q-1 How the raiser and callers are chosen (D-2)
Recommended (a): raiser drawn evenly from the seats that can raise (raise: UTG..seat before the learner; raise-and-calls: UTG..two seats before the learner); number of callers drawn evenly from 1..min(2, seats between raiser and learner); callers drawn evenly from those seats.
**Answer: auto-accepted (recommended).** Flag for user review: randomness/fairness.

## Q-2 Limpers before the raiser in a raise spot (D-3)
Recommended (a): number of limpers drawn evenly from 0..min(3, seats before the raiser); limping seats drawn evenly. Cap of 3 matches REQ-017.2.
**Answer: auto-accepted (recommended).** Flag for user review: randomness/realism.

## Orchestrator note (scope)
D-1 accepted: the app keeps dealing only unopened cards until TASK-5.7. Raise cards are shown via the card view in tests and the e2e page. The layout-fit of raise cards (longer action line) is checked when TASK-5.7 makes them reachable. The orchestrator confirms TASK-5.7 covers that, or adds an AC.
TASK-5.7 layout-fit AC added by the orchestrator (2026-12-06).
