# Q&A — TASK-7.15 (autopilot)

## Q-1 — Deck record format (persisted)
Recommended (a): { schemaVersion: 1, id: 'deck-<startedAt>-<seed>', mode: 'basic'|'advanced', size: 20, startedAt, endedAt: null, status: 'in-progress' }; statuses 'in-progress'|'finished'|'discarded'. Seed-only ids rejected (clockSeed wraps every ~49.7 days → overwrite).
**Answer: auto-accepted (recommended)**

## Q-2 — Unfinished-deck slot format (persisted; TASK-7.6 resumes from it)
Recommended (a): { schemaVersion: 1, deckId, mode, cards: [{ key, cards: ['As','Ks'], prior: [{seat, kind}] }], position, retries: [] }, written at deck start and after each stored answer, replaced by the next deck.
**Answer: auto-accepted (recommended)**

## Q-3 — After the 20th card's Continue (until TASK-7.3 adds the deck end)
Recommended (a): start a new deck of the same mode at once (refreshed schedules/levels, new record, slot replaced); old record stays 'in-progress'. Drill stays endless.
**Answer: auto-accepted (recommended)**

## Q-4 — AC#4 contradicts the deck model (E07-S07 "unlocks take effect from the next deck built"; TASK-7.6 deterministic resume)
Recommended (a): refresh the session at once; the unlock applies to the next deck built in the same session (test: that deck's first card is a limpers card). AC#4 reworded to match.
**Answer: auto-accepted (recommended)** — AC#4 text updated on the task.

## Locked-test re-pins (expected values only; every assertion kept)
- e2e/basic-drill-seed.spec.ts [TASK-4.2]: expectedCodes() = deck 1 (seed clockSeed(FIXED)) + first 10 cards of deck 2 (seed clockSeed(FIXED+1), schedules after 20 answers); CARD_COUNT stays 30.
- e2e/feedback-double-tap.spec.ts [TASK-6.10]: deal1..deal3 = cards 0–2 of buildBasicDeck({size:20, schedules:new Map(), now:FIXED, seed:clockSeed(FIXED)}).
- e2e/continue-double-tap.spec.ts [TASK-6.11]: deal1..deal2 = cards 0–1 of the same deck.
- e2e/hole-cards.spec.ts [TASK-4.3]: the +735 offset becomes the smallest offset whose deck card 0 is As Kh; precondition uses buildBasicDeck(...)[0].
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
