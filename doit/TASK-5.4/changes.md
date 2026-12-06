# Changes — TASK-5.4

- `src/core/deal/advanced-card.ts` — private `limpRound(random, before)` (1–min(3, L) limpers, SB `complete`, rest fold); `priorActionFor` limpers branch (needs a random source); `bbReRaiseStory` reuses `limpRound` with identical draws; doc comment names limpers.
- `src/core/deal/advanced-card.limpers.test.ts` — acceptance: SPEC-01, SPEC-02, SPEC-03 (new).
- `src/core/deal/advanced-card-limpers-rules.test.ts` — unit: SPEC-05 to SPEC-09 (new).
- `src/ui/AdvancedDrill.limpers.test.tsx` — acceptance (happy-dom): SPEC-04, 50 rendered limpers cards (new).
- `src/core/deal/advanced-card-raise-rules.test.ts` — unbuilt list: `CO limpers` -> `BB blind-defence-early`.
- `src/core/deal/advanced-card-reraise-rules.test.ts` — unbuilt list: `CO limpers` -> `SB blind-defence`.
- `src/core/deal/advanced-card.test.ts` — Q-2 re-pin (locked by TASK-5.8, unlocked for this): `CO limpers` assertion replaced by `BB blind-defence` -> "No prior action yet for BB blind-defence"; check count unchanged.
- `README.md` — Advanced drill paragraph mentions generated limpers stories.

No new dependencies.
