# Build log: TASK-3.14

## BUILD
- Swapped "folds everywhere" for "folds outside the big blind" in `tier.ts`, `README.md` and the five re-pinned
  tests (6 literals). No assertions added, removed or loosened.
- `npm run format`: no further changes. `npm run lint`: clean. `npm run typecheck`: clean.
- `npm test`: 206 files, 904 tests passed.
- SPEC-06: `! grep -rn "folds everywhere" README.md index.html src && grep -q '"5 Trash: folds outside the big blind"' README.md` passed.
- SPEC-07: `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "Hand tiers|Chart Tiers view|longest reason"`: 60 passed.
