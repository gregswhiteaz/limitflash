# TASK-2.5 Q&A (autopilot: /doit auto 500)

## Q-1 Persisted data format
Database `limitflash` v1 with stores: answers (auto-increment key), decks (keyPath id, empty until E07), schedules (string key), lessonTicks (lesson-id key), progress (levels / highestRank / unfinishedDeck), settings (key `settings`), meta (key `persistentStorage` -> {granted}).
Options: (a) approve as listed (Recommended) / (b) one key-value store for all but answers / (c) omit `decks` until E07 (needs v2 migration).
**Answer: auto-accepted (recommended)** — (a) as listed. Flag for user review: permanent persisted format.

## Q-2 New devDependency fake-indexeddb 6.2.8 (exact pin, dev only)
Options: yes (Recommended) / hand-written fake / Playwright-only storage checks.
**Answer: auto-accepted (recommended)** — add fake-indexeddb 6.2.8 as an exact-pinned devDependency.

## Detective sweep (inline)
- Writer's assumptions A-1..A-9 accepted as listed.
- Codebase answers confirmed: REQ-048.1 lint boundary exists; sandbox needs `src/storage`.
- No further ask items.
