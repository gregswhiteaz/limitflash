# Spec: TASK-7.16 — Keep the answer timer fixed for the whole deck

Status: READY (approved 2026-12-08)
Task: TASK-7.16 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-023.4, REQ-033.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A deck keeps the answer timer it started with, also when it is resumed. TASK-10.4 already reads the timer once per
deck mount (`src/ui/deck-run.ts:153-154`), but a resumed deck reads the current setting again. This task stores the
deck's timer in the unfinished-deck slot (and the in-session resumable deck) so a resume uses it. It also confirms with
a test that a timed-out card gets its retry like any Wrong card (card 2 → card 6).

## 2. Scope
- In scope:
  - An optional `timer` field on the stored unfinished-deck slot and on `ResumableDeck`; written for every new slot,
    validated on read.
  - `useDeckRun` takes the timer from the resumed deck when it has one, else from Settings, and passes it on to every
    slot write and `noteDeck`.
  - jsdom acceptance tests for AC#1 (in-session and relaunch resume) and AC#2; a unit test for the slot field; README.
- Not doing:
  - Any change to the deck record (`DeckRecord`), `deck-history.ts`, the DB schema version or the slot
    `schemaVersion`; no migration step.
  - Any UI, text, layout or CSS change; no new e2e journey; no new layout-sweep state.
  - Any change to the retry rule (`src/core/deck/retry.ts`) or the countdown (`src/ui/countdown.ts`).
  - Pausing while hidden [TASK-10.5].
- Scope budget: files=6, lines=420

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Basic is tested end to end; Advanced and Focus get the fix through the same `useDeckRun` resume path (`ResumeDeck.tsx:20-26` → each drill's `resume` prop → `deck-run.ts:126-139`) and are not tested separately. | yes | One shared code path; keeps the test small. | One test per mode. |
| A-2 | `resumableOf` and `unfinishedDeckOf` get the timer as a new last optional parameter, so existing callers (about 10 test files) compile unchanged. | yes | No edits to other stories' tests. | A required parameter (re-pins many locked files). |

## 3. Current system
- Stack: React 19 + TS, Vitest with happy-dom and fake-indexeddb, Playwright. Scripts at `package.json:10-22`.
- How the timer is changed mid-deck (`codebase`): Settings is its own route; the deck screen unmounts when the
  learner leaves (`src/ui/App.tsx:21-37`). Even if a setting changed while mounted, `useDeckRun` reads the timer only in
  a `useState` initialiser (`src/ui/deck-run.ts:154`). So the only way to "change the timer during a deck" is:
  leave → Settings → Home "Resume deck" (`src/ui/ResumeDeck.tsx:11-27`), or a relaunch and resume from the stored
  slot (`src/ui/StorageGate.tsx:27`).
- AC → code, and the smallest gap:
  - AC#1 "rest of that deck shows no countdown": a resumed deck reads `useSettings().timer` at mount
    (`deck-run.ts:102,154`; TASK-10.4 A-1). **Gap:** the timer is not part of `ResumableDeck`
    (`src/core/deck/resume.ts:14-22`) or the slot (`src/core/deck/deck-record.ts:39-49`), so resume uses the new
    setting. AC#1 "next deck counts down from 3": already holds — each deck is a fresh `useDeckRun` mount
    (`src/ui/BasicDrill.tsx:70-80`, `key={deckNo}`) that reads the current setting. No test drives it after a resume.
  - The deck size is kept on resume through the deck record (`record.size`, `deck-record.ts:19`; checked at
    `resume.ts:123-124`), not the slot. The record is also read by deck history with an exact key list
    (`src/core/deck/deck-history.ts:17-36`), so the timer goes in the slot instead (D-1).
  - AC#2: a time-out is Wrong for retries (`src/core/deck/retry.ts:22-24`, unit-tested at
    `src/core/deck/retry.test.ts:97-101`). The retry lands at `min(at + RETRY_GAP + 1, total)` with `RETRY_GAP = 3`
    (`retry.ts:9,60`): card 2 (index 1) → index 5 = card 6. `useDeckRun.answer` calls `addRetry(…, isWrong(answered), …)`
    for every accepted answer, time-outs included (`deck-run.ts:218`). **Gap:** test only — no UI test times a card out
    and checks its retry.
- DB: `APP_SCHEMA.version` is 2 (`src/storage/progress-store.ts:95`); the slot is a plain JSON value in the
  `progress` store (`deck-run.ts:26-27`), validated field by field with exact keys on read (`resume.ts:99,107`).
