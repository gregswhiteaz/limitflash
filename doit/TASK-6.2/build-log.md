## BUILD (TASK-6.2)
- Implemented the grade badge and row layout in `Feedback`, Advanced feedback + Continue + per-card timer in `AdvancedDrill`, grade CSS, tests for SPEC-01..10, sweep additions (SPEC-09) and README (SPEC-12).
- Note: `Feedback.grades.test.tsx` reads `src/ui/app.css` via `readFileSync('src/ui/app.css')` (project root) because vitest empties `?raw` CSS imports and happy-dom's `import.meta.url` is not a file URL.
- `npm run format` — done.
- `npm run lint` — pass; `npm run typecheck` — pass.
- `npm test` — Test Files 78 passed (78), Tests 311 passed (311); coverage 99.2% statements overall.
- `npx playwright test --list` — 180 tests; `npm run e2e` — 158 passed, 22 skipped.
- `npm run test:tooling` — Test Files 9 passed, Tests 32 passed.
- SPEC-12 grep command — OK.
