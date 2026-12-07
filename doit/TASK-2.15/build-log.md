
## BUILD (2026-12-07)
- Merged the two `:root` blocks into one token block in app.css; replaced every colour literal with tokens; added body/link/control rules per spec section 5; DeckChart uses `--border`/`--chart-line`.
- Re-pins 1-2 and appends 3-4 done as the spec describes; no assertion dropped. No `doit.py unlock` run (per orchestrator).
- Wrote `src/ui/palette.acceptance.test.tsx`; generated `src/ui/__snapshots__/home.html` with `npx vitest run src/ui/palette -u`.
- First full e2e run: 12 WebKit layout-sweep failures (Chart states): a select with styled background/border collapses to 23 px in WebKit, ignoring min-height. Probed in WebKit: only an explicit `height` (or `appearance: none`, which drops the arrow) restores 44 px. Added `height: 44px` to `.chart-picker select`. Re-run green.
- `npm run lint` clean, `npm run typecheck` clean, `npm run format` run.
- `npm test`: 175 files, 779 tests passed, wall 19.4 s.
- `npm run e2e`: 488 passed, 28 skipped, 0 failed, wall 1:17.
- Scope: ~519 changed lines vs budget 420 (warn band); palette test is 248 lines (est. 190), snapshot 89 (est. 60).