- Existing code to reuse:
  - `src/core/settings/settings.ts:4,16` → `AnswerTimer`, `ANSWER_TIMERS` (validation of the stored value).
  - `src/ui/deck-resume.acceptance.test.tsx:60-183` → `mount`, `settle`, `launch` (StorageGate + App over
    fake-indexeddb), `answer`, `resumeLink`, `readStored`, `wrongTier`, `retryCard` usage at `:230-259`.
  - `src/ui/answer-timer.acceptance.test.tsx:79-176` → `fakeClock`, `seed` (settings), `storedAnswers`, `timerText`.
  - `src/ui/Settings.timer.acceptance.test.tsx:73-83` → `radioFor(el, 'answer-timer', '3s')`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Store the deck's timer in the unfinished-deck slot as an optional `timer` field. See Q-1. | Put it on the deck record; bump the slot/DB version; do not store it (resume uses the current setting, AC#1 fails after a resume) | Persisted-format change | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Re-pins of locked tests: none. With D-1 as recommended, every existing assertion keeps passing (see §10). | — | Locked tests have named owners | no | n/a |
| D-3 | No new e2e journey. AC#1 and AC#2 are proven in jsdom over StorageGate + fake-indexeddb, which drives the real Home → Settings → Resume deck flow. | One e2e resume journey | Lean CI; no UI change | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/deck/deck-record.ts` — `UnfinishedDeck.timer?: AnswerTimer`; `unfinishedDeckOf(record, cards, position, retries = [], timer: AnswerTimer = 'off')` always writes `timer`.
- `src/core/deck/resume.ts` — `Resumable.timer?: AnswerTimer`; the parser accepts `SLOT_KEYS` with or without `timer`; a present `timer` must be in `ANSWER_TIMERS`, else `'invalid'`; `resumableOf(…, position, timer?)` copies it when given.
- `src/ui/deck-run.ts` — `const [timer] = useState(() => resume?.timer ?? settingsTimer)`; `totalMs = timerMs(timer)`; pass `timer` to both `unfinishedDeckOf` calls (`:180`, `:251`) and to `resumableOf` (`:249`).
- `README.md` — the Settings paragraph (`:303-310`).
- `src/core/deck/slot-timer.test.ts` (new) — unit, SPEC-04.
- `src/ui/deck-timer-fixed.acceptance.test.tsx` (new) — acceptance, SPEC-01, SPEC-02, SPEC-03.

### Components, interfaces and data
```ts
// deck-record.ts
export interface UnfinishedDeck { /* …existing… */ readonly timer?: AnswerTimer }   // always written from now on
export function unfinishedDeckOf<C>(record, cards, position, retries = [], timer: AnswerTimer = 'off'): UnfinishedDeck;
// resume.ts
interface Resumable<M, C> { /* …existing… */ readonly timer?: AnswerTimer }        // absent = legacy slot
export function resumableOf<C>(record, seed, cards, retries, position, timer?: AnswerTimer): ResumableDeck | null;
```
Stored slot example: `{ schemaVersion: 1, deckId, mode: 'basic', cards: […], position: 1, retries: [], timer: 'off' }`.

### Rules and algorithms
- New deck: timer = current Settings timer at mount (unchanged). Resumed deck: timer = `resume.timer` when present,
  else the current Settings timer (legacy slot, Q-1).
- Every slot write and every `noteDeck(resumableOf(…))` of a deck carries that deck's timer.
- AC#2 worked example: Basic deck of 10, timer 3 s. Card 2 (index 1) times out → Wrong → retry at index
  `min(1 + 3 + 1, 11) = 5`, shown as card 6, progress "5 / 11" when it shows.

### Error handling and configuration
- A slot with `timer` not in `['off','3s','5s','10s']` is invalid: not resumable, the existing single log line
  (`resume.ts:179`); nothing is rewritten. No new configuration.

## 6. Behaviour specification

### SPEC-01: A deck started Off stays untimed after Settings → 3 s → Resume deck; the next deck counts from 3
- Verifies: AC#1
- Behaviour: Given StorageGate + App over fake-indexeddb with settings `{ deckSize: 10, timer: 'off' }`, When a Basic deck
  (seed S) has card 1 answered, the learner goes Back to Home, opens Settings and picks "3 s", goes Home and opens
  "Resume deck", Then card 2 shows at "1 / 10" with no `[role="timer"]`, and no card of the rest of the deck (cards 2–10
  answered with their tiers) shows one. When "Another deck" is pressed on the summary, Then the new deck's card 1 shows
  `[role="timer"]` "3 s left".
- Verification: acceptance `src/ui/deck-timer-fixed.acceptance.test.tsx::a deck started with the timer Off stays untimed after switching to 3 s and resuming, and the next deck counts down from 3`

### SPEC-02: A relaunch resume keeps the deck's stored timer; a legacy slot uses the current setting
- Verifies: AC#1
- Behaviour: (a) Given a Basic deck started with timer Off and 1 answer stored, When the stored settings become
  `timer: '3s'` and the app relaunches and "Resume deck" is opened, Then no `[role="timer"]` shows and the stored slot
  has `timer: 'off'`. (b) Given a deck started with timer 3 s and 1 answer, When settings become Off and it is resumed
  after a relaunch, Then card 2 shows "3 s left". (c) Given a stored slot without a `timer` key and settings 3 s, When
  it is resumed, Then card 2 shows "3 s left".
