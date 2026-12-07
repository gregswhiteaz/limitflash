# Changes — TASK-7.6

- `src/core/deck/resume.ts` — new: `ResumableDeck`, `resumableDeck` (R1 validation of the slot and its deck record, R2 rebuild, A-7 log; prior per DEV-1), `resumableOf`, `cardsLeft`.
- `src/core/deck/resume.test.ts` — new: SPEC-07 unit tests (valid Basic/Advanced rebuild, DEV-1 real BB re-raise prior, every single R1 violation, non-resumable cases without a log, arbitrary-JSON no-throw, `resumableOf`/`cardsLeft`).
- `src/core/deck/deck.ts` — `DeckCardOrigin` gains `'resumed'` (A-3).
- `src/storage/app-storage.ts` — launch load reads `decks` (`LoadedProgress.decks`); a rejected read is `unreadable` (A-2).
- `src/storage/app-storage.test.ts` — SPEC-09: the launch load includes the stored deck records.
- `src/ui/stored-progress.tsx` — `unfinished`, `noteDeck` in the context; provider prop `unfinished`.
- `src/ui/StorageGate.tsx` — validates the slot once per load and passes it to the provider.
- `src/ui/deck-run.ts` — `resume` option (no re-deal, no mount writes, A-5); `noteDeck` after each stored answer and `noteDeck(null)` at a new deck's start (D-4, Q-3).
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` — `resume` prop, passed to the screen's first deck only.
- `src/ui/ResumeDeck.tsx` — new: the `#/resume` screen (snapshot at mount; Home when nothing to resume).
- `src/ui/App.tsx` — handles `#/resume` before the route table (A-4).
- `src/ui/routes.ts` — `RESUME_HREF`.
- `src/ui/Home.tsx` — the "Resume deck" entry with "<Mode> · <n> cards left" (Q-1, R4).
- `src/ui/app.css` — `.resume-deck` (link >= 44 x 44).
- `src/ui/deck-resume.acceptance.test.tsx` — new: acceptance SPEC-01..05 (AC#1–#5).
- `src/ui/deck-drill.test.tsx` — SPEC-08: `resuming a deck`.
- `e2e/deck-resume.spec.ts` — new: SPEC-06 e2e journey.
- `e2e/layout-sweep.spec.ts` — one appended state "Home, Resume deck" (SPEC-11); no existing entry, helper or probe changed.
- `README.md` — resume paragraph (SPEC-12).

No new dependency.
