# Changes — TASK-6.11

- `src/ui/tap-guard.ts` — created: `useTapGuard` (data-tap-guard for TAP_GUARD_MS, imported from Feedback) and `isGuardedTap` (detail > 0 inside a guarded element).
- `src/ui/BasicDrill.tsx` — modified: `BasicCardView` remembers a Continue (`continued` state, wrapped `onContinue`); tier answers moved to private `TierAnswers`, guarded on every mount after a Continue.
- `src/ui/AdvancedDrill.tsx` — modified: optional `guardAnswers` prop on `AdvancedCardView` (group ref, guard keyed on card, guarded answer click); `AdvancedDrill` sets it after its first Continue.
- `src/ui/app.css` — modified: `.tier-answers[data-tap-guard], .advanced-answers[data-tap-guard] { pointer-events: none; }`.
- `src/ui/continue-tap-guard.test.tsx` — created: SPEC-01 … SPEC-07 acceptance/unit tests (fake timers).
- `e2e/continue-double-tap.spec.ts` — created: SPEC-08 real-browser double-click on Continue (Chromium + WebKit, 375×667).
- `README.md` — modified: SPEC-10 sentence after "Enter and Space are never delayed."
- `e2e/basic-drill-seed.spec.ts` — modified (locked, Q-1 re-pin): lines 42 and 44 `.click()` → `.press('Enter')`.
- `e2e/lesson-tick.spec.ts` — modified (locked, Q-1 re-pin): line 55 `.click()` → `.press('Enter')`.
- `e2e/layout-sweep.spec.ts` — modified (locked, Q-1 re-pin): line 508 `.click()` → `.press('Enter')`.

No new dependencies. `src/ui/Feedback.tsx` unchanged.
