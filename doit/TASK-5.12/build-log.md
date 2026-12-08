# Build log — TASK-5.12

## BUILD
- Implemented the F/C/K/R listener and button attributes in `AdvancedCardView`, the inline CSS badge (Q-2, padding 8px), SPEC-01..05 acceptance tests, the "Advanced drill, keyboard only" sweep state and the README sentence.
- Fit measurement (temp Playwright spec, deleted): page = Back to Home, h1, deck progress, End deck, card; `.advanced-answers` bottom / button size, chromium and webkit identical.
  - Before: SB unopened 561 at 320 and 375 (buttons 91x44 / 109x44); BB limpers with three limpers 579 (140x44 / 168x44); BTN raise three limpers 579; answered (Raise pressed / Check pressed) 185, buttons 44 high. scrollHeight 667, no horizontal scroll.
  - After: all identical (561 / 579 / 185, every button 44 high). A first version without negative badge margins grew answered buttons to 45 px; fixed with `margin: -2px 4px -2px 0`.
  - Horizontal slack for the badge (27 px incl. margin) at 320: Raise unanswered ~7 px, Raise pressed (bold, 3px border) ~2 px; at 375: 25 / 21 px. Wider CI fonts could wrap a pressed Raise label at 320 px only (taller button, no scroll); no 320 px height check exists, and 375 keeps ~20 px.
- Commands: `npm run build` ok; `npm run format` ok; `npm run lint` 0 warnings; `npm run typecheck` ok; `npm test` 187 files / 833 tests passed, coverage 98.98% statements; `npx playwright test e2e/layout-sweep.spec.ts` (chromium + webkit, 3 viewports) 496 passed, 56 skipped (probes outside 375x667), new state 6/6 passed.
