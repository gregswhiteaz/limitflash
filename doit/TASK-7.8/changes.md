# Changes — TASK-7.8

- `src/core/level/level.ts` — `LevelUnlock`, `levelUnlocks` (one replay reporting each unlocking answer and its levels), `levelUnlockedText`; `newestUnlockedLevel` now derived from `levelUnlocks`.
- `src/ui/Feedback.tsx` — optional `notices` prop: one `p.feedback-notice[data-part="level-unlocked"]` per notice after the reason, ids appended to Continue's `aria-describedby`.
- `src/ui/AdvancedDrill.tsx` — `AdvancedFeedback` `unlocked` prop; `AdvancedDeck` memoises `levelUnlocks` over the session's stored answers and passes the shown answer's levels to the feedback and the deck's levels to the summary.
- `src/ui/deck-view.tsx` — `DeckSummary` optional `unlocked` prop: one `p.level-unlocked` line per level between the figures and the actions.
- `src/ui/app.css` — `.feedback-notice`, `.feedback-row .feedback-notice`, `.level-unlocked` styles.
- `README.md` — Advanced drill paragraph describes the level-unlocked notice.
- `src/core/level/level-unlocks.test.ts` — new, SPEC-06 unit tests.
- `src/ui/level-unlocked.acceptance.test.tsx` — new, SPEC-01..05 acceptance tests.
- `src/ui/level-unlocked.test.tsx` — new, SPEC-07 rendering and session edge-case tests; (f) pins the summary deckId filter with a foreign-deck unlock (fix r1).
- `e2e/layout-sweep.spec.ts` — SPEC-08: `levelUnlockedText` import and two appended `SWEEP_STATES` entries (additive only).
- `doit/TASK-7.8/changes.md` — this list.
- `doit/TASK-7.8/build-log.md` — build log.

No new dependency.
