# TASK-2.6 changes

- `src/storage/migrations.ts` — new. Generic migration runner: `MigrationContext`, `MigrationStep`, `Schema`, `checkSchema` (A-7) and `runMigrations` (done-callback chaining, a second `done()` ignored, a reader of the unfinished step).
- `src/storage/progress-store.ts` — `APP_SCHEMA` (v1, one `from: 0` step creating the same seven stores), `DB_VERSION = APP_SCHEMA.version` (still 1), `openDatabase` runs due steps in the versionchange transaction, aborts on a step's synchronous throw (ignoring `InvalidStateError`), rejects an unfinished upgrade (A-8), and closes the connection on `versionchange` (A-4). `openProgressStore` gains the optional `schema` parameter (Q-1) and calls `checkSchema` synchronously. Header comment updated.
- `src/storage/migrations.acceptance.test.ts` — new. Acceptance tests SPEC-01..SPEC-04 with the test-only v2/v3 fixture schemas and the 1,000-record fixture.
- `src/storage/migrations.test.ts` — new. Unit tests SPEC-05..SPEC-08.
- `README.md` — "Storage" section: one paragraph on schema versions and how to add a migration step (SPEC-12).

No new dependencies.
