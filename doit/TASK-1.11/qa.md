# Q&A — TASK-1.11 (autopilot)

The orchestrator decided both ask items in autopilot by taking the Recommended option. The user did not answer them.

## Q-1 Separator between percentage and Acceptable count
**Answer: auto-accepted (recommended)**: `"95.0% (1 Acceptable)"`. This matches the `"UTG+1 (Early)"` style.

## Q-2 Joined text with zero answered cards
**Answer: auto-accepted (recommended)**: `"— (0 Acceptable)"`. `formatPercent` alone still returns "—", so AC#4 and AC#5 both hold.

## Detective notes (orchestrator)
- A-1..A-8 are accepted.
- A note has been added to TASK-1.9: name its answer-record fields `grade` and `timedOut`, so records feed `accuracyOf` without conversion (A-2).
