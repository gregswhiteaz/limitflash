# Spec: TASK-7.17 — Keep deck answers when a newer app version upgrades the database

Status: READY (approved 2026-12-08)
Task: TASK-7.17 · Parent/epic: TASK-7 · Requirements: REQ-028.1, REQ-043.3, REQ-053.3 · Dream: limit-flash

## 1. Summary
A newer build that raises the IndexedDB version closes the connection of a window still running an older
build. That window then drops every later write after logging it, and it still shows feedback for answers it
never saved. This task makes the store report that it has been superseded. The deck then holds back feedback for
an answer it could not save (REQ-028.1 is kept), and the storage gate replaces the screen with a blocking
"reload" notice. Stored progress is untouched, so after a reload the learner resumes the deck at the unsaved
card (option (b), pending Q-1).

## 2. Scope
- In scope:
  - `ProgressStore` gains `superseded()` and `onSuperseded(listener)`, set only by `versionchange`.
  - `useDeckRun`: when the store is superseded, an answer that failed to save shows no feedback.
  - `StorageGate`: on supersede, the whole app is replaced by a notice with a Reload button (Q-2 wording).
  - One layout-sweep state (Q-3), plus unit and acceptance tests.
- Not doing:
  - No retry, in-memory or persisted queue for unsaved writes (Q-1 option (a)).
  - No `DB_VERSION` bump and no migration change.
  - No handling for lesson-tick, settings or lesson-practice writes beyond the blocking notice, which stops
    further interaction.
  - No change to `app-update.ts`, the service worker or `UpdateNotice`.
  - No change to `e2e/update.spec.ts`. Building a real N+1 with a higher schema is not needed: the sweep state
    triggers a real-browser `versionchange` (D-3).
