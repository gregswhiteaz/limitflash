## BUILD (2026-12-06)
- Installed `fake-indexeddb@6.2.8` (`npm install --save-dev --save-exact`).
- Added `src/storage/` (progress store + TLH persistent-storage port), its three test files, the e2e journey with
  harness and bundler, the `main.tsx` call, the sandbox dir entry and the README section.
- Mutants from spec §10 run once against the locked tests (not kept): readAnswers reversed, close() deleting the
  database, requestPersistenceOnce skipping the write, addAnswer as put with key 1 -> each failed 2 of 5 acceptance tests.
- `npm run lint` 0 warnings; `npm run typecheck` ok.
- `npm test`: 34 files, 146 tests passed; coverage thresholds met; `progress-store.ts` 98.48% lines,
  `persistent-storage.ts` 100%.
- `npm run test:tooling`: 9 files, 32 tests passed.
- `npm run e2e`: 58 passed, 18 skipped (storage-restart passes in chromium-375x667 and webkit-375x667).
- `grep -rnE "from '[^']*storage|indexedDB" src/core` and `git diff --stat 7ec860b -- src/ui ... .github`: empty.
