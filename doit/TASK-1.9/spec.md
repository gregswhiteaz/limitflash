# Spec: TASK-1.9 — Build the answer record for every answered card

Status: READY (approved 2026-12-06)
Task: TASK-1.9 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-008 (REQ-008.1), REQ-042 (REQ-042.1, .2, .4) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure module `src/core/record/answer-record.ts`. Its `buildAnswerRecord(card)` turns one answered
card into the answer record that E02 stores (REQ-042). The record holds the time, mode, hand class, the two concrete
cards, the spot (null for Basic), the learner's answer, the grade and Major flag, the answer time in ms, the
timed-out flag, the chart version and the deck or lesson id. The builder grades the answer itself through
`gradeBasic` / `gradeAdvanced`, so a record can never disagree with the chart it names. A card whose timer ran out
is recorded with answer "Time-out", grade Wrong, not Major and timed-out true (REQ-008.1). The clock and the ids
come in from the caller, so the module stays pure and deterministic. There is no storage and no UI. The record's
shape becomes the persisted data format, so the field names and encodings were settled as Q-1..Q-6 (auto-accepted in autopilot with the recommended option; listed for user review).

## 2. Scope
- In scope:
  - `src/core/record/answer-record.ts`: `RecordMode`, `RECORD_MODES`, `TIME_OUT_ANSWER`, `RecordedAnswer`,
    `ANSWER_RECORD_VERSION`, `AnsweredCard` (builder input), `AnswerRecord` (persisted shape),
    `buildAnswerRecord(card)`.
  - `src/core/chart/full-ring.ts`: export `FULL_RING_CHART_VERSION`, read from `full-ring.manifest.json` (task Notes:
    "Chart version comes from the manifest").
  - `src/core/record/answer-record.test.ts`: acceptance tests for AC#1–AC#6 (6 tests).
  - `src/core/record/answer-record-rules.test.ts`: unit tests for grading over the whole chart, the persisted shape
    and the input errors (3 tests).
- Not doing (owner in brackets):
  - Storing, reading, keying or ordering records; IndexedDB; the store-level schema version and migrations
    [TASK-2.5, TASK-2.6]. No record id or sequence number is added (A-5).
  - The deck record (REQ-057) and creating deck ids [TASK-7.15]. Lesson ids and the lesson runner [TASK-3.2].
  - The retry flag [TASK-7.5] and the counted-answers selector that drops retry and Lesson records [TASK-7.5,
    TASK-3.12]. See the scope concern in §11.
  - The timer and when a card times out [TASK-10.4]; "Time's up" feedback [TASK-6.8]; reading the clock
    (`Date.now()`) or measuring answer time — callers do that and pass the numbers in.
  - Display text for a stored answer (summary lists, Progress) [TASK-7.4, TASK-9.x]. `TIER_NAMES` and `ANSWER_NAMES`
    already exist.
  - Wiring the builder into `BasicDrill` or any screen [TASK-7.15, TASK-3.2]. No UI, route, CSS, e2e, CI, npm script,
    lint/vite/playwright config, README or tooling change. No new dependency. No slow test.
  - A `chart` parameter for synthetic charts: records always grade against the bundled chart and name its version
    (A-6).
- Scope budget: files=4, lines=420   (answer-record.ts ~120; full-ring.ts +3; answer-record.test.ts ~110;
  answer-record-rules.test.ts ~180)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Module `src/core/record/answer-record.ts` in a new `record` folder, with `answer-record.test.ts` (acceptance) and `answer-record-rules.test.ts` (unit). TASK-7.5 can add a deck-record sibling later | yes | One concept per folder, `<name>.test.ts` + `<name>-rules.test.ts`, as in `src/core/grade/`, `src/core/accuracy/`. `src/core/**` gets the pure-module lint rule (`eslint.config.js:9`) and the 90% coverage threshold (`vite.config.ts:41`) | `src/core/answer/answer-record.ts`; `src/core/history/` |
