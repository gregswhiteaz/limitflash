# Build log — TASK-6.11

## BUILD

- Added `src/ui/tap-guard.ts` (`useTapGuard`, `isGuardedTap`), guarded Basic tier answers (`TierAnswers` in `BasicDrill.tsx`) and Advanced answers (`guardAnswers` prop) after a Continue, CSS rule, README sentence, Q-1 re-pins (4 lines, `.click()` → `.press('Enter')`, no assertion changes).
- Red check against unfixed code (`BasicDrill.tsx`, `AdvancedDrill.tsx`, `app.css` temporarily restored from HEAD; git stash is hook-blocked for the builder):
  - `npx playwright test e2e/continue-double-tap.spec.ts`: 2 failed (Chromium and WebKit), `expect(getByRole('status')).toHaveCount(0)` received 1 — the second click answered the next card.
  - `npx vitest run src/ui/continue-tap-guard.test.tsx`: 5 failed, 2 passed (the keyboard and first-card tests pass by design on the old code).
- After the fix:
  - `npm run lint`: 0 problems. `npm run typecheck`: pass. `npm run format`: clean.
  - `npm test`: 97 files, 380 tests passed; coverage thresholds held.
  - `git diff --exit-code baf943d -- src/ui/Feedback.tsx`: no diff.
  - `npx playwright test` (full suite): 200 passed, 22 skipped (slow opt-in), 0 failed. Wall time 37.7 s (TASK-6.10: 38.9 s).
- Per-spec e2e times (Chromium / WebKit):
  - basic-drill-seed: 0.85 s / 1.7 s (TASK-6.10: 26.9 s / 28.3 s)
  - lesson-tick: 5.4 s / 7.5 s (TASK-6.10 baseline 5.6 s / 6.7 s)
  - layout-sweep "Learn, lesson 1 completed": 5.0 s / 6.2 s (375×667), 5.2 s / 5.6 s (390×844), 5.1 s / 5.6 s (1280×800)
  - continue-double-tap (new): 2.1 s / 2.8 s
