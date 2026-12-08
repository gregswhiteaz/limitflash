## BUILD — TASK-7.14

- Wrote `e2e/card-speed.slow.spec.ts` (D-2 probe: capture-phase keydown → `lf-input` at `event.timeStamp`; MutationObserver until feedback shown / feedback gone with new hole cards; rAF → MessageChannel → `lf-painted`; `performance.measure`). Nearest-rank p95; bound 500 with `CI`, else 100; both bound checks are `expect.soft` so a slow run names both metrics.
- Settings step: the first version (reload until checked) failed once in Chromium — the reload aborted the in-flight deck-size write, so 50 never read back. Now each retry reloads and, if 50 is not checked, picks it again (`toPass`). 5 further runs all passed.
- CI step + `tests/tooling/card-speed-ci.test.ts`; README "Test groups".
- `npm run build`: ok. `npm run e2e:slow -- e2e/card-speed.slow.spec.ts`, two runs: Chromium Continue-to-card p95 14.4 / 13.6 ms, answer-to-feedback 33.6 / 33.2 ms; WebKit 14.0 / 14.0 ms and 18.0 / 16.0 ms; 2 passed each.
- `CI=1`: 2 passed, log shows bound 500 (Chromium 14.3 / 32.5 ms, WebKit 14.0 / 17.0 ms).
- `BOUND_MS = 1` temporarily: 2 failed, naming each metric with its p95 per browser; reverted.
- `npm run e2e:slow` (all): 4 passed. `npm run e2e`: 592 passed, 68 skipped. `npm test`: 190 files, 846 tests passed (coverage 99.6% lines). `npm run test:tooling`: 10 files, 37 tests passed. Lint, typecheck, format: clean.
