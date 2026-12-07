## BUILD (TASK-2.17)

- Added the "Settings, deck-size radio rings" sweep state and the `radioPixels` helper first. Red before the CSS, in all 6 projects:
  Chromium ring 4.85×4 / 1.79×4, WebKit 6.73, 6.07, 6.07, 6.73 / 1.18, 6.81, 6.81, 1.18 (the 1.5 px samples fail, as the spec says).
- Then the D-1 CSS in `src/ui/app.css`, exactly as spec §5. The new state passes in all 6 projects.
- Deviation in the helper (the behaviour is unchanged): the spec says to sample from the edges of a `locator.screenshot()` image. Both
  browsers put the radios at y = 166.875, so the element clip starts a fraction of a px above the ring, and the
  outer top sample read the page colour (1.00) even with the fix in place. The helper now takes `page.screenshot()` with
  a whole-CSS-px clip around the bounding box and places the 0.5/1.5 px samples from the box's real edges. It still
  takes 8 ring samples and 1 centre sample, with DPR scaling and WCAG 2.x contrast rounded to 2 dp. Signature unchanged.
- `npm run format`: clean. `npm run lint`: clean. `npm run typecheck`: clean.
- `npm test`: 175 files, 779 tests passed. Wall time 19.4 s.
- `npx playwright test` (full e2e): 494 passed, 28 skipped. Wall time 75.0 s (Playwright 1.2 m).
- `git diff main -- e2e/layout-sweep.spec.ts | grep -c '^-[^-]'` = 0. Diff is 128 added lines across 2 files (budget 80, warn level; the fail level is 160).
