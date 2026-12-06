
## BUILD (builder)
- Implemented spec section 5: card-art.ts, PlayingCard.tsx, BasicDrill.tsx, app.css, layout.ts, hole-cards.spec.ts, README.
- `npx vitest run src/ui/cards -u`: 3 passed, snapshot written.
- `npm run lint`: pass. `npm run typecheck`: pass.
- `npm test`: 1 failed | 200 passed (48 files). Failure is the locked `src/ui/BasicDrill.test.tsx:125`
  (`querySelectorAll('svg, img, canvas')` must be 0), which contradicts the spec's SVG cards.
- `npx playwright test`: 120 passed, 22 skipped (includes e2e/hole-cards.spec.ts x2 and all sweep states).
- BLOCKED: wrote `blocked.json` (SPEC-07); locked test not edited.

## FIX (blocked-1 resolved, Q-3)
- Item 1: fixed. `src/ui/BasicDrill.test.tsx:125` now asserts no `img`/`canvas` and that every `svg` has `closest('[data-card]')` (seed-labelled); no other line changed (Prettier wrapped the new assertion). Added the file to changes.md.
- `npm test`: 48 files, 201 tests passed. `npm run lint` and `tsc --noEmit` clean; Prettier clean.

## FIX (review r1)
- Item 1: fixed. Appended a negative probe to the end of the existing journey in `e2e/hole-cards.spec.ts` (no new test, no assertion removed; layout-sweep.spec.ts untouched): set 1280 x 800, setContent a page that is 300px tall below 1000px width and 900px at/above it, then assert `expectDrillCardFits(page, 'probe')` rejects with "Drill card does not fit 1280 x 800 on probe", the message does not mention 375 x 667, and the viewport is back at 1280 x 800. Deviation from the brief's HTML: its inline `style="height:300px"` overrode the media query (measured 800 = 800, no scroll), so the base height moved into the stylesheet.
- Mutation check: temporarily changed `e2e/support/layout.ts` sizes to `[DRILL_CARD_VIEWPORT]` only; `npx playwright test e2e/hole-cards.spec.ts`: 2 failed (expectDrillCardFits resolved, failure was null). Reverted (git diff empty); then 2 passed.
- `npx playwright test`: 120 passed, 22 skipped. `npm test`: 48 files, 201 passed. lint, typecheck, Prettier clean.
