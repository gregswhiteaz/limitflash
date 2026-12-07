## BUILD (TASK-9.7)
- Home: rank paragraph under the h1 via `useMemo(() => rankOf(answers), [answers])`, `RANK_NAMES`.
- New `src/ui/Home.rank.acceptance.test.tsx` (3 tests; heavy ones end `}, 30_000);`). App.test.tsx re-pinned.
- Layout sweep: additive lines only (`git diff | grep '^-[^-]'` → 0). The seven-stub state's `check` is a one-line arrow, so its rank checks were appended to its `open` instead, keeping every existing line byte-identical.
- README Home paragraph.
- `npm run e2e -- e2e/layout-sweep.spec.ts -g Home` → 30 passed.
- `npm test` → 161 files, 710 tests passed; coverage all files 99.15% stmts / 99.71% lines; wall 18.4 s.
- `npm run e2e` → 440 passed, 26 skipped; wall 1:09.
- `npm run lint`, `npm run typecheck` clean; `npm run format` run.
