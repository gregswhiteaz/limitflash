# Changes — TASK-9.6

- `e2e/offline-journey.spec.ts` — new; the REQ-045.3 offline journey (SPEC-01–SPEC-06): after an online first visit, one offline page plays a full Basic deck, a full Advanced deck, lesson 1 with its tick, the Chart at BTN raise and Tiers, and Progress with both decks counted; every request came from the service worker, under the app, and none failed.
- `README.md` — "Offline" paragraph: one sentence saying `npm run e2e` runs these screens with the network off.

No new dependencies. No change to `src/**`, `tools/**`, `playwright.config.ts` or any locked test.
