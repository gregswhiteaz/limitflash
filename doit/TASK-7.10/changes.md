# Changes — TASK-7.10

- `e2e/update.spec.ts` — appended the journey `a deck in progress keeps build N through an update and another window's Reload, then Home offers the update` (SPEC-01..04), with the single-bundle guard; added its imports. The TASK-2.10 test is byte-for-byte unchanged.
- `README.md` — one sentence in the Offline paragraph: a deck in progress keeps its version even when another window reloads, Home offers the update after the deck, checked by `e2e/update.spec.ts` (SPEC-06).
- `doit/TASK-7.10/changes.md`, `doit/TASK-7.10/build-log.md` — build records.

No `src/` change. No new dependencies.
