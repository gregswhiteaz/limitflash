# Changes — TASK-1.6

- `src/core/deal/advanced-deal.ts` — created: `AdvancedCard`, `DRILLABLE_SPOTS` (CHART_SPOTS minus the five unreachable UTG/UTG+1 spots), `drawAdvancedCard(random)` (spot then hand class from one stream).
- `src/core/deal/advanced-deal.test.ts` — created: SPEC-01, SPEC-02, SPEC-03 acceptance tests and SPEC-04 unit test.
- `src/core/random/random-rules.test.ts` — modified: appended SPEC-05 test pinning `int(2 ** 31 + 1)` to TLH `nextIntUnbiased` golden values for seed 1.

No new dependencies.
- CI run 47633694608 on 2f2ccbe