| A-2 | The builder computes the grade itself: no spot → `gradeBasic(hand, answer)`; a spot → `gradeAdvanced(spot, hand, answer)`; timed out → `{grade:'wrong', major:false}`. Callers do not pass a grade | yes | A record can then never disagree with its chart version, and every caller gets REQ-008.1 for free. Both graders are pure and already verified (TASK-1.4, TASK-1.8) | Caller passes a `Grade` and the builder only copies it |
| A-3 | Clock and ids are injected: the caller passes `answeredAt` (epoch ms, e.g. `Date.now()`), `answerMs`, `deckId` / `lessonId`. The module never reads the clock or generates ids | yes | Pure and deterministic like `clockSeed(nowMs)` (`src/core/random/random.ts:96`); the lint rule keeps core free of browser APIs; tests pin exact values | A `now: () => number` callback; generate ids in core with the seeded random source |
| A-4 | `answerMs` must be finite and ≥ 0 and is stored rounded to the nearest whole ms (`Math.round`); `answeredAt` must be a safe integer ≥ 0. Otherwise `RangeError` | yes | `performance.now()` differences are fractional; REQ-042.1 says "answer time in ms"; TASK-3.2 AC#4 expects `2300`. A negative or NaN time is a caller bug that would corrupt medians (TASK-7.4) | Store fractions; clamp negatives to 0 |
| A-5 | No record id or sequence field. Order and keys are the store's job (TASK-2.5 AC#1 "in answer order") | yes | REQ-042.1 does not list one; an IndexedDB auto-increment key gives order. Adding an optional field later needs no migration | `id` string; `seq` number |
| A-6 | No `chart` parameter: grading uses `FULL_RING_CHART` and `chartVersion` is `FULL_RING_CHART_VERSION` (manifest `version`, `src/core/chart/full-ring.manifest.json:4`) | yes | Keeps version and chart paired; the app bundles exactly one chart (REQ-056 replaces the file and bumps the manifest) | `(card, chart, version)` parameters |
| A-7 | The two cards must be valid, different, and form `hand` (either order is accepted and kept as given); otherwise `RangeError('Cards <c1> <c2> are not <hand>')` | yes | A record whose cards contradict its hand class would corrupt history silently; the check is ~10 lines | No check |
| A-8 | Mode/id/spot consistency is checked at run time: Basic, Advanced and Focus records need a non-empty `deckId` and `lessonId: null`; Lesson records need a non-empty `lessonId` and `deckId: null`; Basic has `spot: null`; Advanced and Focus need a spot; Lesson may have either (lesson 1 is Basic cards, lessons 2–7 have spots: TASK-3.2, TASK-3.6..3.8, AC#4) | yes | The input type allows nulls, so a wrong combination can happen; failing at build time is cheaper than a bad stored record | Discriminated-union input type only |
| A-9 | A card with a spot is answered with an `Answer`, a card without a spot with a `Tier`; wrong kinds fail through the graders' own `RangeError`s (`Unknown tier …`, `Answer … is not legal in …`) | yes | Reuses existing errors; ids of `Tier` and `Answer` never overlap (`src/core/tier/tier.ts:8`, `src/core/answer/answer.ts:7`) | A separate `answerKind` field |
| A-10 | A timed-out card with a spot still checks the spot and hand exist in the chart (`chartCell`), and without a spot checks the hand class | yes | Same fail-closed behaviour as an answered card | Skip checks for time-outs |
| A-11 | No README change (DoD#7) | yes | Nothing a user or developer runs or sees changes; README "Pure modules" (`README.md:72-74`) already covers `src/core/` | A line under "Pure modules" |

## 3. Current system
- Grading: `GradeLevel = 'correct' | 'acceptable' | 'wrong'` and `Grade = {grade, major}`
  (`src/core/grade/grade.ts:7-12`); `gradeBasic(hand, pick: Tier, chart?)` throws `RangeError('Unknown tier …')`
  first (`src/core/grade/grade.ts:39-51`); `gradeAdvanced(spot, hand, answer, chart?)` throws
  `RangeError('Answer … is not legal in <seat> <situation>')` first, then `chartCell`'s errors
  (`src/core/grade/grade.ts:57-76`). No time-out grade exists (TASK-1.11 spec §3).
- Accuracy input: `GradedAnswer { grade: GradeLevel; timedOut?: boolean }` (`src/core/accuracy/accuracy.ts:4-8`).
  TASK-1.11 A-2 and this task's Implementation Notes require the record fields to be named exactly `grade` and
  `timedOut` so records go straight into `accuracyOf`.
- Types to reuse: `Answer` / `ANSWERS` / `legalAnswers` (`src/core/answer/answer.ts:4,7,35`); `Tier` / `TIERS`
  (`src/core/tier/tier.ts:5,8`); `HandClass` / `HAND_CLASSES` (`src/core/chart/hand-class.ts:2,15`); `SpotId`, `Seat`,
  `Situation`, `chartCell` (`src/core/chart/chart.ts:3-25,187`); `Card`, `formatCard`, `cardRank`, `cardSuit`,
  `RANK_CHARS` (`src/core/cards/cards.ts:4,10,24-38`); `BasicCard.cards: readonly [Card, Card]`
  (`src/core/deal/basic-deal.ts:8-11`); `DRILLABLE_SPOTS` (`src/core/deal/advanced-deal.ts:24`).
- Chart version: only `full-ring.manifest.json` holds it (`"version": 1`); no source file exports it yet
  (`grep -rn manifest src` finds only `src/core/chart/full-ring.manifest.test.ts`). `full-ring.ts` already imports
  JSON (`src/core/chart/full-ring.ts:9`), so a JSON import of the manifest works with the current tsconfig.
- Clock: core has one clock read, the default parameter of `clockSeed` (`src/core/random/random.ts:96`); the UI calls
  it (`src/ui/BasicDrill.tsx:54`). This module reads no clock (A-3).
- Naming pattern: lower-case ids in core (`'premium'`, `'raise'`, `'wrong'`), display text in `*_NAMES` records
  (`src/core/tier/tier.ts:10-16`, `src/core/answer/answer.ts:10-15`).
- Consumers of the record (read for what they expect):
  - TASK-2.5 (E02-S04): stores records, round-trips 1,000 "identical and in answer order"; fixture records written
    through the storage interface. TASK-2.6: store carries a schema version; migrations; "a store from a newer schema
    than the app knows should be treated as unreadable".
  - TASK-7.15: each record "carries the deck id (REQ-042.4)"; deck record (REQ-057.1) is separate.
  - TASK-3.2 AC#4: lesson record has "mode Lesson, lesson id of lesson 1, no deck id, the hand class, cards, answer,
    grade, Major flag, answer time 2300 and timed-out false". TASK-3.12: exclude Lesson "by mode, not by a separate
    flag".
  - TASK-7.5: "Extend E01-S10's record with an optional retry flag".
  - TASK-9.4: card identity is hand class (Basic) or hand class + spot (Advanced); TASK-7.4 lists hand, spot and the
    learner's answer, and takes a median of answer times.
  - TASK-10.4 AC#4/#5 and TASK-6.8: stored record has answer "Time-out", grade Wrong, Major false, timed-out true.
- Tests: Vitest `node` environment, `src/**/*.test.{ts,tsx}` in `npm test` (`vite.config.ts:20-23`); coverage 70%
  overall, 90% for `src/core/**` (`vite.config.ts:39-42`). Baseline on HEAD `376577f`, from the `npm test` runner
  summary (run 2026-12-06): `Test Files 27 passed (27)`, `Tests 117 passed (117)`. Tooling baseline 20 tests (per the
  orchestrator, from the `npm run test:tooling` runner summary; never count with `vitest list`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/grade/grade.ts:39,57` → `gradeBasic`, `gradeAdvanced` for the grade and Major flag (A-2).
  - `src/core/grade/grade.ts:7` → `GradeLevel` for `AnswerRecord.grade`.
  - `src/core/accuracy/accuracy.ts:4` → `GradedAnswer`: `AnswerRecord` extends it, so the compiler proves the
    `grade` / `timedOut` contract.
  - `src/core/cards/cards.ts:24-38` → `formatCard` (validates 0..51 and gives `'Ah'`), `cardRank`, `cardSuit`,
    `RANK_CHARS` for the hand-class check (A-7).
  - `src/core/chart/chart.ts:187` → `chartCell` to check a timed-out card's spot and hand (A-10).
  - `src/core/chart/hand-class.ts:15` → `HAND_CLASSES` to check a hand class.
  - `src/core/grade/grade.ts:14-19` → the 20-character echo pattern for untrusted text in error messages (copy the
    pattern; `echo` is not exported).
  - Tests: `src/core/deal/basic-deal.ts:18` `dealBasicCard` and `src/core/random/random.ts:44` `createRandom` to get
    real cards for each hand; `makeCard` (`src/core/cards/cards.ts:17`) for literal cards.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Persisted field names (§5 `AnswerRecord`): `schemaVersion, answeredAt, mode, hand, cards, spot, answer, grade, major, answerMs, timedOut, chartVersion, deckId, lessonId`; every key always present, absent values are `null` | `undefined`/missing keys; `handClass`, `time`, `answerTimeMs`, `isTimeout` | `grade`/`timedOut` fixed by TASK-1.11; `hand`/`spot`/`major` match existing core names (`AdvancedCard.hand`, `Grade.major`); fixed key set makes JSON and IndexedDB round-trips exact | yes (persisted format) | Q-1 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-2 | `answeredAt`: epoch milliseconds as an integer number | ISO 8601 string | Matches `Date.now()`, `clockSeed(nowMs)`, Leitner due arithmetic (REQ-024) and deck sorting; compact for 1,000+ records | yes (persisted format) | Q-2 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-3 | `answer`: the lower-case id (`'premium'`…`'trash'` for no-spot cards, `'fold'`/`'check'`/`'call'`/`'raise'` for spot cards), or the literal `'Time-out'` (`TIME_OUT_ANSWER`) when the timer ran out | display strings (`'Raise'`, `'Premium'`); time-out as id `'time-out'` or as `null` | Ids survive UI wording changes and match `Tier`/`Answer`; the literal `'Time-out'` makes REQ-008.1 and AC#5/#6 hold as written with no mapping | yes (persisted format) | Q-3 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-4 | `cards`: two 2-character strings from `formatCard`, e.g. `['Ah', 'Kh']`, in the order dealt | `Card` numbers 0..51 (`[50, 46]`) | Readable in storage and devtools, independent of the internal `Card` numbering, and matches the AC text "cards Ah Kh" | yes (persisted format) | Q-4 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-5 | `schemaVersion: 1` on every record (`ANSWER_RECORD_VERSION`), in addition to whatever store-level version TASK-2.6 keeps | store-level version only; field named `v` | Task Notes: "Keep the type versioned for REQ-043.3 migrations"; a migration can tell old records from new ones record by record; ~17 bytes each | yes (persisted format) | Q-5 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-6 | Deck or lesson id: two fields, `deckId: string \| null` and `lessonId: string \| null`, exactly one non-null (Lesson → `lessonId`, else `deckId`); ids are caller-made strings | one `source: {kind: 'deck' \| 'lesson', id}`; one `sourceId` read with `mode` | TASK-3.2 AC#4 says "lesson id of lesson 1, no deck id"; TASK-7.4/9.5 filter "answers with that deck id" with one field compare | yes (persisted format) | Q-6 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-7 | `mode` ids `'basic' \| 'advanced' \| 'focus' \| 'lesson'`; `spot` is a plain `{seat, situation}` object (a copy, `SpotId`) or `null` | capitalised modes; spot as `'HJ raise'` string | Core id convention; `SpotId` reuse lets TASK-9.4 key cards by `hand` + spot without parsing | yes (persisted format; part of Q-1) | Q-1 (auto-accepted, recommended option; autopilot, not a user decision) |
| D-8 | Exported builder API as in §5 (`buildAnswerRecord(card: AnsweredCard): AnswerRecord`) | per-mode builders; a class | One entry point; the record's invariants live in one function | no (internal API) | n/a |

## 5. Design

### Files to create / modify
- `src/core/record/answer-record.ts` — create: types, constants, `buildAnswerRecord`.
- `src/core/chart/full-ring.ts` — modify: `import manifest from './full-ring.manifest.json'` and
  `export const FULL_RING_CHART_VERSION: number = manifest.version;` (with a one-line doc comment). Nothing else
  changes.
- `src/core/record/answer-record.test.ts` — create: SPEC-01..06 (acceptance).
- `src/core/record/answer-record-rules.test.ts` — create: SPEC-07..09 (unit).

### Components, interfaces and data
`src/core/record/answer-record.ts` (pure; imports types and functions from `../grade/grade`, `../accuracy/accuracy`
(type only), `../answer/answer` (type only), `../tier/tier` (type only), `../chart/chart`, `../chart/full-ring`,
`../chart/hand-class`, `../cards/cards`):
```ts
export type RecordMode = 'basic' | 'advanced' | 'focus' | 'lesson';
export const RECORD_MODES: readonly RecordMode[] = ['basic', 'advanced', 'focus', 'lesson'];

/** The stored answer of a card whose timer ran out (REQ-008.1). */
export const TIME_OUT_ANSWER = 'Time-out';
export type RecordedAnswer = Tier | Answer | typeof TIME_OUT_ANSWER;

/** Schema version written on every record (REQ-043.3). */
export const ANSWER_RECORD_VERSION = 1;

/** One answered card as the caller knows it. The caller supplies the clock and the ids. */
export interface AnsweredCard {
  readonly mode: RecordMode;
  readonly hand: HandClass;
  readonly cards: readonly [Card, Card];
  /** null for Basic cards and lesson-1-style Basic practice cards. */
  readonly spot: SpotId | null;
  /** A Tier when spot is null, an Answer when spot is set; null when the answer timer ran out. */
  readonly answer: Tier | Answer | null;
  /** Milliseconds from the card appearing to the answer (or to the time-out). */
  readonly answerMs: number;
  /** Epoch milliseconds when the card was answered, e.g. Date.now() in the caller. */
  readonly answeredAt: number;
  readonly deckId: string | null;
  readonly lessonId: string | null;
}

/** The stored answer record (REQ-042). Plain JSON data: every key present, absent values null. */
export interface AnswerRecord extends GradedAnswer {
  readonly schemaVersion: typeof ANSWER_RECORD_VERSION;
  readonly answeredAt: number;
  readonly mode: RecordMode;
  readonly hand: HandClass;
  readonly cards: readonly [string, string];
  readonly spot: SpotId | null;
  readonly answer: RecordedAnswer;
  readonly grade: GradeLevel;
  readonly major: boolean;
  readonly answerMs: number;
  readonly timedOut: boolean;
  readonly chartVersion: number;
  readonly deckId: string | null;
  readonly lessonId: string | null;
}

/**
 * Builds the record for one answered card, graded against the bundled chart.
 * Throws RangeError for an inconsistent or invalid card (see Error handling).
 */
export function buildAnswerRecord(card: AnsweredCard): AnswerRecord;
```
- Invariants of every returned record: exactly the 14 keys above; `schemaVersion === 1`;
  `chartVersion === FULL_RING_CHART_VERSION`; `timedOut === (answer === 'Time-out')`; `timedOut` ⇒
  `grade === 'wrong' && major === false`; `major` ⇒ `grade === 'wrong'`; `answerMs` is an integer ≥ 0;
  `(deckId === null) !== (lessonId === null)`; `mode === 'lesson'` ⇔ `lessonId !== null`; `mode === 'basic'` ⇒
  `spot === null`; `mode` is `'advanced'` or `'focus'` ⇒ `spot !== null`. `spot` and `cards` are new objects (no
  reference shared with the input). Key order in the object literal follows the interface order above.

### Rules and algorithms
`buildAnswerRecord(card)` checks in this order and throws at the first failure:
1. Ids (A-8): if `mode === 'lesson'`, require `typeof lessonId === 'string' && lessonId !== '' && deckId === null`;
   otherwise require `typeof deckId === 'string' && deckId !== '' && lessonId === null`.
2. Spot (A-8): `mode === 'basic'` requires `spot === null`; `'advanced'` and `'focus'` require `spot !== null`.
3. `answeredAt`: `Number.isSafeInteger(answeredAt) && answeredAt >= 0`.
4. `answerMs`: `Number.isFinite(answerMs) && answerMs >= 0`; stored as `Math.round(answerMs)` (A-4).
5. Hand: `HAND_CLASSES.includes(hand)`.
6. Cards (A-7): `formatCard` each (throws `RangeError('Invalid card: <n>')` outside 0..51); the cards must differ and
   their class must equal `hand`: high = the card with the higher `cardRank` (either if equal); class =
   `RANK_CHARS[rank(high)] + RANK_CHARS[rank(low)]` plus nothing for equal ranks, else `'s'` if `cardSuit` equal,
   else `'o'`.
7. Grade:
   - `answer === null` (timed out): if `spot !== null`, call `chartCell(FULL_RING_CHART, spot.seat, spot.situation,
     hand)` for its check only (A-10); grade `{grade: 'wrong', major: false}`; stored answer `'Time-out'`;
     `timedOut: true`.
   - `spot === null`: `gradeBasic(hand, answer as Tier)`; stored answer = `answer`; `timedOut: false`.
   - otherwise: `gradeAdvanced(spot, hand, answer as Answer)`; stored answer = `answer`; `timedOut: false`.
8. Return the record with `schemaVersion: ANSWER_RECORD_VERSION`, `chartVersion: FULL_RING_CHART_VERSION`,
   `cards: [formatCard(c0), formatCard(c1)]`, `spot: spot === null ? null : {seat, situation}`.

Worked examples (bundled chart v1; cells from `src/core/chart/full-ring.expected.tsv`, tiers from
`src/core/tier/full-ring.tiers.tsv`):

| Input | Cell / tier | Record (selected fields) |
|---|---|---|
| advanced, AKs, cards `[50, 46]` (Ah, Kh), HJ raise, `'raise'`, 1840 ms, deck `'D'` | HJ raise AKs = raise | cards `['Ah','Kh']`, answer `'raise'`, correct, major false, answerMs 1840, timedOut false, chartVersion 1, deckId `'D'`, lessonId null |
| basic, KQo, `'playable'`, deck `'D'` | KQo tier playable | spot null, answer `'playable'`, correct |
| basic, AA, `'strong'`, deck `'D'` | AA premium, not a boundary hand | answer `'strong'`, wrong, major false |
| focus, KQo, HJ raise, `'fold'`, deck `'F'` | HJ raise KQo = fold | spot `{HJ, raise}`, correct, deckId `'F'` |
| lesson, KQo, CO unopened, `'raise'`, lesson `'L'` | CO unopened KQo = raise | spot `{CO, unopened}`, correct, deckId null, lessonId `'L'` |
| advanced, AA, UTG unopened, `null` (timed out), 3000 ms | UTG unopened AA = raise (a Fold here would be Major) | answer `'Time-out'`, wrong, major false, timedOut true, spot kept |
| basic, AKo, `null` (timed out), 3000 ms | AKo premium (a Trash pick would be Major) | answer `'Time-out'`, wrong, major false, timedOut true, spot null |

### Error handling and configuration
All errors are `RangeError` with these exact messages (`<x>` = `String(x)` cut to 20 characters plus `...` when
longer, as in `src/core/grade/grade.ts:14-19`):
- `'<mode> record needs a deck id and no lesson id'` — e.g. `'basic record needs a deck id and no lesson id'`.
- `'lesson record needs a lesson id and no deck id'`.
- `'basic record has no spot'`; `'<mode> record needs a spot'` (advanced, focus).
- `'Invalid answeredAt <x>'`; `'Invalid answerMs <x>'`.
- `'Unknown hand class <x>'`.
- `'Invalid card: <n>'` (from `formatCard`); `'Cards <c1> <c2> are not <hand>'` with `<c1>`, `<c2>` from
  `formatCard`, e.g. `'Cards Ah Kd are not AKs'`, `'Cards Ah Ah are not AA'`.
- Propagated unchanged: `'Unknown tier <x>'` (`gradeBasic`), `'Answer <x> is not legal in <seat> <situation>'`
  (`gradeAdvanced`), `'Chart has no spot <seat> <situation>'` (`chartCell`).
- No configuration.

## 6. Behaviour specification

### SPEC-01: An Advanced answer is recorded with every field
- Verifies: AC#1
- Behaviour: Given `{mode:'advanced', hand:'AKs', cards:[makeCard(12,2), makeCard(11,2)], spot:{seat:'HJ', situation:'raise'}, answer:'raise', answerMs:1840, answeredAt:1765000000000, deckId:'D', lessonId:null}`, When `buildAnswerRecord` runs, Then the result deep-equals exactly `{schemaVersion:1, answeredAt:1765000000000, mode:'advanced', hand:'AKs', cards:['Ah','Kh'], spot:{seat:'HJ', situation:'raise'}, answer:'raise', grade:'correct', major:false, answerMs:1840, timedOut:false, chartVersion:1, deckId:'D', lessonId:null}` (`toStrictEqual`).
- Verification: acceptance `src/core/record/answer-record.test.ts::an Advanced answer records time, mode, hand, cards, spot, answer, grade, Major, answer time, time-out, chart version and deck id`

### SPEC-02: A Basic answer has no spot and records the picked tier
- Verifies: AC#2
- Behaviour: Given a Basic card KQo with cards `[makeCard(11,0), makeCard(10,1)]` (Kc Qd), answer `'playable'`, spot null, deck `'D'`, When built, Then `mode` is `'basic'`, `spot` is `null`, `answer` is `'playable'`, `grade` `'correct'`, `major` false, `cards` `['Kc','Qd']`, `deckId` `'D'`, `lessonId` null. And given AA (`[makeCard(12,0), makeCard(12,3)]`) picked `'strong'`, Then `answer` is `'strong'`, `grade` `'wrong'`, `major` false.
- Verification: acceptance `src/core/record/answer-record.test.ts::a Basic answer has no spot and records the picked tier`

### SPEC-03: A Focus answer records its spot and Focus deck id
- Verifies: AC#3
- Behaviour: Given `{mode:'focus', hand:'KQo', cards:[makeCard(11,2), makeCard(10,0)], spot:{seat:'HJ', situation:'raise'}, answer:'fold', deckId:'F', lessonId:null, …}`, When built, Then `mode` is `'focus'`, `spot` equals `{seat:'HJ', situation:'raise'}`, `grade` `'correct'`, `deckId` `'F'`, `lessonId` null.
- Verification: acceptance `src/core/record/answer-record.test.ts::a Focus answer records its spot and the Focus deck id`

### SPEC-04: A lesson practice answer records mode Lesson, its spot and the lesson id
- Verifies: AC#4
- Behaviour: Given `{mode:'lesson', hand:'KQo', cards:[makeCard(11,1), makeCard(10,3)], spot:{seat:'CO', situation:'unopened'}, answer:'raise', answerMs:2300, deckId:null, lessonId:'L', …}`, When built (with `answeredAt:1765000000000`), Then the result `toStrictEqual`s exactly `{schemaVersion:1, answeredAt:1765000000000, mode:'lesson', hand:'KQo', cards:['Kd','Qs'], spot:{seat:'CO', situation:'unopened'}, answer:'raise', grade:'correct', major:false, answerMs:2300, timedOut:false, chartVersion:1, deckId:null, lessonId:'L'}`. And a lesson Basic practice card (spot null, KQo, `'playable'`, lesson `'L'`) builds with `spot` null and `grade` `'correct'`.
- Verification: acceptance `src/core/record/answer-record.test.ts::a lesson practice answer records mode Lesson, its spot and the lesson id`

### SPEC-05: A timed-out Advanced card is Wrong, not Major, answer "Time-out"
- Verifies: AC#5
- Behaviour: Given `{mode:'advanced', hand:'AA', cards:[makeCard(12,0), makeCard(12,1)], spot:{seat:'UTG', situation:'unopened'}, answer:null, answerMs:3000, deckId:'D', …}`, `answeredAt:1765000000000`, `lessonId:null`, When built, Then the result `toStrictEqual`s exactly `{schemaVersion:1, answeredAt:1765000000000, mode:'advanced', hand:'AA', cards:['Ac','Ad'], spot:{seat:'UTG', situation:'unopened'}, answer:'Time-out', grade:'wrong', major:false, answerMs:3000, timedOut:true, chartVersion:1, deckId:'D', lessonId:null}`, and `TIME_OUT_ANSWER === 'Time-out'`. (Fold in this cell would be Major, so a builder that grades a time-out as Fold fails here.)
- Verification: acceptance `src/core/record/answer-record.test.ts::a timed-out Advanced card is recorded Wrong, not Major, with answer Time-out`

### SPEC-06: A timed-out Basic card is Wrong, not Major, answer "Time-out"
- Verifies: AC#6
- Behaviour: Given a Basic card AKo (`[makeCard(12,3), makeCard(11,1)]`), `answer:null`, `answerMs:3000`, deck `'D'`, When built, Then `answer` is `'Time-out'`, `grade` `'wrong'`, `major` false, `timedOut` true, `spot` null. And `accuracyOf([thatRecord, theSpec02KQoRecord])` (passing the records unchanged) gives `answered` 2, `correct` 1, `wrong` 1.
- Verification: acceptance `src/core/record/answer-record.test.ts::a timed-out Basic card is recorded Wrong, not Major, with answer Time-out`

### SPEC-07: Every answer over the whole chart is graded as the graders grade it
- Verifies: AC#1, AC#2, AC#3, AC#4
- Behaviour: Given every hand in `HAND_CLASSES` with cards from `dealBasicCard(createRandom(1), hand)`, When built as `basic` with each of the 5 tiers, Then `{grade, major}` equals `gradeBasic(hand, tier)` and `answer` equals the tier (845 cases). Given every spot in `DRILLABLE_SPOTS`, every hand and every answer in `legalAnswers(spot)`, When built as `advanced` (and, for the first hand of each spot, also as `focus` and `lesson`), Then `{grade, major}` equals `gradeAdvanced(spot, hand, answer)`, `answer` equals the input, `timedOut` false (23,660 Advanced cases). The expected values come from `gradeBasic` / `gradeAdvanced` (separately verified against fixtures in TASK-1.4/1.8), never from `buildAnswerRecord`. In every case the invariants of §5 hold, asserted explicitly: `schemaVersion === 1`; `cards` is two strings each matching `/^[2-9TJQKA][cdhs]$/`; exactly one of `deckId` / `lessonId` is a non-empty string and the other is `null` (`lessonId` set iff `mode === 'lesson'`).
- Verification: unit `src/core/record/answer-record-rules.test.ts::grades every Basic and Advanced answer exactly as gradeBasic and gradeAdvanced`

### SPEC-08: The persisted shape is fixed, versioned and plain data
- Verifies: AC#1, AC#5
- Behaviour: Given the SPEC-01 and SPEC-05 inputs, When built, Then `Object.keys(record)` equals exactly `['schemaVersion','answeredAt','mode','hand','cards','spot','answer','grade','major','answerMs','timedOut','chartVersion','deckId','lessonId']`; `JSON.parse(JSON.stringify(record))` and `structuredClone(record)` each `toStrictEqual` the record; `ANSWER_RECORD_VERSION` is 1; `FULL_RING_CHART_VERSION` equals `manifest.version` from `src/core/chart/full-ring.manifest.json` (1) and `record.chartVersion` equals it; `record.spot` is not the same object as the input spot; `RECORD_MODES` equals `['basic','advanced','focus','lesson']`; `typeof record.cards[0]` and `[1]` are `'string'` (SPEC-01: `['Ah','Kh']`); the SPEC-05 record's `answer` is exactly `'Time-out'` (not `'time-out'`, not `null`); in both records exactly one of `deckId` / `lessonId` is non-null. `answerMs` 1840.4 → 1840, 1840.5 → 1841, 0 → 0. Building the same input twice gives deep-equal records (no hidden clock).
- Verification: unit `src/core/record/answer-record-rules.test.ts::the record is a fixed, versioned, plain-data shape`

### SPEC-09: Inconsistent or invalid cards throw a RangeError
- Verifies: AC#2, AC#3, AC#4
- Behaviour: Given a valid SPEC-01/02/04 input with one change, When built, Then it throws `RangeError` with exactly: basic with `deckId:null` → `'basic record needs a deck id and no lesson id'`; advanced with `deckId:'D', lessonId:'L'` → `'advanced record needs a deck id and no lesson id'`; basic with `deckId:''` → the same basic message; lesson with `deckId:'D'` → `'lesson record needs a lesson id and no deck id'`; basic with a spot → `'basic record has no spot'`; focus with `spot:null` → `'focus record needs a spot'`; `answeredAt` −1, 1.5 or NaN → `'Invalid answeredAt -1'` / `'Invalid answeredAt 1.5'` / `'Invalid answeredAt NaN'`; `answerMs` −1 or Infinity → `'Invalid answerMs -1'` / `'Invalid answerMs Infinity'`; hand `'AKx'` → `'Unknown hand class AKx'`; cards `[52, 46]` → `'Invalid card: 52'`; AKs with Ah Kd → `'Cards Ah Kd are not AKs'`; AA with Ah Ah → `'Cards Ah Ah are not AA'`; AKs given as Kh Ah (reversed) builds and keeps `['Kh','Ah']`; basic answer `'raise'` → `'Unknown tier raise'`; HJ raise answer `'check'` → `'Answer check is not legal in HJ raise'`; timed-out card with spot `{seat:'BB', situation:'unopened'}` → `'Chart has no spot BB unopened'`.
- Verification: unit `src/core/record/answer-record-rules.test.ts::rejects inconsistent or invalid cards with a RangeError`

### SPEC-10: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When the command runs, Then each part exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 29 passed (29)` and `Tests 126 passed (126)` (27 files / 117 tests existing + 2 files / 9 tests new). Coverage thresholds pass (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/record/answer-record.ts` at 100% lines. `npm run test:tooling` passes with 20 tests. Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-11: No screen, control, request, clock read, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch after the build commit, When the command runs, Then the diff against base `376577f73444b1fd65fc8f5ecec1782d6303966b` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/record/**` and `src/core/chart/full-ring.ts`; the module exists; and nothing in `src/core/record` (tests included) uses a network API, a dynamic import or a clock (`Date.now`, `new Date`, `performance.`). No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks, and DoD#7 needs no README change (A-11). **Orchestrator step**: run after the build commit and record the result. (Dry-run on HEAD `376577f` before the build: the diff part passes, `test -f` fails, as expected.)
- Verification: command `test -z "$(git diff --name-only 376577f73444b1fd65fc8f5ecec1782d6303966b -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/record' ':!src/core/chart/full-ring.ts')" && test -f src/core/record/answer-record.ts && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(|Date\.now|new Date|performance\." src/core/record`

## 7. Edge cases
- Time-out vs answered, both kinds of card: SPEC-05, SPEC-06; time-out with an unknown spot: SPEC-09.
- Lesson cards with and without a spot: SPEC-04.
- Mode/id/spot mismatches, empty ids: SPEC-09.
- Fractional, zero, negative, NaN, infinite times: SPEC-08 (rounding, 0), SPEC-09 (rejects).
- Cards in reverse order, duplicate cards, cards of another class, out-of-range cards: SPEC-09.
- Wrong answer kind for the card (tier on a spot card, Advanced answer on a Basic card), illegal Check: SPEC-09.
- Non-drillable chart spots (e.g. UTG raise) are graded like any chart spot, as `gradeAdvanced` does (TASK-1.8 A-4).
- Duplicates (the same card answered twice): two separate records by design; the store keeps both.
- Concurrency, persistence, interruption, permissions, dependency failure: N/A — synchronous, pure, no I/O.

## 8. Security considerations
- Trust boundary: inputs come from in-app code (drill screens), not from users or storage; the builder still fails
  closed (SPEC-09) so a bug cannot persist a malformed record. Untrusted text in messages is cut to 20 characters.
- Records stay on the device (REQ-043.6); this module has no network, storage or logging (SPEC-11).
- No randomness in the module (tests use the seeded source only to deal cards). No secrets, no new dependency.

## 9. Non-functional
- `buildAnswerRecord` is O(1) apart from `HAND_CLASSES.includes` (169) and the graders. SPEC-07's ~24,500 builds
  run in well under 2 s in `npm test` (TASK-1.8's 23,660-case property test runs in the normal suite). No slow test.
- Record size: ~250 bytes as JSON; 1,000 records ≈ 250 kB.
- Coverage: `answer-record.ts` 100% lines (SPEC-10).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/record` and the scenario
  below.
- New tests (path → SPEC ids):
  - `src/core/record/answer-record.test.ts` → SPEC-01..06 (acceptance), 6 tests.
  - `src/core/record/answer-record-rules.test.ts` → SPEC-07..09 (unit), 3 tests.
  - Plain `it(...)` with loops inside, not `it.each`, so the counts hold. Expected totals (confirm from runner
    summaries): `npm test` 27 + 2 = 29 files, 117 + 9 = 126 tests; `npm run test:tooling` 20 (unchanged). Run
    `npm run test:tooling` once before handing back, since its sandbox copies `src/core`.
  - Tests must not use `Date.now`, `new Date` or `performance.` (SPEC-11 greps the test files too); use literal
    `answeredAt` values.
  - SPEC-08 imports the manifest with `import manifest from '../chart/full-ring.manifest.json'`.
- End-to-end scenario for the Judge (predicted mutant outcomes reasoned from the chart and tier fixtures cited in §5;
  the judge confirms each):
  1. The command in SPEC-10 is green with the counts above; SPEC-11's command passes.
  2. Grade a time-out as `gradeAdvanced(spot, hand, 'fold')` / `gradeBasic(hand, 'trash')`: SPEC-05 fails (AA UTG
     unopened is a raise cell → Fold is Major) and SPEC-06 fails (AKo premium → Trash is 4 steps → Major). Revert.
  3. Store the time-out answer as `'time-out'`: SPEC-05, SPEC-06 fail. Revert.
  4. Store `cards` as numbers: SPEC-01 fails. Revert.
  5. Grade lesson cards always with `gradeBasic`: SPEC-04 throws `Unknown tier raise`. Revert.
  6. Drop `Math.round` on `answerMs`: SPEC-08 fails (1840.4). Revert.
  7. Drop the cards-match-hand check: SPEC-09 fails (`Cards Ah Kd are not AKs`). Revert.
  8. Rename `timedOut` to `timeout`: typecheck fails (`AnswerRecord extends GradedAnswer` and SPEC-06's
     `accuracyOf` call) and SPEC-01/08 fail. Revert.

## 11. Open questions
None open. Q-1..Q-6 were auto-accepted in autopilot with the recommended option each (see `qa.md`); they were not
answered by the user and are listed for review in the autopilot report:
- Q-1 (D-1, D-7): field names `schemaVersion, answeredAt, mode, hand, cards, spot, answer, grade, major, answerMs, timedOut, chartVersion, deckId, lessonId`; every key always present, absent values `null`; modes `basic/advanced/focus/lesson`; spot `{seat, situation}` or `null`. Pinned by SPEC-01, SPEC-08.
- Q-2 (D-2): `answeredAt` is integer epoch milliseconds. Pinned by SPEC-01, SPEC-09.
- Q-3 (D-3): answers are lower-case ids plus the literal `'Time-out'` (`TIME_OUT_ANSWER`). Pinned by SPEC-05, SPEC-06, SPEC-08.
- Q-4 (D-4): cards stored as `['Ah','Kh']` strings from `formatCard`. Pinned by SPEC-01, SPEC-08.
- Q-5 (D-5): `schemaVersion: 1` (`ANSWER_RECORD_VERSION`) on every record. Pinned by SPEC-01, SPEC-07, SPEC-08.
- Q-6 (D-6): two nullable strings `deckId` / `lessonId`, exactly one set (Lesson → `lessonId`, else `deckId`). Pinned by SPEC-04, SPEC-07, SPEC-08, SPEC-09.
- Scope concern (not spec content): Q-1 makes every key always present, so TASK-7.5's retry flag must not be an optional
  key. The orchestrator has added a note to TASK-7.5: add `retry` as an always-present boolean, and either bump
  `schemaVersion` with a migration (default false) or have readers treat a missing value as false. Nothing changes in
  this task.

## 12. Clarifications log
See `doit/TASK-1.9/qa.md`.