- Verification: acceptance `src/ui/deck-timer-fixed.acceptance.test.tsx::a resumed deck keeps the timer stored with it and a slot without one uses the current setting`

### SPEC-03: A timed-out card 2 is Wrong and its retry is card 6
- Verifies: AC#2
- Behaviour: Given a Basic deck of 10 (seed S, `deckSize` hook 10) with timer 3 s and a fake clock, When card 1 is
  answered with its tier, Continue is pressed and the clock advances 3000 ms on card 2, Then the status is "Wrong", the
  feedback shows "Time's up", and the stored record has `answer: 'Time-out'`, `grade: 'wrong'`, `timedOut: true`.
  When Continue is pressed and cards 3, 4 and 5 are answered with their tiers, Then card 6 shows the codes of
  `retryCard(card2, S, 0)` with progress "5 / 11", and answering it stores a record with `retry: true` and card 2's hand.
- Verification: acceptance `src/ui/deck-timer-fixed.acceptance.test.tsx::a card that times out counts as Wrong and its retry appears as card 6`

### SPEC-04: The slot's timer field is written, read and validated
- Verifies: AC#1, DoD#3
- Behaviour: `unfinishedDeckOf(record, cards, 1, [], '5s').timer === '5s'` and the default is `'off'`.
  `resumableDeck` of a slot with `timer: '10s'` returns `timer: '10s'`; of the same slot without the key returns a deck
  with no `timer`; with `timer: 'bogus'`, `timer: 3` or `timer: null` returns null and logs once.
  `resumableOf(…, 1, '3s').timer === '3s'`; without the argument it has no `timer`.
- Verification: unit `src/core/deck/slot-timer.test.ts::the unfinished-deck slot writes, reads and validates the deck timer`

### SPEC-05: Quality gates and unchanged screens
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Unit and acceptance suites pass with coverage (`src/core/**` ≥ 90% lines, overall ≥ 70%); lint (0
  warnings), Prettier and typecheck pass. No screen, control or style changes, so the existing sweep states (countdown
  card and timed-out states from TASK-10.4) and the privacy check still pass unchanged.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/layout-sweep.spec.ts e2e/privacy.spec.ts e2e/deck-resume.spec.ts`

### SPEC-06: README
- Verifies: DoD#7
- Behaviour: The Settings paragraph says the timer is read when a deck starts and kept for that deck, also when it is
  resumed, and that a change applies from the next deck.
- Verification: command `grep -n "keeps its timer" README.md`

## 7. Edge cases
- Leaving before any answer: nothing is resumable (`resume.ts:161`), the next start is a new deck with the new timer — by construction.
- Legacy slot without `timer`: SPEC-02(c). Invalid `timer` value: SPEC-04.
- A timed deck resumed after a relaunch while the setting is Off: SPEC-02(b).
- Retry cap and retry of a retry: unchanged rule (`retry.ts:74`), already tested by TASK-7.5.
- Focus/Advanced resume: same path (A-1). Concurrency, permissions: N/A (single-user local storage).

## 8. Security considerations
The slot comes from IndexedDB (untrusted): the new field is checked against `ANSWER_TIMERS` before use, as every other
slot field is (`resume.ts:1-2`). No new input, network, dependency or randomness.

## 9. Non-functional
No performance impact: one short string per slot write. No UI change, so fit and a11y are unchanged.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`. Settings → timer Off → Basic drill, answer one card → Back to Home → Settings → 3 s →
  Home → Resume deck: no countdown for the rest of the deck; "Another deck" shows "3 s left".
- New tests: `src/core/deck/slot-timer.test.ts` → SPEC-04. `src/ui/deck-timer-fixed.acceptance.test.tsx` → SPEC-01, 02, 03
  (helpers copied from `deck-resume.acceptance.test.tsx` and `answer-timer.acceptance.test.tsx`; SPEC-03 uses
  `<BasicDrill seeds deckSize={10} clock>` in StorageGate; SPEC-01/02 use the real App routes and `BROWSER_CLOCK`,
  reading the timer text right after `settle()`).
- E2E: none new (D-3).
- Locked tests touched: none. Because `unfinishedDeckOf` defaults `timer` to `'off'`, the slot `toEqual` checks in
  `src/ui/deck-drill.test.tsx:151,161,204,760,781` and `src/ui/deck-summary.acceptance.test.tsx:420` (default settings,
  timer Off) still match. Because `resumableOf` without a timer yields a legacy deck that uses the current setting,
  TASK-10.4's `src/ui/answer-timer.acceptance.test.tsx:280` (resume with settings 3 s, expects a countdown) still passes.
- End-to-end scenario for the Judge: `npx vitest run src/ui/deck-timer-fixed.acceptance.test.tsx`, then the manual Run
  command above.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.16/qa.md`.
