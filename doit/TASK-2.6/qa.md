# TASK-2.6 Q&A (autopilot: /doit auto 500)

## Q-1 Public storage interface: optional `schema` parameter
`openProgressStore(factory, name?, schema = APP_SCHEMA)`; export APP_SCHEMA from progress-store.ts and Schema, MigrationStep, MigrationContext, checkSchema, runMigrations from migrations.ts. Additive; existing callers unchanged; lets tests open the real path as "app with schema v2/v3" without fixture versions in production.
Options: yes (Recommended) / internal openDatabase export only / test-only duplicate of open logic.
**Answer: auto-accepted (recommended)** — yes.

## Detective sweep (inline)
- Production schema stays v1; persisted format unchanged. A-1..A-8 accepted.
- Blocked-open UX (A-5) recorded as a scope note; real-browser migration proof is TASK-2.10 AC#5; user-facing failure handling is TASK-2.7.
