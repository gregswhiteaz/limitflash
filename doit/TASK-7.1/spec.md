# Spec: TASK-7.1 — Schedule each card in five Leitner boxes

Status: READY (approved 2026-12-06)
Task: TASK-7.1 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-024 (REQ-024.1–REQ-024.5) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.1, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure scheduling module `src/core/schedule/schedule.ts`. It names each card with a string key,
moves a card between Leitner boxes 1–5 on each graded answer, computes the card's due time from an injected clock
reading, and lists the due cards. It also defines the plain-JSON schedule value that later stories write to the
existing `schedules` store, along with a guard that validates a stored value. There is no UI and no storage
wiring. TASK-7.2 (deck builder), TASK-7.3 / TASK-7.15 (updating the box after each answer), TASK-7.5 (retries skip
the box) and the lesson stories use it.

## 2. Scope
- In scope:
  - `src/core/schedule/schedule.ts`: `Box`, `BOXES`, `DAY_MS`, `BOX_INTERVAL_DAYS`, `CardSchedule`, `cardKey`,
    `scheduleAnswer`, `isDue`, `DueCard`, `dueCards`, `isCardSchedule`.
  - `src/core/schedule/schedule.test.ts`: acceptance tests for AC#1–AC#8 (8 tests).
  - `src/core/schedule/schedule-rules.test.ts`: unit tests for the 24 h day, clock-back box 1, invalid clock,
    the stored-value guard, due ordering and key format (6 tests).
- Not doing (owner in brackets):
  - Writing or reading schedules in IndexedDB, and calling `scheduleAnswer` after an answer [TASK-7.3, TASK-7.15].
    `loadProgress` keeps returning schedules as raw `StoredValue`s. Validating them with `isCardSchedule` on
    load is not part of this task [TASK-7.15 / TASK-7.2].
  - Deck composition: the 60% due share, new cards, mode/level/Focus filters, and splitting due cards by mode
    [TASK-7.2]. No `parseCardKey` (key → hand/spot). Add it when TASK-7.2 needs it.
  - Skipping retry cards [TASK-7.5: the caller does not call `scheduleAnswer` for a retry]. Lesson practice is
    scheduled by its caller like a drill card (REQ-014.2) [TASK-3.2].
  - Missed-card recall [TASK-9.4: computed from the answer history, not from schedules].
  - Any schema migration, store, UI, route, screen, CSS, e2e, CI, npm script, lint/vite/playwright config,
    README or tooling change. No new dependency. No change to any existing file. No slow test: the module is
    O(n) over at most 169 + 47 × 169 = 8,112 cards, so there is nothing to time.
