# Changes: TASK-2.5

- `src/storage/progress-store.ts` (new): database `limitflash` v1 schema (seven object stores), `StoredValue`, `ProgressStore`, `openProgressStore(factory, name?)` (lazy open, failed open not cached, strict-durability writes) and `sharedProgressStore()`.
- `src/storage/persistent-storage.ts` (new): port of TLH `persistent-storage.ts` (`parsePersistentStorage`, `browserPersist`, `requestPersistenceOnce`); only the header comment changed.
- `src/storage/progress-store.acceptance.test.ts` (new): acceptance tests SPEC-01, SPEC-02, SPEC-03.
- `src/storage/persistent-storage.test.ts` (new): acceptance tests SPEC-05, SPEC-06.
- `src/storage/progress-store.test.ts` (new): unit tests SPEC-07, SPEC-08, SPEC-09.
- `e2e/storage-restart.spec.ts` (new): the one e2e journey (SPEC-04): save via harness, restart the persistent context on the same profile, read back, persist asked once, same-origin body-less requests.
- `e2e/support/storage-harness.ts` (new): test-only browser entry exposing `window.__limitflashStorage` (`saveFixtures`, `read`).
- `e2e/support/storage-harness-bundle.ts` (new): `buildStorageHarness()` builds the harness as one IIFE with Vite `build()`.
- `src/main.tsx`: imports the storage modules and calls `requestPersistenceOnce(sharedProgressStore(), browserPersist(navigator))` after render (not awaited).
- `tests/tooling/support/sandbox.ts`: `SANDBOX_DIRS` gains `'src/storage'` (main.tsx imports it); comment updated.
- `README.md`: new `## Storage` section after `## Pure modules` (SPEC-11).
- `package.json`, `package-lock.json`: devDependency `fake-indexeddb` 6.2.8, exact pin. Reason: faithful IndexedDB for unit tests (Q-2 approved, dev only, never bundled).
