# Changes — TASK-2.17

- `src/ui/app.css` — `.settings-options input[type='radio']` drawn with `appearance: none`, a 2 px `--text-muted` ring on `--bg`, and 50% radius; `:checked` adds a `--chart-line` ring and a 24 px dot (inset `--bg` gap); `@media (forced-colors: active)` falls back to `appearance: auto`. Only `var(--…)` values, so no colour literal outside `:root`.
- `e2e/layout-sweep.spec.ts` — additive only: new `SWEEP_STATES` entry "Settings, deck-size radio rings" (SPEC-01/02/03) and a `radioPixels` helper at file end. No existing line changed.

No new dependencies.
