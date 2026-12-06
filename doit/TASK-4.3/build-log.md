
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
