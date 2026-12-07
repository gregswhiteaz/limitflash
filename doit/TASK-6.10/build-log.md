## BUILD (TASK-6.10)
- Implemented the 500 ms tap guard in `src/ui/Feedback.tsx` (attribute + timer + `detail > 0` click check) and the `pointer-events: none` CSS rule, per spec §5.
- Added unit/acceptance tests `src/ui/Feedback.tap-guard.test.tsx` (4 tests) and `src/ui/Feedback.double-tap.test.tsx` (4 tests); both pass.
- Added `e2e/feedback-double-tap.spec.ts`: passes in chromium-375x667 and webkit-375x667.
- Fails without the fix: with `src/ui/Feedback.tsx` and `src/ui/app.css` reverted to HEAD, `npx playwright test e2e/feedback-double-tap.spec.ts --project=chromium-375x667` gave 1 failed (`expect(getByRole('status')).toBeVisible()`: element not found; the second click of the dblclick continued). Fix restored afterwards.
- `e2e/basic-drill-seed.spec.ts`: added only `test.setTimeout(60_000);` (Q-1). With the guard it now takes 27.1 s (chromium) / 28.2 s (webkit), close to the old 30 s default. lesson-tick 5.6 s / 6.7 s.
- README sentence added after "Continue, a tap anywhere on the feedback, or Enter or Space."
- Commands: `npm run format` (ok); `npm run lint` (0 warnings, prettier clean); `npm run typecheck` (ok); `npm test` → 96 files, 373 tests passed, coverage thresholds held; `npx playwright test` (full suite) → 198 passed (38.9 s), no timeouts.
