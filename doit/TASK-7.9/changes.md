# Changes — TASK-7.9

- `src/ui/DiscardDeck.tsx` — new: `DiscardGate` (reads `unfinished` once at screen open; Yes discards on the shared chain, No goes to `#/`) and its `DiscardQuestion` view (focused h1, detail line, tap-guarded "No, keep it" / "Yes, discard it").
- `src/ui/deck-run.ts` — `discardDeck(store, record, chain)`: stores the record `discarded` with `endedAt` on the screen's write chain, errors logged by `logDeckError`.
- `src/core/deck/resume.ts` — `unfinishedDeckText(deck)`: the "<Mode> · <n> cards left" words shared by Home and the question.
- `src/ui/Home.tsx` — Resume deck detail uses `unfinishedDeckText` (output unchanged).
- `src/ui/BasicDrill.tsx` — `BasicDecks` wraps the deck in `DiscardGate`; `BasicDeck` `guardFirst` prop → `BasicCardView guardFirstCard`.
- `src/ui/AdvancedDrill.tsx` — `AdvancedDecks` wraps the deck in `DiscardGate`; `AdvancedDeck` `guardFirst` prop seeds the `continued` answer guard.
- `src/ui/app.css` — `.discard-actions[data-tap-guard]` pointer-events guard.
- `README.md` — the unfinished-deck paragraph describes the discard question.
- `src/ui/deck-discard.acceptance.test.tsx` — new, SPEC-01..06 acceptance tests.
- `src/ui/deck-discard.test.tsx` — new, SPEC-07 gate edge cases.
- `src/core/deck/resume.test.ts` — SPEC-08 `unfinishedDeckText` case.
- `e2e/layout-sweep.spec.ts` — SPEC-10: one appended `SWEEP_STATES` entry (additive only).
- `e2e/drills-without-lessons.spec.ts` — SPEC-09 re-pin: one "Yes, discard it" step (locked, unlocked for this step).
- `src/ui/deck-drill.acceptance.test.tsx` — SPEC-09 re-pin: one "Yes, discard it" step (locked, unlocked for this step).
- `src/ui/deck-retry.acceptance.test.tsx` — SPEC-09 re-pin: one "Yes, discard it" step (locked, unlocked for this step).
- `src/ui/deck-drill.test.tsx` — SPEC-09 re-pins: two "Yes, discard it" steps and the "(Q-3)" comment updated.
- `doit/TASK-7.9/changes.md` — this list.
- `doit/TASK-7.9/build-log.md` — build log.

No new dependency.
