
## BUILD (TASK-5.10)
- Implemented the answer group, pick mark/lock and grade + record hand-off in `src/ui/AdvancedDrill.tsx`; row CSS in `app.css`; new acceptance/unit tests, e2e journey, two layout-sweep states, README paragraph. `AdvancedDrill.test.tsx` needed no change.
- `npm run format` — ok. `npm run lint` — 0 warnings, Prettier clean. `npm run typecheck` — exit 0.
- `npm test` — 72 files, 292 tests passed; coverage lines 99.64 %.
- `npm run e2e` — 140 passed, 22 skipped (probe tests outside 375x667 projects), 0 failed; both sweep states pass in all projects.
