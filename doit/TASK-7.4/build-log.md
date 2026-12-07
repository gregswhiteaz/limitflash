# Build log — TASK-7.4

## BUILD

What was done:
- Core: `src/core/deck/deck-summary.ts` (figures, median, seconds formatter, spot text, Wrong rows) with unit tests.
- `useDeckRun`: `answers` (A-1/A-2), finished record on the last Continue, once per deck via a ref (A-3), optional
  shared `chain` (D-4). `DeckSummary` in `deck-view.tsx`; both drills remount their deck through a `key` counter on
  "Another deck" and share one write chain (D-3, D-4). Summary actions use `useTapGuard` (A-6). CSS for the summary.
- Tests: acceptance SPEC-01..08, SPEC-10 unit, SPEC-11 unit (in `deck-drill.test.tsx`), SPEC-09 e2e, two sweep
  states (SPEC-16), the `deck-end.spec.ts` :73 re-pin plus header comment, the two §10 expectation updates in
  `deck-drill.test.tsx`. README updated (SPEC-17).
- `src/ui/deck-progress.acceptance.test.tsx` and `e2e/basic-drill-seed.spec.ts` pass unedited.

Commands and results:
- `npx vitest run src/ui/deck-summary.acceptance.test.tsx` — 8 passed.
- `npx vitest run src/ui/deck-drill.test.tsx` — 10 passed.
- `npx vitest run src/core/deck/deck-summary.test.ts` — 11 passed.
- `npm test` — 123 files, 486 tests passed; coverage all files 99.14% stmts / 99.77% lines.
- `npm run lint` — clean (eslint 0 warnings, prettier clean). `npm run typecheck` — clean.
- `npx playwright test e2e/deck-summary.spec.ts e2e/deck-end.spec.ts e2e/basic-drill-seed.spec.ts e2e/layout-sweep.spec.ts` — 280 passed, 20 skipped.
- `npx vitest run tests/readme.test.ts` — 3 passed.
- `npm run e2e` (full) — 344 passed, 22 skipped, 49.9 s (wall 51 s).
- `npm run format` — run.

Note: the locked 7.3 test "continuing after the 20th card…" compares `innerHTML` before and after key presses on the
end screen. The summary's actions carry `data-tap-guard` for 500 ms after mount, so that comparison would differ
only if the test's few store reads and `settle()` straddled the 500 ms mark. It passes; noted as a theoretical
timing sensitivity.

## FIX round 1

- 1 [MAJOR] tap-guard attribute flakes locked innerHTML test: fixed. `DeckSummary` now holds a `useRef(true)` flag cleared by a TAP_GUARD_MS (500 ms) timer in a `useEffect`; both handlers ignore clicks with `detail > 0` while it is set, keyboard (detail 0) passes. Removed `useTapGuard`/`isGuardedTap` use from deck-view.tsx and the `.deck-actions[data-tap-guard]` CSS rule. A-6 stays covered by the SPEC-11 test in `src/ui/deck-drill.test.tsx` (double click on last Continue, then a detail-1 click on "Another deck" is ignored, detail-0 works); no test asserted the attribute on `.deck-actions`.
- Orchestrator MINORs: renamed the shadowing `ended` const in deck-run.ts to `finishedRecord`; added a one-line comment on the identity dedupe in `answers`.
- Commands: `npm run format`, `npm run typecheck` (clean), `npm run lint` (clean), `npm test` 123 files / 486 tests passed, `npm run e2e` 344 passed, 22 skipped.
