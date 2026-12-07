# Q&A — TASK-7.3 (autopilot)

## Q-1 — Deck-end screen (until TASK-7.4's summary replaces it)
Recommended (a): focused h1 "Deck complete" with "20 / 20" under it; the existing "Back to Home" link is the way out; opening the drill again starts a new deck.
**Answer: auto-accepted (recommended)**

## Q-2 — Progress line position and accessibility
Recommended (a): own line directly under the drill's h1, plain text "7 / 20", margin 0, like lesson practice's "1 / 5"; not a live region (locked tests expect exactly one status; would double-announce with the grade).
**Answer: auto-accepted (recommended)**

## Q-3 — Deck record status at the end
Recommended (a): leave 'in-progress'; TASK-7.4 AC#7 sets 'finished' + endedAt with its summary. Slot left at position 20 (A-3).
**Answer: auto-accepted (recommended)**

## Locked-test re-pins (no assertion removed)
- e2e/layout-sweep.spec.ts (15 owners): 3 states appended only.
- e2e/basic-drill-seed.spec.ts [TASK-4.2]: after card 20's Continue assert heading "Deck complete", then Back to Home → Basic drill; CARD_COUNT 30, expectedCodes(), title and every assertion kept; header comment updated.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
