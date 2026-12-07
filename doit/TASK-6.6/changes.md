# Changes — TASK-6.6

- `src/core/reason/reason.ts` — modified: added `basicReason(hand)` ("<Tier>: <definition>." from `TIER_NAMES`/`TIER_DEFINITIONS` for `tierOf(hand)`).
- `src/ui/BasicDrill.tsx` — modified: passes `reason={basicReason(deal.hand)}` to `Feedback`.
- `src/core/reason/basic-reason.test.ts` — created: acceptance SPEC-01..SPEC-04.
- `src/core/reason/reason-rules.test.ts` — modified: unit test SPEC-05 (`basicReason throws for an unknown hand class`).
- `src/ui/BasicDrill.reason.test.tsx` — created: acceptance SPEC-06, SPEC-07 (happy-dom).
- `src/ui/BasicDrill.feedback.test.tsx` — modified (locked, unlocked under TASK-6.1): JJ test expected tier words now `['Strong', 'Premium', 'Premium']` (A-6, SPEC-08); nothing else changed.
- `e2e/layout-sweep.spec.ts` — modified (locked, additive): new state "Basic drill feedback with reason, longest", its fixture `openBasicReasonFixture` and imports (SPEC-09).
- `README.md` — modified: Basic feedback paragraph describes the reason sentence (SPEC-11).

No new dependencies.
