# Changes — TASK-10.7

## Created
- `src/core/focus/focus-filter.ts` — pure `FocusFilter` type, `FOCUS_GROUPS`, `FOCUS_LEVELS`, `DEFAULT_FOCUS_FILTER`, `focusGroupLabel`, `focusLevelLabel` (SPEC-04).
- `src/core/focus/focus-filter.test.ts` — unit tests for the lists, default and labels (SPEC-04).
- `src/ui/FocusDrill.tsx` — the Focus drill chooser screen: Seat group and Level radios, defaults on every open (SPEC-01..03).
- `src/ui/FocusDrill.acceptance.test.tsx` — happy-dom acceptance tests for SPEC-01, SPEC-02, SPEC-03.

## Modified
- `src/ui/routes.ts` — registers `{ id: 'focus', label: 'Focus drill', path: '/focus', order: 4 }`.
- `src/ui/app.css` — `.focus-options` wrapping rows so the chooser fits 375 × 667.
- `e2e/layout-sweep.spec.ts` — one additive `SWEEP_STATES` entry "Focus drill chooser" (SPEC-05).
- `README.md` — Focus drill paragraph under "Screens and the layout sweep" (SPEC-07).
- `e2e/smoke.spec.ts` — Q-2 re-pin: 7 Home controls, Focus drill after Advanced drill.
- `src/ui/AdvancedDrill.test.tsx` — Q-3 re-pin: Focus drill entry inserted; the now-duplicate focus stub filter selects nothing.
- `src/ui/BasicDrill.test.tsx` — Q-4 re-pin: Focus drill entry and focus route inserted.
- `src/ui/Chart.acceptance.test.tsx` — Q-5 re-pin: Focus drill entry inserted.
- `src/ui/deck-resume.acceptance.test.tsx` — Q-6 re-pin: Focus drill label inserted.
- `src/ui/Learn.test.tsx` — Q-7 re-pin: Focus drill entry inserted in both Home lists.
- `src/ui/Progress.acceptance.test.tsx` — Q-8 re-pin: focus stub filter selects nothing; Focus drill label inserted.
- `src/ui/Settings.acceptance.test.tsx` — Q-9 re-pin: Focus drill entry inserted.
- `src/ui/__snapshots__/home.html` — Q-10 re-pin: Focus drill `<li>` hand-inserted after Advanced drill (no `-u`).
- `src/ui/App.test.tsx` — unlocked: Focus drill `<li>` and title text.
- `src/ui/deck-drill.test.tsx` — unlocked: Home link count 6 → 7.

No new dependencies.
