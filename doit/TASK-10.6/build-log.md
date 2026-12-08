
## BUILD (builder)
- Added `focusLevelState` / `emptyFocusCombinations` to focus-filter; FocusDrill disables non-open Level radios with "No spots" per option and one shared locked note ("Locked levels unlock in order at 90% accuracy."), linked via `aria-describedby` (Q-1). A checked level that becomes "No spots" stays checked, Start disabled (Q-2).
- Re-pinned locked tests per Q-3 / Q-4 (no assertion weakened; the disabled-Start case lives in SPEC-04). One sweep entry appended.
- Layout at 375 × 667 fresh install (chromium and webkit, measured): Start bottom 568 px (limit 625, ~57 px headroom for CI's 15–31 px), Level fieldset bottom 508 px (limit 659). The locked note uses 0.875rem / 1.25 line-height to keep the headroom (first try at body size gave 595 px). All radios 44 × 44.
- `npm test`: 204 files, 896 tests passed; lines 99.62%, focus-filter.ts 100% lines.
- `npm run lint`: 0 warnings, Prettier clean. `npm run typecheck`: clean. `npm run format` run.
- `npm run build`: ok. `npx playwright test e2e/layout-sweep.spec.ts -g "Focus drill chooser"`: 18 passed (3 states × 6 projects). `npx playwright test e2e/drills-without-lessons.spec.ts`: 4 passed.
