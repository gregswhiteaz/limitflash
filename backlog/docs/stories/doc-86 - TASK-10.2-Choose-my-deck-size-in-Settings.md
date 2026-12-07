---
id: doc-86
title: 'TASK-10.2: Choose my deck size in Settings'
type: other
created_date: '2026-12-07T19:55:00Z'
updated_date: '2026-12-07T19:55:00Z'
---
# TASK-10.2: Choose my deck size in Settings

Status: Done · Completed: 2026-12-07 · Epic: TASK-10 — Tune the drills · Milestone: m-1 · Requirements: REQ-010.1, REQ-033.1, REQ-033.3 · Branch: doit/TASK-10.2

## What was asked
Add a Settings screen (last Home entry) where the learner picks a deck size of 10, 20, 30 or 50 (default 20). A pick is saved at once on this device, survives a relaunch, and is readable through a settings reader that TASK-7.13 will call when a deck starts. Spec: doit/TASK-10.2/spec.md.

Scope note: decks still deal 20 cards. Applying the size is owned by TASK-7.13, and the README says so.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The reader returns the existing `Settings` type `{ deckSize, timer }`; the task's "answerTimer" is the field `timer`. | yes | The field name is fixed by the approved stored format (TASK-2.7 D-7). | Add an `answerTimer` alias. |
| A-2 | `useSettings()` is a React context holding the session value (launch load, then each change). It does not re-read the store. | yes | Deck start runs in UI code and needs a synchronous snapshot. Follows the `StoredProgressContext` pattern. | Use an async `readSettings(store)`. |
| A-3 | A change writes the whole `{ deckSize, timer }` using the session timer. If the stored value was unreadable, the defaults apply and the first pick replaces it. | yes | The only write is a user action. | Leave a bad value until both settings change. |
| A-4 | A failed write is logged (`console.error('Settings could not be saved', error)`). The session keeps the pick and nothing is shown. | yes | Same as other failed writes. The "won't be saved" notice already covers unavailable storage. | Show an inline error. |
| A-5 | Outside a `StorageGate` the context default is `DEFAULT_SETTINGS` and `setDeckSize` does nothing. | yes | Same as `StoredProgressContext`. | Add a local-state fallback. |
| A-6 | Picking the already selected size writes nothing. | yes | A native radio fires no change for it, and `setDeckSize` returns early on equal sizes. | Write anyway. |

## Clarifications and decisions
- Q-1 (stored format), auto-accepted: reuse the existing `settings` slot `{ deckSize, timer }`. There is no DB version bump and no migration. `parseSettings` validates, and missing or invalid values fall back to the defaults.
- Q-2 (UI), auto-accepted: radio buttons. The screen has the h1 "Settings", a "Deck size" fieldset with four native radios ("10 cards" to "50 cards") and the note "Changes apply from your next deck." It has no Save button.
- D-3: the 9 locked Home-list tests are re-pinned by appending Settings, not derived from `ROUTES` (same as TASK-9.1 D-6). No assertion was dropped.

## What was built
- `src/core/settings/settings.ts`: exports `DECK_SIZES`. `parseSettings` is unchanged.
- `src/ui/stored-settings.tsx` (new): `StoredSettingsProvider`, `useSettings()` and `setDeckSize`. A ref holds the latest value, so quick picks write in order.
- `src/ui/Settings.tsx` (new): the screen. `src/ui/routes.ts` adds `settings` at order 7 (`#/settings`).
- `src/ui/StorageGate.tsx`: wraps children in the provider in both the `loaded` and `unavailable` cases.
- `src/ui/app.css`: `.settings-options` rules. Radios are 44 x 44 on 44 px rows.
- `e2e/support/seed-answers.ts`: `readStoredSettings(page)`, a raw IndexedDB read.
- `e2e/layout-sweep.spec.ts`: two additive sweep states, "Settings" and "Settings, deck size 10 after relaunch".
- `README.md`: a Settings paragraph.
- Re-pins (append Settings, or drop the now-duplicate `settings` stub): `e2e/smoke.spec.ts`, `App.test.tsx`, `AdvancedDrill.test.tsx`, `BasicDrill.test.tsx`, `Chart.acceptance.test.tsx`, `deck-drill.test.tsx`, `deck-resume.acceptance.test.tsx`, `Learn.test.tsx`, `Progress.acceptance.test.tsx`.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | AC#1-5 | `src/ui/Settings.acceptance.test.tsx` (locked) | Pass | Judge 11/11 |
| SPEC-07, 08 | AC#3 | `src/ui/stored-settings.test.tsx` | Pass | Judge 11/11 |
| SPEC-09 | AC#2, AC#4, DoD | Playwright layout sweep, `-g Settings` | Pass | Judge 26 holdout checks |
| SPEC-10 | DoD#1-3 | Full test, lint, typecheck, build, e2e | Pass | gates/build-1.json, gates/fix-2.json |
| SPEC-11 | DoD#7 | `grep -n "#/settings" README.md` | Pass | Judge |

- Judge round 1: PASS, 11/11. It ran 26 holdout checks in Chromium and WebKit: Home entry 7; a pick writes immediately and keeps the timer; the pick survives a relaunch; 8 tampered stored values fall back to 20; axe 0 violations; 44 px targets; no horizontal scroll at 320.
- All proof was local, because GitHub Actions was degraded.

## Review
No blocking findings. Security review: clean (stored values pass the `parseSettings` allow-list, and nothing renders as raw HTML).

### Non-blocking review notes
- NIT: `src/ui/stored-settings.test.tsx:95` has an extra quick-picks test that is not in the spec. It covers a documented design property and is harmless.
- NIT: the gate JSON has no Playwright run, so the code reviewer did not verify the sweep states. The Judge ran them.

## How to try it
`npm run dev`, open Home, choose Settings, pick 50, reload, and 50 stays selected. Or run `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g Settings`.

## Run metrics
Questions: 2 (both auto-accepted) · assumptions logged: 6 (A-1..A-6) · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 30 files, +589/-40 (excluding doit/).

## Known limitations and follow-ups
- Decks still deal 20 cards until TASK-7.13 reads `useSettings()`. TASK-7.13 already owns this, so there is no new follow-up.
- Not tracked (infra, below the value bar): the gate JSON has no Playwright run. It caused no failure, because the Judge ran the sweep.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs, failures or escalations.