- Scope budget: files=3, lines=380   (schedule.ts ~120; schedule.test.ts ~150; schedule-rules.test.ts ~110)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | A "day" is exactly 24 h: `dueAt = anchor + BOX_INTERVAL_DAYS[box] × 86_400_000` ms, computed on epoch milliseconds. It is not a local calendar-day offset. Across a DST change, a box-2 card answered at 12:00 local time is due at 13:00 (spring forward) or 11:00 (fall back) local wall-clock time | yes: `dueAt` is stored per card, so a later change of rule only affects future answers | Every AC example (`2026-01-10 12:00` → `01-11`, `01-13`, `01-17`, `01-31 12:00`) is an exact 24 h multiple and falls in January, with no DST change in the window, so both models agree on the ACs. 24 h arithmetic does not depend on the time zone. That keeps the module pure and its tests deterministic on any CI time zone, with no `Date` local-time APIs. A ±1 h shift on a 1–21 day interval is not observable: decks list cards that are due *by now* (REQ-025.1), and no screen shows a due time | Local calendar days via `Date#setDate` (keeps the wall-clock hour, but depends on the time zone and is untestable without setting `TZ`); start of the local day |
| A-2 | The clock is injected as a `now: number` argument (epoch ms), not as a `Clock` object. The "fake clock" in tests is a fixed `Date.parse('2026-01-10T12:00:00Z')`. Test fixtures write AC times as UTC | yes | Same pattern as `clockSeed(nowMs)` (`src/core/random/random.ts:96`) and `AnsweredCard.answeredAt` (`src/core/record/answer-record.ts:32`), where the caller reads the clock. With A-1 the results are the same instants in every time zone | A `Clock { now(): number }` interface; vitest fake timers |
| A-3 | The grade input is `GradeLevel` (`'correct' \| 'acceptable' \| 'wrong'`), i.e. `AnswerRecord.grade`. A time-out is already `'wrong'` there (`src/core/record/answer-record.ts:126-128`) | yes | The box rule only depends on the level. `major` does not matter. Callers hold the stored record | Take the whole `Grade` or `AnswerRecord` |
| A-4 | `dueCards` returns the due cards ordered by `dueAt` ascending, ties broken by key in ascending code-unit order. It never mutates its input | yes | REQ-025.1 deals due cards "oldest due first". A total order keeps TASK-7.2's "same seed and same state → same deck" (TASK-7.2 AC#7) independent of map insertion order | Map order; leave sorting to TASK-7.2 |
| A-5 | `isCardSchedule` checks the shape and the per-field ranges only. It does not check that `dueAt === answeredAt + interval(box)` | yes | Same rule as `isAnswerRecord` (its A-11, `src/core/record/answer-record.ts:166`). A later interval change must not turn existing stored schedules into "unreadable" | Cross-field check |
| A-6 | `scheduleAnswer` throws `RangeError('Invalid now <echo>')` when `now` is not a safe integer ≥ 0. There is no runtime check of the grade or the previous schedule: both are typed, and stored values go through `isCardSchedule` first | yes | Same validation and message style as `answeredAt` in `buildAnswerRecord` (`src/core/record/answer-record.ts:113-114`) | Clamp; return null |
| A-7 | No README change (DoD#7) | yes | Nothing a user runs or sees changes. README "Pure modules" already names scheduling (`README.md:150-154`) | A line about boxes |

## 3. Current system
- Storage already has a `schedules` object store with out-of-line **string keys** and `StoredValue` (plain JSON)
  values (`src/storage/progress-store.ts:15`, `:23-29`). It is created empty at schema version 1
  (`progress-store.ts:82-101`), loaded as `LoadedProgress.schedules: ReadonlyMap<string, StoredValue>`
  (`src/storage/app-storage.ts:11`, `:50`), written with `putEntry('schedules', key, value)`
  (`progress-store.ts:38`), and cleared on reset (`progress-store.ts:55-61`). No code writes a schedule yet, and
  no value shape is defined anywhere (`grep -rn schedul src` finds only those storage lines). **This story defines
  the persisted value shape → Q-1.**
- Card key format: the task Notes give `'basic:<class>'` / `'adv:<seat>:<situation>:<class>'` (`task.md:161`).
  No `Seat` (`src/core/chart/chart.ts:3`), `Situation` (`chart.ts:4-12`) or hand class (`hand-class.ts:15`)
  contains `:`, so the key can be split without ambiguity. Focus cards are Advanced cards (task description), and
  lesson cards follow their spot (REQ-014.2), so the key depends only on `(hand, spot | null)`.
- Time fields: `AnswerRecord.answeredAt` is epoch ms, a safe integer ≥ 0, read from the clock by the caller
  (`src/core/record/answer-record.ts:31-32`, `:113`; `src/ui/AdvancedDrill.tsx:97` uses `Date.now()`).
- Grades: `GradeLevel` (`src/core/grade/grade.ts:7`). A time-out is recorded as `grade: 'wrong'`
  (`answer-record.ts:126-128`).
- REQ-048.1 is enforced on `src/core/**` by the `pure-modules` lint block (`eslint.config.js:9`, `:64-77`):
  imports of storage, UI, React or IndexedDB fail lint. So the module must not import `StoredValue` from
  `src/storage` and defines its own `CardSchedule` type instead.
- Tests: Vitest `node` environment. `src/**/*.test.{ts,tsx}` run in `npm test`, and `*.slow.test.*` only with
  `SLOW_TESTS=1` (`vite.config.ts:6-25`). Coverage is ≥ 70% lines overall and ≥ 90% for `src/core/**`
  (`vite.config.ts:38-41`). Baseline today on `f1fce74` (runner summary of `npm test`): `Test Files 85 passed
  (85)`, `Tests 333 passed (333)`.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts:22` → `SpotId` (seat + situation) as the `cardKey` spot argument.
  - `src/core/chart/hand-class.ts:2` → `HandClass` type.
  - `src/core/grade/grade.ts:7` → `GradeLevel` as the grade input (A-3).
  - `src/core/record/answer-record.ts:77-80` → copy the `echo` pattern (20-char cut) for the error message. It is
    module-private there, so copy the 3 lines (the same was done in `grade.ts:16`). Do not export it.
  - `src/core/record/answer-record.ts:153-160` → `isPlainObject` / `hasExactKeys` pattern for `isCardSchedule`
    (module-private there, so re-implement locally in ~6 lines).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Persisted schedule: key `cardKey(hand, spot)` = `basic:<hand>` or `adv:<seat>:<situation>:<hand>`, and value `{ box: 1–5, dueAt: <epoch ms>, answeredAt: <epoch ms> }` with exactly these three keys, all integers. There is no per-value `schemaVersion`: the database version is the schema version (REQ-043.3, `progress-store.ts:1-2`), as for settings | (b) add `schemaVersion: 1` like answer records; (c) store `{ box, answeredAt }` and derive `dueAt`; (d) add an answer count or history | Q-1 answered (a): `{ box, dueAt, answeredAt }` under the task-Notes key, no per-value version | yes | Approved by Q-1 |
| D-2 | `answeredAt` stores the **anchor**: `max(now, previous.answeredAt)`, which never decreases. `dueAt = anchor + interval(box)` | Store the raw clock reading | Task Notes: "Compute the next due time from the later of now and the card's last answer time". If the raw reading were stored, a clock moved back would lower the anchor, and the next answer would land earlier than it should (REQ-024.5) | no (inside D-1's shape) | n/a |
| D-3 | Due means `now >= dueAt` (inclusive) | `now > dueAt` | AC#5: due at exactly 12:00, not at 11:59 | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/schedule/schedule.ts` — create: box/interval constants, card key, schedule transition, due check,
  due listing and the stored-value guard.
- `src/core/schedule/schedule.test.ts` — create: SPEC-01 … SPEC-08 (acceptance).
- `src/core/schedule/schedule-rules.test.ts` — create: SPEC-09 … SPEC-14 (unit).

### Components, interfaces and data
`src/core/schedule/schedule.ts` is pure. It imports only the types `SpotId` (`../chart/chart`), `HandClass`
(`../chart/hand-class`) and `GradeLevel` (`../grade/grade`).
```ts
/** A Leitner box (REQ-024). */
export type Box = 1 | 2 | 3 | 4 | 5;
export const BOXES: readonly Box[]; // [1, 2, 3, 4, 5]

/** One day: exactly 24 h in ms (A-1). */
export const DAY_MS = 86_400_000;

/** Days until due after landing in each box (REQ-024.3). */
export const BOX_INTERVAL_DAYS: Readonly<Record<Box, number>>; // { 1: 0, 2: 1, 3: 3, 4: 7, 5: 21 }

/** One card's schedule; also the stored value under its cardKey in the `schedules` store (D-1). */
export interface CardSchedule {
  readonly box: Box;
  /** Epoch ms when the card is next due. */
  readonly dueAt: number;
  /** Epoch ms the due time was computed from: the later of the answer's clock reading and the previous
   *  answeredAt (never decreases, D-2). */
  readonly answeredAt: number;
}

/** 'basic:<hand>' when spot is null, else 'adv:<seat>:<situation>:<hand>' (REQ-024.4). */
export function cardKey(hand: HandClass, spot: SpotId | null): string;

/** The schedule after one graded, non-retry answer at `now` (REQ-024.1–.3, .5). previous undefined = never
 *  answered. Throws RangeError('Invalid now <echo>') unless now is a safe integer ≥ 0. Returns a new object. */
export function scheduleAnswer(
  previous: CardSchedule | undefined,
  grade: GradeLevel,
  now: number,
): CardSchedule;

/** True when now >= schedule.dueAt (D-3). */
export function isDue(schedule: CardSchedule, now: number): boolean;

export interface DueCard {
  readonly key: string;
  readonly schedule: CardSchedule;
}

/** Every due card, oldest dueAt first, ties by key ascending (A-4). Does not mutate `schedules`. */
export function dueCards(schedules: ReadonlyMap<string, CardSchedule>, now: number): DueCard[];

/** True when `value` (e.g. read back from storage) is a plain object with exactly the keys box, dueAt and
 *  answeredAt, box in BOXES, and dueAt and answeredAt safe integers ≥ 0. No cross-field check (A-5).
 *  Never throws. */
export function isCardSchedule(value: unknown): value is CardSchedule;
```

### Rules and algorithms
- `cardKey`: `spot === null ? `basic:${hand}` : `adv:${spot.seat}:${spot.situation}:${hand}``. Examples: `basic:AKs`,
  `adv:HJ:raise:AKs`, `adv:CO:unopened:AKs`, `adv:UTG+1:unopened:72o`.
- `scheduleAnswer(previous, grade, now)`:
  1. Validate `now` (A-6).
  2. `box` (REQ-024.1, .2):
     - `previous === undefined`: `correct` → 2; `acceptable` or `wrong` → 1.
     - otherwise: `correct` → `min(previous.box + 1, 5)`; `acceptable` → `previous.box`; `wrong` → 1.
  3. `anchor = previous === undefined ? now : max(now, previous.answeredAt)` (D-2).
  4. Return `{ box, dueAt: anchor + BOX_INTERVAL_DAYS[box] * DAY_MS, answeredAt: anchor }`.
- Worked examples (T = `2026-01-10T12:00Z` = 1768046400000):
  | previous | grade | now | → box | dueAt | answeredAt |
  |---|---|---|---|---|---|
  | none | correct | T | 2 | `2026-01-11T12:00Z` | T |
  | none | wrong | T | 1 | T | T |
  | box 2, answeredAt `01-09T12:00Z` | correct | T | 3 | `2026-01-13T12:00Z` | T |
  | box 3, answeredAt `01-06T12:00Z` | correct | T | 4 | `2026-01-17T12:00Z` | T |
  | box 4 or 5 | correct | T | 5 | `2026-01-31T12:00Z` | T |
  | box 3, answeredAt T | correct | `2026-01-08T12:00Z` | 4 | `2026-01-17T12:00Z` | T |
  | box 3, answeredAt T | wrong | `2026-01-08T12:00Z` | 1 | T | T |
- `isDue(s, now) = now >= s.dueAt`.
- `dueCards`: collect `[key, schedule]` with `isDue`, sort by `dueAt` then key (`a < b ? -1 : a > b ? 1 : 0`), and
  map them to `{ key, schedule }`. The schedule objects are returned as stored, not copied or changed.

### Error handling and configuration
- `scheduleAnswer`: `RangeError(`Invalid now ${echo(now)}`)` for NaN, ±Infinity, a fraction, a negative number or a
  value above `Number.MAX_SAFE_INTEGER`. `echo` cuts `String(value)` to 20 chars plus `...`, as in
  `answer-record.ts:77-80`.
- `isDue` and `dueCards` take typed input and do not throw. `isCardSchedule` never throws.
- No configuration. The intervals are constants from REQ-024.3.

## 6. Behaviour specification

Fixtures: `const at = (iso: string) => Date.parse(iso)` with UTC ISO strings, for example `at('2026-01-10T12:00:00Z')` (A-2).
Use plain `it(...)` with literal tables inside, not `it.each`, so the test counts hold.

### SPEC-01: A first answer puts a card in box 2 if Correct, box 1 otherwise
- Verifies: AC#1
- Behaviour: Given `cardKey('AKs', null)`, `cardKey('72o', null)` and `cardKey('T9s', null)` never answered (`previous` undefined), When `scheduleAnswer(undefined, 'correct', T)` / `(undefined, 'acceptable', T)` / `(undefined, 'wrong', T)` run with T = `2026-01-10T12:00Z`, Then the boxes are 2, 1 and 1 respectively, and each result's `answeredAt` is T.
- Verification: acceptance `src/core/schedule/schedule.test.ts::a never-answered card goes to box 2 if Correct and box 1 if Acceptable or Wrong`

### SPEC-02: From box 3, Correct moves up, Acceptable stays and Wrong drops to box 1
- Verifies: AC#2
- Behaviour: Given a card `{ box: 3, answeredAt: 2026-01-06T12:00Z, dueAt: 2026-01-09T12:00Z }`, When it is answered at T `correct`, `acceptable` and `wrong` (three separate calls on the same previous), Then the boxes are 4, 3 and 1, with `dueAt` `2026-01-17T12:00Z`, `2026-01-13T12:00Z` and T respectively. The previous object is unchanged (deep-equal to a copy taken before).
- Verification: acceptance `src/core/schedule/schedule.test.ts::a box 3 card moves to box 4 on Correct, stays on Acceptable and drops to box 1 on Wrong`

### SPEC-03: Correct in box 5 stays in box 5
- Verifies: AC#3
- Behaviour: Given a card `{ box: 5, answeredAt: 2025-12-20T12:00Z, dueAt: 2026-01-10T12:00Z }`, When it is answered `correct` at T, Then the result is `{ box: 5, dueAt: 2026-01-31T12:00Z, answeredAt: T }`.
- Verification: acceptance `src/core/schedule/schedule.test.ts::a box 5 card answered Correct stays in box 5`

### SPEC-04: Each box sets the due time 0, 1, 3, 7 or 21 days after the answer
- Verifies: AC#4
- Behaviour: Given the fake clock at T = `2026-01-10T12:00Z`, When a card lands in box 1 (`undefined`, wrong), box 2 (`undefined`, correct), box 3 (box 2 previous, correct), box 4 (box 3 previous, correct) and box 5 (box 4 previous, correct), where every previous has `answeredAt` `2026-01-01T12:00Z` (before T), Then `dueAt` equals `at('2026-01-10T12:00:00Z')`, `at('2026-01-11T12:00:00Z')`, `at('2026-01-13T12:00:00Z')`, `at('2026-01-17T12:00:00Z')` and `at('2026-01-31T12:00:00Z')` respectively, and `BOXES.map((b) => BOX_INTERVAL_DAYS[b])` equals `[0, 1, 3, 7, 21]`.
- Verification: acceptance `src/core/schedule/schedule.test.ts::a card landing in box 1 to 5 at 2026-01-10 12:00 is due at once, after 1, 3, 7 or 21 days`

### SPEC-05: A card is due exactly at its due time, not a minute before
- Verifies: AC#5
- Behaviour: Given the card `scheduleAnswer(undefined, 'correct', T)` (box 2, due `2026-01-11T12:00Z`), When `isDue` is read at `2026-01-11T11:59Z` and at `2026-01-11T12:00Z`, Then it is `false` then `true`. `dueCards(new Map([[key, s]]), …)` is `[]` at 11:59 and lists that one key at 12:00.
- Verification: acceptance `src/core/schedule/schedule.test.ts::a box 2 card due 2026-01-11 12:00 is not due at 11:59 and is due at 12:00`

### SPEC-06: The same hand in Basic and in two Advanced spots is three separate cards
- Verifies: AC#6
- Behaviour: Given AKs answered as a Basic card (`correct` at T), in `{ seat: 'HJ', situation: 'raise' }` (`wrong` at T) and in `{ seat: 'CO', situation: 'unopened' }` (`correct` at `2026-01-09T12:00Z`, then `correct` at T), each stored in one `Map` under `cardKey(hand, spot)`, When the schedules are read, Then the map has exactly 3 entries, keyed `'basic:AKs'`, `'adv:HJ:raise:AKs'` and `'adv:CO:unopened:AKs'`, with boxes 2, 1 and 3 and `dueAt` `2026-01-11T12:00Z`, T and `2026-01-13T12:00Z` respectively.
- Verification: acceptance `src/core/schedule/schedule.test.ts::AKs in Basic, HJ raise and CO unopened are three cards with their own box and due time`

### SPEC-07: A clock moved back never brings the next due time forward
- Verifies: AC#7
- Behaviour: Given a card answered `correct` into box 3 at T = `2026-01-10T12:00Z` (from a box 2 previous), so it is `{ box: 3, dueAt: 2026-01-13T12:00Z, answeredAt: T }`, When the clock reads `2026-01-08T12:00Z` and it is answered `correct` again, Then the result has box 4, `dueAt >= at('2026-01-17T12:00:00Z')` (exactly that value) and `answeredAt` still T.
- Verification: acceptance `src/core/schedule/schedule.test.ts::a box 3 card answered Correct after the clock moved back two days is due no earlier than 2026-01-17 12:00`

### SPEC-08: Listing due cards after the clock moved back 5 days lowers no due time
- Verifies: AC#8
- Behaviour: Given stored schedules built with `scheduleAnswer` at T = `2026-01-10T12:00Z` and earlier: `basic:AKs` box 1 (wrong at `01-08T12:00Z`, due `01-08T12:00Z`), `basic:72o` box 2 (correct at `01-09T12:00Z`, due `01-10T12:00Z`), `basic:QJs` box 2 (correct at T, due `01-11T12:00Z`), `adv:CO:unopened:AKs` box 3 (due `01-13T12:00Z`), all JSON round-tripped (`JSON.parse(JSON.stringify(...))`) and accepted by `isCardSchedule`, When `dueCards` runs at T and then at T − 5 days (`2026-01-05T12:00Z`), Then at T it lists `['basic:AKs', 'basic:72o']` in that order. At T − 5 days it lists `[]`. For every key the listed and stored `dueAt` values are unchanged (the map deep-equals a copy taken before both calls), and no due time is earlier than before the clock moved.
- Verification: acceptance `src/core/schedule/schedule.test.ts::with the clock moved back 5 days no listed card is due earlier than before`

### SPEC-09: One day is exactly 24 hours of epoch milliseconds
- Verifies: AC#4
- Behaviour: Given any anchor, including a US spring-forward date `2026-03-08T06:00Z`, When a card lands in box 2, 3, 4 or 5, Then `dueAt − answeredAt` equals 86,400,000 × 1, 3, 7 or 21 exactly, and `DAY_MS === 86_400_000` (A-1).
- Verification: unit `src/core/schedule/schedule-rules.test.ts::a day is exactly 24 hours, whatever the date`

### SPEC-10: A Wrong answer after the clock moved back is due at the later answer time, not earlier
- Verifies: AC#7, AC#8
- Behaviour: Given `{ box: 3, dueAt: 2026-01-13T12:00Z, answeredAt: T }`, When it is answered `wrong` with the clock at `2026-01-08T12:00Z`, Then the result is `{ box: 1, dueAt: T, answeredAt: T }`, and `isDue(result, at('2026-01-08T12:00:00Z'))` is `false` while `isDue(result, T)` is `true`. When it is answered `acceptable` at `2026-01-08T12:00Z`, Then the result is `{ box: 3, dueAt: 2026-01-13T12:00Z, answeredAt: T }`.
- Verification: unit `src/core/schedule/schedule-rules.test.ts::a card answered after the clock moved back keeps the later answer time as its anchor`

### SPEC-11: An invalid clock reading is rejected
- Verifies: AC#4
- Behaviour: Given any previous, When `scheduleAnswer` gets `now` = `NaN`, `Infinity`, `-1`, `1.5` or `2 ** 53`, Then each throws a `RangeError` whose message starts with `Invalid now `. `now` = 0 is accepted (box 2 for `correct`, `dueAt` 86,400,000).
- Verification: unit `src/core/schedule/schedule-rules.test.ts::scheduleAnswer rejects a clock reading that is not a safe integer at or after 0`

### SPEC-12: isCardSchedule accepts schedules and rejects every rule break
- Verifies: AC#8
- Behaviour: Given values produced by `scheduleAnswer` for each box (as is, and after a JSON round-trip), When `isCardSchedule` checks them, Then it returns `true`. And given `null`, `undefined`, `[]`, `'x'`, `{}`, an object missing `dueAt`, an object with an extra key, `box` 0, 6, 2.5 or `'2'`, `dueAt` −1, 1.5, `NaN` or `'0'`, and `answeredAt` `null` or −1, Then it returns `false` and never throws.
- Verification: unit `src/core/schedule/schedule-rules.test.ts::isCardSchedule accepts schedules and rejects every rule break`

### SPEC-13: Due cards are listed oldest due first, ties by key
- Verifies: AC#8
- Behaviour: Given a map inserted in the order `basic:KK` (due T), `basic:AA` (due T), `adv:BB:limpers:72o` (due T − 2 days) and `basic:QQ` (due T + 1 ms), When `dueCards(map, T)` runs, Then the keys are `['adv:BB:limpers:72o', 'basic:AA', 'basic:KK']`, each `schedule` is the same object as stored (`toBe`), and the map is unchanged.
- Verification: unit `src/core/schedule/schedule-rules.test.ts::due cards are listed oldest due first with ties in key order`

### SPEC-14: Card keys follow the basic and adv formats
- Verifies: AC#6
- Behaviour: Given the hand classes `'AKs'` and `'72o'`, When `cardKey` runs with spot `null`, `{ seat: 'UTG+1', situation: 'unopened' }` and `{ seat: 'BB', situation: 'blind-defence-early' }`, Then it returns `'basic:AKs'`, `'adv:UTG+1:unopened:72o'` and `'adv:BB:blind-defence-early:AKs'`. Over every `HAND_CLASSES` entry × (null and every `DRILLABLE_SPOTS` entry, `src/core/deal/advanced-deal.ts:24`), the 169 × 48 = 8,112 keys are all distinct.
- Verification: unit `src/core/schedule/schedule-rules.test.ts::card keys are basic:<hand> or adv:<seat>:<situation>:<hand> and never collide`

### SPEC-15: Lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When the command below runs, Then each step exits 0 with zero warnings. That includes the pure-module lint rule on `src/core/schedule/**`: no import from `src/storage`, `src/ui` or React. The `npm test` runner summary reads `Test Files 87 passed (87)` and `Tests 347 passed (347)` (85 files / 333 tests existing + 2 files / 14 tests new). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/schedule/schedule.ts` at 100% lines. `npm run test:tooling` passes with its pre-change count. Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-16: No screen, control, request, e2e, config or other file changes
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs, Then the diff against base `f1fce744c8b2118ac00d316bf04aef38b19e64c4` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/schedule/**`. The module exists, and `src/core/schedule` contains no network API and no storage import. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks, and DoD#7 needs no README change (A-7).
- Verification: command `test -z "$(git diff --name-only f1fce744c8b2118ac00d316bf04aef38b19e64c4 -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/schedule')" && test -f src/core/schedule/schedule.ts && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(|storage/|indexedDB" src/core/schedule`

## 7. Edge cases
- First answer (no previous): SPEC-01, SPEC-04.
- Box floor and ceiling: Wrong from any box → 1 (SPEC-02, SPEC-10). Correct in box 5 → 5 (SPEC-03). Acceptable in
  box 1 stays in box 1 (SPEC-01 covers the first answer; box 1 previous + acceptable → 1 follows the same
  `previous.box` rule).
- Due boundary: exactly at `dueAt` is due, 1 minute before is not (SPEC-05). 1 ms after T is not due (SPEC-13).
- Clock moved back: on answer (SPEC-07, SPEC-10) and on listing (SPEC-08). Clock moved forward: `now` simply
  becomes the anchor (SPEC-04 previous answers are earlier than T).
- DST and time zones: A-1, SPEC-09.
- Same hand in different spots / modes: SPEC-06, SPEC-14. Focus and lesson cards share their spot's key (§3).
- Invalid clock reading: SPEC-11. Corrupt or foreign stored value: SPEC-12 (the caller drops or flags it; not
  wired in this task).
- Empty schedule map: `dueCards` returns `[]` (SPEC-08 at T − 5 days).
- Retry answers: the caller does not call `scheduleAnswer` (TASK-7.5), so there is nothing to handle here.
- Concurrency, interruption, permissions, dependency failure: N/A. The code is synchronous and pure, with no I/O.

## 8. Security considerations
- Trust boundary: values read back from IndexedDB are untrusted. `isCardSchedule` validates them (SPEC-12), and
  the module never trusts a stored value it has not been given as a typed `CardSchedule`.
- Error messages echo at most 20 characters of the bad input (A-6), as in `answer-record.ts`.
- No randomness, network (SPEC-16), secrets, logging or new dependency.

## 9. Non-functional
- `scheduleAnswer` and `isDue` are O(1). `dueCards` is O(n log n) for n ≤ 8,112 cards, well under 10 ms. There is
  no slow test (standing rule: speed checks only in the `SLOW_TESTS=1` group, and none is needed here).
- Coverage: `schedule.ts` at 100% lines (SPEC-15).
- Determinism: the output depends only on the arguments and is the same in every time zone (A-1, A-2).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/schedule` and the
  scenario below.
- New tests (path → SPEC ids):
  - `src/core/schedule/schedule.test.ts` → SPEC-01 … SPEC-08 (acceptance). 8 tests.
  - `src/core/schedule/schedule-rules.test.ts` → SPEC-09 … SPEC-14 (unit). 6 tests.
  - Expected totals (confirm from runner summaries): `npm test` 85 + 2 = 87 files, 333 + 14 = 347 tests;
    `npm run test:tooling` unchanged. Run `npm run test:tooling` once before handing back: its sandbox lints
    `src/core`.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily set `BOX_INTERVAL_DAYS[4]` to 6. SPEC-02, SPEC-04 and SPEC-07 fail. Revert.
  3. Temporarily compute the anchor as `now` instead of `max(now, previous.answeredAt)`. SPEC-07 and SPEC-10
     fail. Revert.
  4. Temporarily make `isDue` use `>`. SPEC-05 fails. Revert.
  5. Temporarily let Correct go to `previous.box + 1` without the cap. SPEC-03 fails (and typecheck may fail).
     Revert.
  6. Temporarily add `import type { StoredValue } from '../../storage/progress-store'` to `schedule.ts`.
     `npm run lint` fails. Revert.

## 11. Open questions
None. Q-1 answered (a), auto-accepted (recommended) — see qa.md and D-1.

## 12. Clarifications log
See `doit/TASK-7.1/qa.md`.
