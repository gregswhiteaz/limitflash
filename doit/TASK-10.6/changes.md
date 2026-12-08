# Changes — TASK-10.6

- `src/core/focus/focus-filter.ts` — `FocusLevelState`, `focusLevelState` (open / locked / no-spots; "No spots" counts every level as unlocked so it wins over locked) and `emptyFocusCombinations` (computed from `DRILLABLE_SPOTS`).
- `src/core/focus/focus-filter.test.ts` — SPEC-08 unit test for `focusLevelState`.
- `src/core/focus/focus-empty.acceptance.test.ts` (new) — SPEC-07: empty combinations equal the zero-spot pairs counted from `DRILLABLE_SPOTS`.
- `src/ui/FocusDrill.tsx` — Level radios disabled when not open; per-option "No spots" note (`focus-no-spots-<level>`) and one shared locked note (`focus-locked-note`), each tied with `aria-describedby`.
- `src/ui/app.css` — `.focus-option`, `.focus-note`, `.focus-locked-note`, disabled radio look (dashed ring, muted label).
- `src/ui/FocusDrill.disabled.acceptance.test.tsx` (new) — SPEC-01 to SPEC-06.
- `src/ui/FocusDrill.acceptance.test.tsx` — locked TASK-10.7 test re-pinned: line 141 (Q-3, levels 2–6 disabled) and lines 152-154 (Q-4, Late + Level 1).
- `src/ui/FocusDrill.drill.acceptance.test.tsx` — locked TASK-10.1 test re-pinned at lines 105-109 (Q-3: Level 2 disabled, click ignored, Any stays checked, Start enabled, chooser still shown).
- `e2e/layout-sweep.spec.ts` — one additive `SWEEP_STATES` entry "Focus drill chooser, Blinds with levels 1 and 2 unlocked" (SPEC-09); existing entries unchanged.
- `README.md` — Focus drill paragraph describes locked and "No spots" choices (SPEC-11).

No new dependencies.
