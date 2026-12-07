# Changes — TASK-5.5

- `src/core/deal/advanced-card.ts` — private `blindDefenceStory(random, before, raisers)` (one `pick` raiser, folds elsewhere); `priorActionFor` checks the random source for every non-unopened situation, then dispatches through an exhaustive `switch`; the `No prior action yet` throw is removed (D-5); doc comment names every situation; imports `EARLY_RAISERS`.
- `src/core/deal/advanced-card.blind-defence.test.ts` — acceptance: SPEC-01 to SPEC-04 (new).
- `src/core/deal/advanced-card-blind-defence-rules.test.ts` — unit: SPEC-06 to SPEC-10 (new).
- `src/ui/AdvancedDrill.blind-defence.test.tsx` — acceptance (happy-dom): SPEC-05, 50 + 50 rendered cards (new).
- `src/core/deal/advanced-card.test.ts` — Q-2 re-pin (locked by TASK-5.8, unlocked for this): title now "priorActionFor rejects a non-drillable spot, a missing random source and an empty spot list"; `BB blind-defence` without random now expects "A random source is needed for BB blind-defence"; check count unchanged.
- `src/core/deal/advanced-card-raise-rules.test.ts` — unbuilt list re-pinned to non-blind seats in blind spots (D-6), same count; title updated.
- `src/core/deal/advanced-card-reraise-rules.test.ts` — same (D-6).
- `src/core/deal/advanced-card-limpers-rules.test.ts` — same (D-6).
- `README.md` — Advanced drill paragraph adds blind-defence(-early) stories.

No new dependencies.
