# Changes — TASK-9.11

- `src/core/mastery/mastery.ts` — D-1: `advancedSpot` (behind `isAdvancedCard`) accepts `mode` `'advanced'` or `'focus'`; comments updated.
- `src/core/mastery/mastery.test.ts` — re-pin (Q-2): the Focus record in the "count in no category" test is now `retry: true` (title updated); new test "a Focus answer counts in Advanced overall, its seat group and its level".
- `src/core/rank/rank.test.ts` — re-pins (Q-2): Focus noise records (TASK-9.2) and the Focus Major (TASK-9.3) are `retry: true`, comments updated; `isAdvancedCard` focus+spot is now `true`, plus a focus null-spot `false` case.
- `src/core/rank/focus-counted.acceptance.test.ts` — new acceptance tests SPEC-01, SPEC-03, SPEC-06.
- `src/ui/Progress.focus.acceptance.test.tsx` — new acceptance tests SPEC-02, SPEC-04, SPEC-05, SPEC-06 (Progress part).
- `README.md` — Progress paragraph: Focus answers count as Advanced cards in mastery and the rank; dropped "until TASK-9.11".

No new dependencies.
