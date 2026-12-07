# Changes — TASK-6.10

- `src/ui/Feedback.tsx` — modified: exported `TAP_GUARD_MS = 500`; section ref; `useLayoutEffect` sets `data-tap-guard` on mount and a timer removes it after 500 ms (cleared on unmount); section click handler ignores clicks with `detail >= 1` while the attribute is set; `onContinue` doc comment and section comment updated.
- `src/ui/app.css` — modified: `.feedback[data-tap-guard] { pointer-events: none; }` so real taps during the guard pass through.
- `src/ui/Feedback.tap-guard.test.tsx` — created: SPEC-01, SPEC-04, SPEC-05, SPEC-06 (Feedback-level, fake timers).
- `src/ui/Feedback.double-tap.test.tsx` — created: SPEC-02, SPEC-03, SPEC-07, SPEC-08 (Basic drill, Advanced drill, lesson practice, taps outside).
- `e2e/feedback-double-tap.spec.ts` — created: SPEC-09 real-browser double-click on a Basic answer.
- `e2e/basic-drill-seed.spec.ts` — modified (locked, unlocked by Q-1/D-3): one added line `test.setTimeout(60_000);` (SPEC-10).
- `README.md` — modified: one sentence on the tap guard in the Basic feedback paragraph (SPEC-11).

No new dependencies.
