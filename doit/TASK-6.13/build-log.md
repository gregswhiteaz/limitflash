## BUILD (TASK-6.13)
- Added the compact-only `@media (max-width: 559px)` highlight rule (bars + `padding: 5px 0`) in `src/ui/app.css`; README sentence updated.
- Re-pinned the TASK-6.7 sweep outline loop per spec §10; appended the "hand label clear of the marker" sweep entry (greyscale single-marker check, 320/375 Range-rect geometry for the dealt cell's `.chart-hand`/`.chart-tier`, all-169-cells loop with restore, 375 x 667 fit <= 659). Its `open` reuses the TASK-6.7 entry by name.
- Mutation checks (temporary, reverted): without the new CSS rule the new entry fails (greyscale marker check); with `padding: 0` it fails the geometry check (`.chart-hand`, `.chart-tier` on the marker at 320 px).
- `npx playwright test e2e/layout-sweep.spec.ts -g "hand label clear of the marker|tier grid|chart grid|Basic drill graded|Hand tiers practice feedback"`: 36 passed.
- `npm test`: 176 files, 786 tests passed (19.5 s wall). `npx playwright test`: 506 passed, 28 skipped (78 s wall).
- `npm run lint`, `npm run typecheck`: clean. `npm run format` run. Diff: 3 files, 144+/3-.
