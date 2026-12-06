# Changes — TASK-4.2

- `src/core/deal/basic-deal.ts` — modified: export `BASIC_CARD_SET` (the 169 classes, same array as `HAND_CLASSES`) and use it as `dealRandomBasicCard`'s default list.
- `src/ui/BasicDrill.tsx` — modified: deal from `BASIC_CARD_SET` instead of `HAND_CLASSES` (same array, no behaviour or markup change).
- `src/core/deal/basic-card-set.test.ts` — created: SPEC-01..SPEC-05 (card set, 10,000-deal property test, 100-card reproducibility, suit-pair spread, default list).
- `e2e/basic-drill-seed.spec.ts` — created: SPEC-06, the one e2e journey (fixed page clock, 30 answered cards equal the seed's sequence, same-origin requests).
- `README.md` — modified: SPEC-09 paragraph on how Basic deals are tested and how the e2e fixes the seed.

No new dependencies.
