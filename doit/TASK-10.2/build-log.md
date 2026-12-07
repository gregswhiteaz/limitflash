## BUILD (r0)
- Implemented `DECK_SIZES` export, `stored-settings.tsx` (provider + `useSettings`), `Settings.tsx`, the route, the StorageGate provider, CSS, the e2e read helper, two additive sweep states, the README paragraph and the 9 Home-list re-pins (each Edit separate; no assertion dropped, check counts kept).
- `npm run format` — done. `npm run lint` — 0 problems. `npm run typecheck` — clean. `npm run build` — ok.
- `npm test` (vitest + coverage) — 171 files, 760 tests passed; all files 99.72% lines. Wall 18 s.
- `npx playwright test` (full e2e, local; CI down) — 472 passed, 26 skipped (probes outside 375×667), 0 failed. Wall 77 s.
