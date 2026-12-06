# Changes — TASK-4.1

## Created
- `src/core/cards/cards.ts` — port of TLH Trainer's numeric card model (`Card`, `makeCard`, `cardRank`, `cardSuit`, `formatCard`).
- `src/core/cards/cards.test.ts` — SPEC-09 unit tests.
- `src/core/deal/basic-deal.ts` — pure seeded Basic deal (`BasicCard`, `dealBasicCard`, `dealRandomBasicCard`), D-6 suit draw.
- `src/core/deal/basic-deal.test.ts` — SPEC-01..04 acceptance, SPEC-10 unit tests.
- `src/ui/BasicDrill.tsx` — Basic drill screen: heading, two text hole cards, prompt, five tier buttons, grade line.
- `src/ui/BasicDrill.test.tsx` — SPEC-05..08, SPEC-11 happy-dom acceptance tests; AC#6 text check also matches per text node (fix round 1).

## Modified
- `src/ui/routes.ts` — registers Basic drill (`basic`, `/basic`, order 2); stub import and build flag removed.
- `src/ui/app.css` — `.hole-cards`, `.tier-answers`, `#basic-prompt` layout rules.
- `src/ui/App.test.tsx` — re-pinned exact markup with the Basic drill entry (SPEC-13), 1 test / 1 assertion kept.
- `vite.config.ts` — removed the `__LIMITFLASH_E2E_STUB_ROUTES__` define (D-2).
- `playwright.config.ts` — removed the 4174 stub preview server (D-2).
- `eslint.config.js` — removed `dist-e2e-stub` ignore (D-2).
- `.gitignore` — removed `dist-e2e-stub/` (D-2).
- `.prettierignore` — removed `dist-e2e-stub` (D-2).
- `e2e/smoke.spec.ts` — test 4 re-pinned: Home's only control is the Basic drill entry (SPEC-14); 4 tests kept.
- `e2e/layout-sweep.spec.ts` — two `SWEEP_STATES` entries, `Basic drill card` and `Basic drill graded` (SPEC-15).
- `e2e/pages-base-path.spec.ts` — test 2 re-pinned to the real Basic drill journey on the production build; `STUB_URL` removed (SPEC-12); 2 tests kept.
- `tests/tooling/support/sandbox.ts` — sandbox now copies `src/core` (D-5).
- `tests/tooling/coverage.test.ts` — `APP_LINES` counts `src/ui` + `src/core`; probe sizes rescaled per spec §5; assertions unchanged (SPEC-17).
- `README.md` — Basic drill paragraph and the base-path journey sentence (SPEC-18).

## Deleted
- `src/ui/e2e-stub-routes.tsx` — TASK-2.2 stub route retired (D-2).
- `src/ui/build-flags.d.ts` — stub build flag declaration retired (D-2).

## Dependencies
- None added.
- CI run 47629963218 on e528693
- Tooling run 47629963207 on e528693
- CI run 47630357900 on 7ad34c1 (review fix r1)
