## BUILD (TASK-8.4)

- Added `tierNumber`/`tierGrid` (tier.ts), `TierGrid` component, `GridHead`/`RANKS` exports and the modifier-key early return in ChartGrid, the Tiers toggle + legend in Chart, tier CSS, one appended sweep state, README.
- Clip margin at 320 px (measured with Playwright on macOS): spot grid 0.94 px (Chromium) / 1.02 px (WebKit) spare for "Q4o"; with the tier grid at 9 px it would be the same hair, so `.chart-grid-tiers` uses `clamp(0.5rem, 2.4vw, 0.875rem)` (8 px at 320): 2.83 px / 2.92 px spare (~17 % of the text width), cell height 25 px.
- Mutation check: removing the modifier rule fails the AC#6 test (restored).
- `npm run format`, `npm run lint` (0 warnings, prettier clean), `npm run typecheck`: pass.
- `npm test`: 147 files, 665 tests passed; coverage 99.15 % statements / 99.75 % lines; wall 14.8 s.
- `npx playwright test`: 428 passed, 26 skipped (probe-only), wall 67 s. "Chart Tiers view" passes in all 6 projects; locked Chart states unchanged.
- Follow-up: grouped the `.tier-swatch[data-tier]` backgrounds into the matching cell rules (fewer lines). Re-ran format, lint, typecheck: pass. `npm test`: 665/665, 14.9 s. Chart sweep states (`-g Chart`): 32 passed, 4 skipped, 15.4 s.
- Scope: about 690 changed code lines vs budget 620 (warn band). The new acceptance file (277 lines) copies the helpers because test files don't import each other.
