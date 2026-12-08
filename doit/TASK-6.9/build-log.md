## BUILD — TASK-6.9

- Added `@keyframes lf-fade-in` and a `prefers-reduced-motion: no-preference` block fading `.hole-cards > li` and
  `.feedback` over `--motion-duration: 150ms` (token kept out of `:root` for the palette test; Home snapshot unchanged).
- Added `expectOnlyDrillMotion` (computed animation/transition on every element plus `document.getAnimations()`;
  totals count delay + duration x iteration count, so an infinite animation fails instead of hanging the wait) and
  `finishAnimations` to `e2e/support/layout.ts`; axe now waits for running animations (A-3).
- Sweep: motion check in the shared loop after the origin check; the drill-flow motion test (fresh context per
  drill and motion setting, since an unfinished deck puts a discard prompt in front of the next drill); the probe.
- Sanity: with `--motion-duration: 250ms` the flow test and the 'Basic drill graded' sweep state both failed; restored.
- `npm run format`, `npm run lint` (0 warnings), `npm run typecheck` (0 errors), `npm run build`: pass.
- `npm test`: 188 files, 838 tests passed; coverage 98.99% lines (all files).
- `npx playwright test e2e/layout-sweep.spec.ts` (all 6 projects) run twice: 500 passed, 64 skipped, 0 failed each time.
- `npm run e2e`: 590 passed, 68 skipped, 0 failed.
- Diff is about 205 changed lines vs the 170 budget (warn band).
