# Changes — TASK-5.12

- `src/ui/AdvancedDrill.tsx` — `ANSWER_KEYS` (F/C/K/R), a document keydown listener in `AdvancedCardView` attached only while the card waits for an answer (ignores repeat, IME, Ctrl/Cmd/Alt, form-control targets; only legal answers respond), and `aria-label` / `aria-keyshortcuts` / `data-shortcut` on each answer button.
- `src/ui/app.css` — `.advanced-answers button` padding 8px 4px and `white-space: nowrap`; compact inline `::before` key badge (min-width 1.25em, 2px right margin, 0.8em font) with -2px block margins so the button height is unchanged and a pressed bold Raise fits one line at 320px (fix r1).
- `src/ui/AdvancedDrill.keys.acceptance.test.tsx` — new: SPEC-01..05 acceptance tests.
- `e2e/layout-sweep.spec.ts` — appended one `SWEEP_STATES` entry "Advanced drill, keyboard only" (SPEC-06), including a 320px check that every answer, forced pressed, has no overflow and equal height (fix r1); no existing state changed.
- `README.md` — one sentence on the Advanced shortcuts (SPEC-07).

No new dependencies.
