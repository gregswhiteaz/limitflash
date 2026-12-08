## BUILD (2026-12-07)
- Added `src/core/focus/focus-filter.ts` (+ tests), `src/ui/FocusDrill.tsx` (+ acceptance tests), the `focus` route, `.focus-options` CSS, one sweep entry "Focus drill chooser", and a README paragraph.
- Applied re-pins Q-2..Q-10 and the two unlocked tests exactly per spec §10; no assertion dropped; home.html hand-edited (one `<li>` inserted).
- `npm test`: 178 files, 791 tests passed; coverage all files 99.21% statements / 99.73% lines.
- `npm run lint`: 0 problems; `npm run typecheck`: clean; `npm run format` run.
- `npm run build && npx playwright test`: 524 passed, 28 skipped (full e2e, incl. smoke and sweep).
- Fit: the chooser's last fieldset bottom at 375 × 667 measured 490.875 px (chromium and webkit), limit 659 (local target ≤ 625). Measured by temporarily setting the limit to 0 and reading Playwright's "Received" value; the limit was restored to 659 right after.
- Scope: ~358 changed lines vs budget 330 (warn band); 19 files vs budget 19.
