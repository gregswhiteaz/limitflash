# Q&A — TASK-1.6 (autopilot)

The orchestrator decided the ask item in autopilot by taking the Recommended option. The user did not answer it.

## Q-1 (D-2) How an Advanced card's hand class is drawn until TASK-7.11
**Answer: auto-accepted (recommended).**
- Draw uniform over the 169 hand classes with `random.pick(HAND_CLASSES)`, the same as the Basic deal (TASK-4.1 D-1).
- TASK-7.11 owns REQ-026: favouring hands near the decision edge, and the 20% cap on obvious folds.

## Detective notes (orchestrator)
- The expected tooling count is 19 tests, from the runner summary. The spec's "27" comes from `vitest list`, which also lists sandbox probe entries, as already seen in TASK-2.2. Use 19.
- A-6 is accepted: AC#4 goes in `random-rules.test.ts`, which is unlocked, with literal expected values.
