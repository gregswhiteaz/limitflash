## BUILD (TASK-6.13)
- Added the compact-only `@media (max-width: 559px)` highlight rule (bars + `padding: 5px 0`) in `src/ui/app.css`; README sentence updated.
- Re-pinned the TASK-6.7 sweep outline loop per spec §10; appended the "hand label clear of the marker" sweep entry (greyscale single-marker check, 320/375 Range-rect geometry for the dealt cell's `.chart-hand`/`.chart-tier`, all-169-cells loop with restore, 375 x 667 fit <= 659). Its `open` reuses the TASK-6.7 entry by name.
- Mutation checks (temporary, reverted): without the new CSS rule the new entry fails (greyscale marker check); with `padding: 0` it fails the geometry check (`.chart-hand`, `.chart-tier` on the marker at 320 px).
- `npx playwright test e2e/layout-sweep.spec.ts -g "hand label clear of the marker|tier grid|chart grid|Basic drill graded|Hand tiers practice feedback"`: 36 passed.
- `npm test`: 176 files, 786 tests passed (19.5 s wall). `npx playwright test`: 506 passed, 28 skipped (78 s wall).
- `npm run lint`, `npm run typecheck`: clean. `npm run format` run. Diff: 3 files, 144+/3-.

## FIX (F-1, CI fit)
- F-1: fixed. `src/ui/app.css`, in the existing max-width 559px block: `.feedback` gap 8 to 6 px when the compact tier grid follows it, compact grid `margin-top` 4 to 0, and compact caption `margin-bottom` 2 to 0 with `line-height: 16px` (18 to 16). That takes back 14 px against the marked row's +10. The marker (padding 5px, bars) is unchanged. Local bottom of the tallest Basic feedback at 375x667 is 622.375 in Chromium and WebKit (was 636.375). Smallest clearance between a label and the bars across all 169 cells is 1.5 px in Chromium and 1.79 px in WebKit, at both 320 and 375. Smallest side clearance is 1.9 px. Measured with temporary logging that was then removed. `e2e/layout-sweep.spec.ts` ends up unchanged.
- `npm test`: 176 files, 786 tests passed. `npm run e2e`: 506 passed, 28 skipped. `npm run format`, lint and typecheck are clean.
