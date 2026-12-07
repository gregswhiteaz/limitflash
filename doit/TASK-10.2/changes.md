# Changes — TASK-10.2

- `src/core/settings/settings.ts` — exports `DECK_SIZES: readonly DeckSize[]` (10, 20, 30, 50); `parseSettings` behaviour unchanged.
- `src/ui/stored-settings.tsx` — new: `StoredSettingsContext` (default: `DEFAULT_SETTINGS`, no-op setter), `StoredSettingsProvider` (session settings from the launch load; `setDeckSize` updates the session at once, writes `{ deckSize, timer }` to the `settings` slot, skips equal picks, logs a rejected write), `useSettings()` reader.
- `src/ui/Settings.tsx` — new Settings screen: h1 "Settings", fieldset "Deck size" with four native radios "10 cards" … "50 cards", note "Changes apply from your next deck.", no buttons.
- `src/ui/routes.ts` — adds the `settings` route (order 7, `#/settings`).
- `src/ui/StorageGate.tsx` — wraps children in `StoredSettingsProvider` in the `loaded` and `unavailable` cases.
- `src/ui/app.css` — `.settings-options` rules: 44 × 44 radios on 44 px rows, no fixed widths.
- `src/ui/Settings.acceptance.test.tsx` — new acceptance tests SPEC-01..SPEC-06.
- `src/ui/stored-settings.test.tsx` — new unit tests SPEC-07, SPEC-08, plus ordered quick picks.
- `e2e/support/seed-answers.ts` — adds `readStoredSettings(page)` (raw IndexedDB read of store `settings`, key `settings`).
- `e2e/layout-sweep.spec.ts` — additive only (SPEC-09): states "Settings" and "Settings, deck size 10 after relaunch" (dynamic import of the read helper).
- `README.md` — Settings paragraph under "Screens and the layout sweep".
- Re-pins (Home list gains Settings; §10):
  - `e2e/smoke.spec.ts` — counts 5→6, appends 'Settings'.
  - `src/ui/App.test.tsx` — appends the Settings item and "and Settings" to the title.
  - `src/ui/AdvancedDrill.test.tsx` — appends `['Settings', '#/settings']`; stub filter `['focus', 'settings']` → `['focus']`.
  - `src/ui/BasicDrill.test.tsx` — appends the Settings entry and the `settings` route row.
  - `src/ui/Chart.acceptance.test.tsx` — appends Settings to `home`.
  - `src/ui/deck-drill.test.tsx` — Home link count 5→6.
  - `src/ui/deck-resume.acceptance.test.tsx` — appends 'Settings'.
  - `src/ui/Learn.test.tsx` — appends Settings (twice).
  - `src/ui/Progress.acceptance.test.tsx` — stub filter to focus only; appends 'Settings' to `home`.

No new dependencies.