- Scope budget: files=7, lines=280

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Superseded is sticky for the page. Only `versionchange` sets it, never `close()` (which `AppStorage.load` calls at `src/storage/app-storage.ts:153`). | yes | Once the DB is newer, this build can never reopen it (VersionError, `src/storage/migrations.test.ts:185-207`). | Clear the flag on a successful reopen (only possible if N+1's upgrade aborted). |
| A-2 | The in-memory store (`src/storage/memory-store.ts`) is never superseded. `superseded()` returns false and `onSuperseded` returns a no-op unsubscribe. | yes | It has no connection to close. | n/a |
| A-3 | Reload uses `UpdateNoticeContext.reload` (`src/ui/UpdateNotice.tsx:10-13`, `src/pwa/app-update.ts:73-79`). This activates a waiting N+1 worker first, so the reload lands on N+1 rather than N's precache. | yes | `AppUpdateProvider` wraps `StorageGate` (`src/main.tsx:18-21`). A plain `location.reload()` could serve N again, and N then falls into "won't be saved". | `window.location.reload()`. |
| A-4 | Race: the answer commits, then `versionchange` arrives before its schedule or slot write. Those two later writes are logged and lost, so after reload one card may be dealt again and its schedule is not advanced. The answer record itself is kept. | yes | `close()` lets the running transaction finish, so the awaited answer write is safe. Holding the connection open across the deck's chain would need the store to know deck-run's chain. | Delay `close()` until deck-run's chain is idle. |
| A-5 | The notice takes focus on its h1, as the gate's other full-screen views do (`src/ui/StorageGate.tsx:46-48`). | yes | Same pattern; keyboard and screen-reader users land on it. | No focus move. |

## 3. Current system
The bug, confirmed:
- `openDatabase` closes the connection on `versionchange` and only tells `openProgressStore` to forget it
  (`src/storage/progress-store.ts:185-188`, `:212-214`).
- The next call reopens at N's version. That rejects with `VersionError` once the DB is at N+1. This is proved
  for a stale store at `src/storage/migrations.test.ts:185-207`.
- deck-run then swallows every write:
  - The answer: `addAnswer` rejects, the handler logs "Answer could not be saved", and it still calls `show()`.
    The feedback appears for an unsaved answer (`src/ui/deck-run.ts:220-229`). This is the AC#1/AC#2 defect.
  - Mount writes (`:146-149`), the finished record (`:165-168`), discard (`:40-42`) and the chain tail
    (`:231`) all go to `logDeckError` (`:29-31`).
- Nothing tells the UI. The gate only knows load-time states (`src/ui/StorageGate.tsx:64-156`).

AC mapping:
- AC#1: `StorageGate` shows a blocking notice on supersede. deck-run withholds the feedback for an answer it
  couldn't save, so the learner is told and is never shown an unsaved answer as graded. The unfinished-deck slot
  keeps the last saved position (`src/ui/deck-run.ts:218`), so "Resume deck" after a reload re-deals the unsaved
  card (REQ-028.2).
- AC#2: a test using fake-indexeddb opens the same DB at a higher version, then answers. It asserts that no
  feedback shows, that the answer count is unchanged, and that the notice shows. Today's code shows the feedback
  (`:227`), so the test fails on the current code.

Existing code to reuse:
- `src/storage/progress-store.ts:142-193`: the `onVersionChange` callback that is already threaded through.
- `src/ui/StorageGate.tsx`: the `main#app-root` + focused h1 + `.storage-actions` pattern (`:105-124`).
- `src/ui/UpdateNotice.tsx`: `UpdateNoticeContext` (reload).
- `src/ui/StorageGate.test.tsx:1-60`: `IDBFactory` from `fake-indexeddb`, the render and dump helpers (copy
  them; don't import from a test file).
- `e2e/layout-sweep.spec.ts:700-712`: the shape of the "Progress couldn't be loaded" state.

Tests run with `npm test` (vitest, happy-dom per file) and `npm run e2e` (Playwright).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Option (b): tell the learner to reload (blocking), and keep REQ-028.1 (no feedback without a save). | (a) keep answers in memory or a persisted queue; (c) both. | (a) cannot work in memory: N can never reopen a DB at N+1. A persisted queue would be a new cross-version data format that N+1 must read and migrate. | yes | pending Q-1 |
| D-2 | Notice wording (see Q-2). | — | User-visible text. | yes | pending Q-2 |
| D-3 | The e2e proof is one appended layout-sweep state that bumps the DB version from the page. `e2e/update.spec.ts` is not touched. | Append a journey to `e2e/update.spec.ts` with an N+1 build that has a higher schema. | The sweep state exercises a real-browser `versionchange` and fit/axe in one place. A schema-bumped N+1 build would need new build tooling. | yes | pending Q-3 |
| D-4 | Signal via the store (`superseded`/`onSuperseded`) and show the notice in `StorageGate`. | Show the notice inside deck view only. | The gate covers every screen and every writer (settings, ticks) with one notice. | no | n/a |

## 5. Design

### Files to create / modify
- `src/storage/progress-store.ts` — `superseded()`, `onSuperseded()`; set by the `versionchange` callback.
- `src/storage/memory-store.ts` — never-superseded stubs (A-2).
- `src/ui/deck-run.ts` — the answer's error branch returns without `show()` when `store.superseded()`.
- `src/ui/StorageGate.tsx` — the superseded view.
- `src/storage/progress-store.test.ts` — SPEC-01 unit tests.
- `src/ui/deck-superseded.acceptance.test.tsx` — new: SPEC-02, SPEC-03, SPEC-04.
- `e2e/layout-sweep.spec.ts` — append one `SWEEP_STATES` entry (SPEC-05; locked, Q-3).

### Components, interfaces and data
- `ProgressStore` additions:
  - `superseded(): boolean`: true once a newer version's `versionchange` closed this store's connection.
  - `onSuperseded(listener: () => void): () => void`: calls `listener` once, when it first becomes superseded.
    Returns an unsubscribe.
- `openProgressStore`: the `onVersionChange` callback (`:212-214`) also sets `superseded = true` and calls the
  listeners, in registration order, once. `close()` does not set it. Reads and writes after that behave as today
  (they reject with the reopen's `VersionError`).
- `StorageGate`: new state `superseded: boolean`. While `view.kind` is `loaded` or `unavailable`, an effect
  subscribes to `storage.current().onSuperseded` and also checks `superseded()` once. When it is true, the gate
  renders only:
  `<main id="app-root"><h1 tabIndex={-1}>{HEADING}</h1><p>{BODY}</p><div className="storage-actions"><button type="button" onClick={reload}>Reload</button></div></main>`
  Here `reload` is `useContext(UpdateNoticeContext).reload`. HEADING and BODY are per Q-2.
- `useDeckRun`: in the `addAnswer` rejection handler (`src/ui/deck-run.ts:220`), set `saving.current = false`.
  If `store.superseded()`, log the error and return: no `show()`, no `endAfter`. Otherwise keep today's
  behaviour, so "a rejected write is logged and the deck goes on" (`src/ui/deck-drill.test.tsx:302`) still holds
  for other errors.

### Rules and algorithms
- Example: a Basic deck at `1 / 20` has 1 stored answer and slot position 1. Another connection opens
  `limitflash` at version 3. The gate shows the notice, and the drill is unmounted. Storage still holds 1
  answer, and the slot is at position 1 with the same 20 cards.
- Example (unit, no gate): the same set-up, then the learner taps a tier. `addAnswer` rejects with VersionError.
  No feedback shows, the card stays, and storage still holds 1 answer.

### Error handling and configuration
- Log text unchanged ("Answer could not be saved", `src/ui/deck-run.ts:222`).
- No configuration.

## 6. Behaviour specification

### SPEC-01: The store reports a newer version's takeover
- Verifies: AC#2
- Behaviour: Given store A open on fake-indexeddb at version 2 with one listener registered, When another connection opens the DB at version 3, Then `A.superseded()` is true and the listener ran exactly once. Given a fresh store B, When `B.close()` is called and B is used again, Then `B.superseded()` stays false. The memory store's `superseded()` is false.
- Verification: unit `src/storage/progress-store.test.ts::a newer version opening the database marks the store superseded once; close() does not`

### SPEC-02: No feedback for an answer that could not be saved after the takeover
- Verifies: AC#1, AC#2
- Behaviour: Given a Basic deck mounted in a `StoredProgressContext` (no gate) over a fake-indexeddb store, with 1 card answered and continued (`1 / 20`), When the DB is opened at version 3 elsewhere and the learner picks a tier on card 2, Then no feedback or grade is shown, the progress stays `1 / 20` with card 2 still shown, and storage holds exactly 1 answer. The test fails if the write is only logged and the feedback shown.
- Verification: acceptance `src/ui/deck-superseded.acceptance.test.tsx::an answer after a newer version takes over the database is not shown as graded`

### SPEC-03: The app blocks with a reload notice and keeps stored progress
- Verifies: AC#1
- Behaviour: Given the full `StorageGate` + `App` over fake-indexeddb, mid Basic deck at `1 / 20`, When the DB is opened at version 3 elsewhere, Then the only h1 is the Q-2 heading, it has focus, the body text and a `Reload` button are shown, no tier button or drill content remains, and storage still holds 1 answer with the unfinished-deck slot at position 1. When Reload is clicked, Then the `UpdateNoticeContext.reload` spy is called once.
- Verification: acceptance `src/ui/deck-superseded.acceptance.test.tsx::a newer version taking over the database replaces the app with a reload notice and keeps stored progress`

### SPEC-04: An in-flight answer still commits
- Verifies: AC#1
- Behaviour: Given an answer whose `addAnswer` transaction has started, When `versionchange` fires before it completes, Then once it settles the DB (opened afterwards at version 3) contains that answer.
- Verification: unit `src/ui/deck-superseded.acceptance.test.tsx::an answer already being saved when a newer version arrives is stored`

### SPEC-05: The notice fits and passes axe in a real browser
- Verifies: AC#1
- Behaviour: Given the Basic drill card on the default build, When the page itself opens `limitflash` at version 3 (`indexedDB.open('limitflash', 3)`), Then the notice h1 shows. The state passes the shared sweep checks (no horizontal or vertical scroll at 375×667, `drillCard: true`, touch targets, axe), with at least 32 px to spare for CI fonts.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Basic drill, updated in another window passes the layout sweep`

### SPEC-06: Gates
- Verifies: AC#1, AC#2
- Behaviour: Given the change, When the gates run, Then lint, typecheck, unit tests with coverage and the full e2e pass with zero warnings. Locked tests other than the Q-3 append are unchanged.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

## 7. Edge cases
- Takeover before any answer in the deck: the slot is empty by design (`src/ui/deck-run.ts:144-145`), so there
  is nothing to resume and nothing is lost. Covered by SPEC-03's notice.
- Takeover while an answer is saving: SPEC-04. Its schedule and slot writes may then be lost (A-4).
- Takeover on Home, Settings or Learn: the same gate notice (D-4). Not separately tested.
- Reload while no N+1 worker is known in this window: the page reloads into N's cache. N then opens at a lower
  version and shows "Progress won't be saved on this device", which is existing behaviour
  (`src/ui/StorageGate.test.tsx` "newer version" case). That is still not silent. A-3 reduces the chance.
- Two takeovers, or a takeover after an unsubscribe: listeners run once, and the unsubscribe removes them
  (SPEC-01).
- In-memory store: N/A (A-2).

## 8. Security considerations
- No new input, origin, dependency, secret or randomness. The `versionchange` event comes from the same origin.
- No persisted format change (D-1 rejects a queue). Nothing new is logged.

## 9. Non-functional
- The notice renders in the same React commit as the `versionchange` event (no timers).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npx vite preview --base /limitflash/` (manual, below)
- New tests (path → SPEC ids):
  - `src/storage/progress-store.test.ts` → SPEC-01
  - `src/ui/deck-superseded.acceptance.test.tsx` → SPEC-02, SPEC-03, SPEC-04
  - `e2e/layout-sweep.spec.ts` (one appended state) → SPEC-05
- End-to-end scenario for the Judge:
  1. Open the app, start a Basic deck and answer 1 card.
  2. In DevTools, run `indexedDB.open('limitflash', 3)` from a second tab of the same origin.
  3. The first tab shows the notice with Reload, and no grade appears for any later tap.
  4. Close the second tab and delete nothing. Note that storage still has 1 answer.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.17/qa.md`.
