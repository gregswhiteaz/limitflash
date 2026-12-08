# Changes — TASK-7.16

- `src/core/deck/deck-record.ts` — `UnfinishedDeck.timer?: AnswerTimer`; `unfinishedDeckOf` takes the deck's timer as a new last parameter (default `'off'`) and always writes it (D-1, Q-1).
- `src/core/deck/resume.ts` — `Resumable.timer?`; the slot parser accepts the slot keys with or without `timer`, rejects a `timer` not in `ANSWER_TIMERS` as invalid, and copies a valid one; `resumableOf` takes an optional last `timer` and copies it when given.
- `src/ui/deck-run.ts` — the deck's timer is `resume?.timer ?? settings timer`, read once at mount; passed to both slot writes and to `noteDeck(resumableOf(…))`.
- `README.md` — Settings paragraph: a deck keeps its timer to the end, also when resumed; a change applies from the next deck; a time-out gets a retry like any Wrong answer (SPEC-06).
- `src/core/deck/slot-timer.test.ts` (new) — unit test for SPEC-04.
- `src/ui/deck-timer-fixed.acceptance.test.tsx` (new) — acceptance tests for SPEC-01, SPEC-02, SPEC-03.

No new dependencies. No DB or slot schema version change.
