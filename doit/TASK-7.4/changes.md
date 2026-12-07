# Changes — TASK-7.4

- `src/core/deck/deck-summary.ts` — created: pure `summarizeDeck`, `medianOf`, `formatSeconds`, `spotText`, `wrongRow` (R1–R3).
- `src/core/deck/deck-summary.test.ts` — created: SPEC-10 unit tests.
- `src/ui/deck-run.ts` — modified: `answers` (session records of the deck, then this mount's own, A-1/A-2), finished record `{status: 'finished', endedAt: Date.now()}` put once on the last Continue (A-3), optional shared `chain` (D-4); identity dedupe comment.
- `src/ui/deck-view.tsx` — modified: new `DeckSummary` (renders `DeckComplete` unchanged, figures `dl`, "Another deck" / "Home" actions guarded by a ref flag for TAP_GUARD_MS (no DOM attribute), Wrong cards list).
- `src/ui/BasicDrill.tsx` — modified: `BasicDecks` wrapper with a `key` counter and a shared chain ref (D-3, D-4); the deck renders `DeckSummary` when ended.
- `src/ui/AdvancedDrill.tsx` — modified: same for `AdvancedDecks` / `AdvancedDeck`.
- `src/ui/app.css` — modified: `.deck-summary`, `.deck-actions` (44 px targets), `.wrong-cards` styles.
- `src/ui/deck-summary.acceptance.test.tsx` — created: SPEC-01..08 acceptance tests (AC#1–AC#8).
- `src/ui/deck-drill.test.tsx` — modified (unlocked): §10 expectation updates (finished first record; buttons `['Another deck']`) and the SPEC-11 unit test.
- `e2e/deck-summary.spec.ts` — created: SPEC-09 e2e journey (375 × 667 projects).
- `e2e/deck-end.spec.ts` — modified (locked, unlocked for this edit): line 73 re-pin `toHaveCount(0)` → `toHaveText(['Another deck'])` and the header comment.
- `e2e/layout-sweep.spec.ts` — modified (locked, unlocked for this edit): two appended `SWEEP_STATES` entries, their imports, the `openDeckSummaryFixture` and `expectActionsInFirstScreen` helpers. No existing entry, helper or probe changed.
- `README.md` — modified: Basic and Advanced drill paragraphs describe the summary; deck-record paragraph describes the finished record; names `e2e/deck-summary.spec.ts`.
- `doit/TASK-7.4/changes.md`, `doit/TASK-7.4/build-log.md` — work-folder records.

No new dependencies.
