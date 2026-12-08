# Changes — TASK-7.14

- `e2e/card-speed.slow.spec.ts` — new: plays a 50-card Basic deck from the keyboard in Chromium and WebKit, times each answer-to-feedback and Continue-to-card span from the keydown to the first painted frame (Performance marks, page-side probe), logs both p95 values and fails above 100 ms (500 ms with `CI`); checks only the app's origin is requested (SPEC-01, 02, 03, 05).
- `.github/workflows/ci.yml` — last step of the `e2e` job runs `npm run e2e:slow -- e2e/card-speed.slow.spec.ts` on a push to main only (SPEC-04, D-1).
- `tests/tooling/card-speed-ci.test.ts` — new: asserts that step, its `if:`, its position after `npm run e2e`, and that no other job runs `e2e:slow` (SPEC-04).
- `README.md` — "Test groups": CI runs the card-speed spec on a push to main with a 500 ms p95 bound; what `npm run e2e:slow` reports (SPEC-06).
- `doit/TASK-7.14/changes.md`, `doit/TASK-7.14/build-log.md` — build records.

No new dependencies. No change under `src/`.
