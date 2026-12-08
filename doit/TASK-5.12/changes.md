# Changes — TASK-5.12

- `src/ui/AdvancedDrill.tsx` — `ANSWER_KEYS` (F/C/K/R), a document keydown listener in `AdvancedCardView` attached only while the card waits for an answer (ignores repeat, IME, Ctrl/Cmd/Alt, form-control targets; only legal answers respond), and `aria-label` / `aria-keyshortcuts` / `data-shortcut` on each answer button.
- `src/ui/app.css` — `.advanced-answers button` padding 8px; inline `::before` key badge (Basic badge style) with -2px block margins so the button height is unchanged.
- `src/ui/AdvancedDrill.keys.acceptance.test.tsx` — new: SPEC-01..05 acceptance tests.
- `e2e/layout-sweep.spec.ts` — appended one `SWEEP_STATES` entry "Advanced drill, keyboard only" (SPEC-06); no existing state changed.
- `README.md` — one sentence on the Advanced shortcuts (SPEC-07).

No new dependencies.
