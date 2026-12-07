# Spec: TASK-6.3 — Read why the chart plays an Advanced hand this way

Status: READY (approved 2026-12-06)
Task: TASK-6.3 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.3, REQ-022.1, REQ-022.3, REQ-003.2, REQ-005.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Every answered Advanced card now shows one reason sentence built from a pure template:
`advancedReason(spot, hand, cell)` names the situation, the exact seat as "<seat> (<group>)", the chart action in a
word that fits the situation (re-raise against a raise, check for the BB's call against limpers) and the hand in
words, for example "Facing a raise in HJ (Middle), re-raise with ace-king suited.". The shared `Feedback` component
gets an optional reason line, and the Advanced screen makes room for it so the answered card with its feedback
still fits 375 × 667 (layout approved by Q-1: the table diagram hides once the card is answered).

## 2. Scope
- In scope:
  - New pure module `src/core/reason/reason.ts`: `advancedReason`, `handWords`, the situation contexts and action
    words (Q-2, Q-3). TASK-6.6 adds `basicReason` to the same module later (A-1).
  - `src/ui/Feedback.tsx`: optional `reason` prop rendered as one paragraph inside the feedback section, named in
    Continue's `aria-describedby`.
  - `src/ui/AdvancedDrill.tsx`: pass the shown card's reason to `Feedback`; `AdvancedCardView` stops rendering the
    table diagram once the card is answered (Q-1, option (a) approved).
  - `src/ui/app.css`: reason paragraph style; row layout puts the reason on its own line under the badge/Continue row.
  - Tests: new acceptance `src/core/reason/reason.test.ts`, new unit `src/core/reason/reason-rules.test.ts`, new
    acceptance `src/ui/AdvancedDrill.reason.test.tsx`, one unit test added to `src/ui/Feedback.test.tsx`.
  - `e2e/layout-sweep.spec.ts` (locked, additive): one new state "Advanced drill feedback with reason, longest line".
  - README: the reason sentence and the table hiding after an answer.
- Not doing:
  - The Basic reason (TASK-6.6); "Your answer"/"Chart"/"also OK" lines (TASK-6.5); the feedback chart grid
    (TASK-6.4); Time's up (TASK-6.8); motion (TASK-6.9).
  - Any mention of the borderline alternative in the reason (A-3); "also OK" is TASK-6.5's.
  - Storing the reason in the answer record or anywhere else (A-4).
  - Changes to `src/core/chart/**`, `src/core/answer/**`, `src/core/seat/**`, the grade text, `BasicDrill.tsx`, or
    any locked test file other than the additive `e2e/layout-sweep.spec.ts` change (section 5, "Locked files").
  - A new e2e spec file, npm script, CI job or slow test (A-7).
- Scope budget: files=10, lines=640   (reason.ts ~90; reason.test ~150; reason-rules.test ~90; Feedback.tsx ~12; AdvancedDrill.tsx ~12; app.css ~12; AdvancedDrill.reason.test ~170; Feedback.test +~40; layout-sweep +~50; README ~8)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The template lives in `src/core/reason/reason.ts` and the Advanced function is named `advancedReason(spot, hand, cell)`; TASK-6.6 adds `basicReason` to the same file | yes | `src/core/**` is the pure-module tree under the REQ-048.1 lint rule (`eslint.config.js:9,69-82`) and the 90% coverage threshold (`vite.config.ts`); one reason module keeps both templates together | `src/core/feedback/`; a bare `reason()` name (collides with TASK-6.6's function) |
| A-2 | Hand words are TLH Trainer's: rank words two…ace / twos…aces, "<high>-<low> suited/offsuit", pairs "a pair of <ranks>" (copied, not imported) | yes | Task notes point to `limitholdem/src/advice/explain.ts:35-40` and `limitholdem/src/advice/explanations.ts:235-249`; LimitFlash has no rank words in `src/core` (`src/core/cards/cards.ts:10` has only rank characters) | "two aces"; "AK suited" |
| A-3 | The reason states only the cell's main action; a borderline alternative is not mentioned | yes | REQ-021.2 puts "also OK" in the answer lines (TASK-6.5); one sentence ≤ 200 chars stays short | Append "(call is also OK)" |
| A-4 | The reason is computed at render time in `AdvancedDrill` from the bundled chart (`readCell`, `src/core/chart/full-ring.ts:21`) and is not stored | yes | It is a pure function of spot, hand and the bundled chart; the answer record (TASK-1.9) has no reason field | Compute in the answer handler and keep in state |
| A-5 | `Feedback` gets `reason?: string`; when given it renders `<p class="feedback-reason" data-part="reason" id=…>` between the status and Continue, and Continue's `aria-describedby` lists grade, reason, then lines. In the row layout CSS (`order: 1; flex-basis: 100%`) shows it on its own line under the badge and Continue | yes | Reason is part of the feedback block, so a tap on it continues (REQ-021.6) and screen readers hear it with Continue; DOM order grade → reason → Continue is the reading order; the same prop serves TASK-6.6 | A separate `<p>` outside the section; DOM order grade → Continue → reason |
| A-6 | `advancedReason` throws `RangeError('Unknown hand class <hand>')` (hand cut to 20 chars, as `chart.ts:91-94`) for a hand not in `HAND_CLASSES`; it does not validate the spot (every `Seat`/`Situation` pair has a context and every action a word) | yes | Guarantees no "undefined" slot even for bad input; same message as `chartCell` (`src/core/chart/chart.ts:196`) | Return an empty string |
| A-7 | No new e2e journey. Reason behaviour is covered in happy-dom; fit, axe, width and touch targets come from one new sweep state | yes | Lean CI rule; TASK-6.2 A-4 | Extend `e2e/advanced-answers.spec.ts` |
| A-8 | A chart "call" that never occurs in chart v1 still gets a word: "call" for any seat other than SB in unopened/limpers and BB in limpers | yes | Chart v1 has call in unopened only for SB, and in limpers for every seat (codebase: listed per spot from `src/core/chart/full-ring.json`); the function must fill for any cell | "limp" for non-SB unopened calls |

## 3. Current system
- Stack: React 19 + Vite, TypeScript, Vitest (`npm test` = `vitest run --coverage`; happy-dom per file via
  `// @vitest-environment happy-dom`, `createRoot` + `act`), Playwright with 6 projects (Chromium/WebKit × 375×667,
  390×844, 1280×800), only `smoke.spec.ts` and `layout-sweep.spec.ts` in all 6 (`playwright.config.ts:4,13-33`).
  Coverage thresholds 70% overall / 90% `src/core/**` (`vite.config.ts`). Today (2026-12-06):
  `npx vitest run` → `Test Files 78 passed (78)`, `Tests 311 passed (311)`; `npx playwright test --list` →
  `Total: 180 tests in 13 files`.
- Pure-module lint: `src/core/**` may not import React, DOM, storage or UI (`eslint.config.js:9,32-49,69-82`).
- Chart model: `Situation` (8 values), `ChartCell {action, borderline, alternative}`, `SpotId {seat, situation}`
  (`src/core/chart/chart.ts:3-25`); `readCell(seat, situation, hand)` on the bundled chart
  (`src/core/chart/full-ring.ts:20-23`); `HAND_CLASSES` 169 in grid order (`src/core/chart/hand-class.ts:15`);
  `DRILLABLE_SPOTS` 47 (`src/core/deal/advanced-deal.ts:24`).
- Seat label: `seatLabel(seat)` → `"UTG+1 (Early)"` (`src/core/seat/seat-group.ts:33-36`).
- BB limpers: `answerFor(spot, action)` maps fold and call to `'check'` in BB limpers (`src/core/answer/answer.ts:40-42`).
- Chart facts used by the ACs (read from `readCell`, 2026-12-06): HJ raise AKs = raise, not borderline; BB limpers
  72o = call; BB limpers has only raise and call cells; SB unopened has call cells (e.g. K9o).
- Blind-defence split: `EARLY_RAISERS = ['UTG','UTG+1','MP','LJ']` makes blind-defence-early; HJ or later (SB too,
  for the BB) makes blind-defence (`src/core/prior-action/prior-action.ts:11-12,28`).
- Action line vocabulary already used on screen: limps, completes, calls, raises, re-raises
  (`src/core/prior-action/action-line.ts:4-10`).
- Advanced screen: `AdvancedCardView` renders h1, hole cards, `TableDiagram`, action line, "Your action" group
  (`src/ui/AdvancedDrill.tsx:30-61`); `AdvancedDrill` renders `Feedback` (`layout="row"`, `lines=[]`) after a pick
  (`src/ui/AdvancedDrill.tsx:122-129`). `Feedback` markup and handlers: `src/ui/Feedback.tsx:61-124`
  (section click continues, Continue focused, `aria-describedby` at `:118`).
- Fit at 375 × 667, measured 2026-12-06 in Chromium and WebKit with the real `app.css` (scratch Playwright run,
  `#app-root` bottom, card `LAYOUT_FIXTURES['BB re-raise, three limpers']` answered Fold, the longest reason over all
  47 × 169 cells with the Q-2/Q-3 wording, 88 chars, two lines = 36 px at 343 px width; same in both engines):
  - today (row feedback, no reason): 647 px — fits;
  - (a) reason under the badge/Continue row, table hidden after the answer: 491 px — fits, 176 px to spare;
  - (b) reason takes the action line's place after the answer, table kept: 647 px — fits, 20 px to spare;
  - (c) reason under the row, nothing hidden: 691 px — does not fit (24 px over);
  - (d) reason in a stacked feedback, table hidden: 522 px — fits.
  Height parts: table diagram 184 px + 16 px margin (`src/ui/app.css:233-237`); reason and longest action line
  36 px each.
- Layout sweep: `SWEEP_STATES` (`e2e/layout-sweep.spec.ts:142-351`), `openFeedbackFixture` (`:64-105`),
  `screenFixtureHtml` (`e2e/support/home-fixture.ts:9-18`), shared checks loop (`:353-370`).
- Locked tests that read the answered state and still hold under the approved design (Q-1 option (a)): the Feedback section
  follows the answer group and Continue is the only other button (`src/ui/AdvancedDrill.feedback.test.tsx:133-144`),
  no "major" text for KQo LJ (`:161`, reason words contain no "major"), status text exact (`:101`; the reason is
  outside `[role=status]`), action line and codes unchanged over 10 s (`:169-177`); pressed marks
  (`src/ui/AdvancedDrill.answers.test.tsx`); `Feedback.grades.test.tsx` describedby ids resolve. No locked test reads
  the table diagram after an answer (grep of `Table` in `src/ui/*.test.tsx`, `e2e/*.ts`).
- Existing code to reuse:
  - `src/core/seat/seat-group.ts:34` `seatLabel` → the seat slot.
  - `src/core/answer/answer.ts:40` `answerFor` → BB limpers check mapping (REQ-005.3).
  - `src/core/chart/full-ring.ts:21` `readCell` → the shown card's cell in `AdvancedDrill` and in tests.
  - `src/core/deal/advanced-deal.ts:24` `DRILLABLE_SPOTS`, `src/core/chart/hand-class.ts:15` `HAND_CLASSES` → AC#4 loop
    and the sweep's longest reason.
  - `src/ui/Feedback.tsx` → extend with the reason prop; do not fork.
  - `src/ui/AdvancedDrill.feedback.test.tsx:17-111` → mount / click / key helpers and fixture-card pattern (copy into
    the new file; no cross-test imports).
  - `e2e/layout-sweep.spec.ts:64-105` → feedback fixture page pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Once an Advanced card is answered, `AdvancedCardView` no longer renders the table diagram; hole cards, action line and the marked answers stay; the feedback below the answers is the badge + Continue row with the reason on its own line beneath (491 px on the longest case). | (b) 647 px, no layout jump, but the reason sits outside the feedback block (tap on it does not continue, not in Continue's description) unless more plumbing is added; (c) removes a sweep check; (d) reason hidden behind an inner scroll | Keeps every locked check; all feedback in one tappable, described block; frees 176 px that TASK-6.5's lines need; the table's seat chips repeat what the action line and reason already say | yes (user-visible UX; locked sweep file edited additively) | Q-1 (option (a), 2026-12-06) |
| D-2 | Sentence shape `<context>, <action clause>.` with situation contexts (seat = `seatLabel`): unopened "Unopened pot in {seat}"; limpers "Facing limpers in {seat}"; raise "Facing a raise in {seat}"; raise-and-calls "Facing a raise and callers in {seat}"; re-raise "Facing a re-raise of your raise in {seat}"; re-raise-not-mine "Facing a raise and a re-raise in {seat}"; blind-defence-early "Defending {seat} against a raise from UTG to LJ"; blind-defence "Defending {seat} against a raise from HJ or later". | TLH labels ("in an unopened pot", "facing one or more limpers", "defending the blind against an early raiser"); "Folded to you in {seat}" (false for UTG); "early/late raise" for blind defence (LJ is Middle and HJ is Middle in REQ-003.1, so "early/late" would contradict the seat groups) | Raise phrase is fixed by AC#1; each phrase is distinct and short (longest sentence 88 chars); blind-defence phrases name the exact raiser range the app deals (`prior-action.ts:11-12`) | yes (user-visible text) | Q-2 (2026-12-06) |
| D-3 | Action words: `answer = answerFor(spot, cell.action)`; fold → "fold <hand>" (no "with"); check → "check with"; call → "complete with" for SB in unopened/limpers, else "call with"; raise → "raise with" in unopened/limpers, "re-raise with" in raise, raise-and-calls, blind-defence-early, blind-defence, "cap with" in re-raise, re-raise-not-mine. | "raise again" / "four-bet" instead of "cap"; "call" instead of "complete"; "limp behind" for calls behind limpers; "fold with <hand>" | AC#1 fixes "re-raise" against a raise and AC#3 fixes "check" for BB limpers; in limit play a raise of a re-raise is the cap (4th bet); "completes" is already the on-screen word for the SB's call (`action-line.ts:6`) | yes (user-visible text) | Q-3 (2026-12-06) |
| D-4 | Hand words follow TLH `handClassName`: "ace-king suited", "seven-two offsuit", "a pair of sevens" | — | Task description and notes name it; AC#1/AC#2 examples match it | no | n/a (codebase: `limitholdem/src/advice/explain.ts:35-40`) |
| D-5 | The reason is about the chart, not the pick: the same sentence whatever the learner answered or was graded | Different wording per grade | REQ-022.1 lists only situation, seat, chart action and hand; AC#5 "for that card's spot and hand" | no | n/a (requirements) |

## 5. Design

### Files to create / modify
- `src/core/reason/reason.ts` — create: `handWords`, `advancedReason`, contexts and action words.
- `src/core/reason/reason.test.ts` — create: acceptance (SPEC-01..SPEC-04).
- `src/core/reason/reason-rules.test.ts` — create: unit (SPEC-05, SPEC-06).
- `src/ui/Feedback.tsx` — modify: `reason` prop, paragraph, `aria-describedby`.
- `src/ui/AdvancedDrill.tsx` — modify: no table diagram once answered; pass the reason to `Feedback`.
- `src/ui/app.css` — modify: `.feedback-reason` and its row-layout placement.
- `src/ui/AdvancedDrill.reason.test.tsx` — create: acceptance, happy-dom (SPEC-07, SPEC-08).
- `src/ui/Feedback.test.tsx` — modify: one unit test added (SPEC-09); existing tests unchanged.
- `e2e/layout-sweep.spec.ts` — modify (locked, additive): SPEC-10.
- `README.md` — modify: SPEC-12.

### Locked files this story must change (orchestrator unlocks under each owner, with the reason)
| File | Owner(s) (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2 | Additive only: one new `SWEEP_STATES` entry "Advanced drill feedback with reason, longest line" plus the imports and a small fixture helper it needs. No existing state, helper, probe or assertion is removed or loosened | 17 states → 18 (+6 generated tests) |
- Unchanged and must still pass: every other locked file, in particular `src/ui/AdvancedDrill.feedback.test.tsx`,
  `src/ui/Feedback.grades.test.tsx`, `src/ui/AdvancedDrill.answers.test.tsx`, `src/ui/AdvancedDrill.test.tsx`,
  `src/ui/BasicDrill.test.tsx`, `src/ui/BasicDrill.feedback.test.tsx`, `e2e/pages-base-path.spec.ts`,
  `src/core/seat/seat-group.test.ts`, `src/core/answer/answer.test.ts`.

### Components, interfaces and data
- `src/core/reason/reason.ts` (pure; imports only `../chart/chart` types, `../chart/hand-class`, `../answer/answer`,
  `../seat/seat-group`)
  ```ts
  /** "ace-king suited", "seven-two offsuit", "a pair of sevens". Throws RangeError('Unknown hand class <hand>'). */
  export function handWords(hand: HandClass): string;
  /**
   * One sentence: "<context>, <action clause>." (D-2, D-3), e.g.
   * "Facing a raise in HJ (Middle), re-raise with ace-king suited."
   * Throws RangeError('Unknown hand class <hand>') (hand echoed, cut to 20 chars + '...').
   */
  export function advancedReason(spot: SpotId, hand: HandClass, cell: ChartCell): string;
  ```
  Internals (not exported unless a test needs them): `RANK_WORDS: Record<string, {one, many}>` for `23456789TJQKA`;
  `CONTEXTS: Record<Situation, (seat: string) => string>`; the action-clause rule of D-3.
- `src/ui/Feedback.tsx`
  ```ts
  export interface FeedbackProps {
    readonly grade: Grade;
    readonly lines: readonly FeedbackLine[];
    readonly onContinue: () => void;
    readonly layout?: 'stacked' | 'row';
    /** One reason sentence (REQ-021.3). Absent: no reason paragraph (today's markup). */
    readonly reason?: string;
  }
  ```
  Markup with a reason (row layout):
  ```html
  <section class="feedback feedback-row" aria-label="Feedback">
    <p class="feedback-grade" id=":g:" role="status" data-grade="correct"><svg …/>Correct</p>
    <p class="feedback-reason" id=":r:" data-part="reason">Facing a raise in HJ (Middle), re-raise with ace-king suited.</p>
    <button type="button" class="feedback-continue" aria-describedby=":g: :r:">Continue</button>
  </section>
  ```
  `aria-describedby` = grade id, then reason id when a reason is given, then lines id when lines exist. No reason →
  markup identical to today.
- `src/ui/AdvancedDrill.tsx`
  - `AdvancedCardView`: render `<TableDiagram …/>` only while `pick === undefined` (D-1, Q-1).
  - `AdvancedDrill`: when `grade !== undefined`, pass
    `reason={advancedReason(drill.card.spot, drill.card.hand, readCell(drill.card.spot.seat, drill.card.spot.situation, drill.card.hand))}`
    to `Feedback`.
- `src/ui/app.css`
  - `.feedback-reason { margin: 0; }`
  - `.feedback-row .feedback-reason { order: 1; flex-basis: 100%; }` (the measured 491 px uses exactly this).

### Rules and algorithms
- `handWords`: pair (length 2) → `a pair of ${many(rank)}`; else `${one(r1)}-${one(r2)} ${s ? 'suited' : 'offsuit'}`.
  Rank words: 2 two/twos, 3 three/threes, 4 four/fours, 5 five/fives, 6 six/sixes, 7 seven/sevens, 8 eight/eights,
  9 nine/nines, T ten/tens, J jack/jacks, Q queen/queens, K king/kings, A ace/aces. Validity = membership in
  `HAND_CLASSES`.
- `advancedReason`: `answer = answerFor(spot, cell.action)`; clause per D-3; context per D-2 with
  `seatLabel(spot.seat)`; result `${context}, ${clause}.`. `cell.borderline` and `cell.alternative` are ignored (A-3).
- Worked examples (bundled chart cells):
  | Spot | Hand | Cell | Reason |
  |---|---|---|---|
  | UTG+1 unopened | AKo | raise | `Unopened pot in UTG+1 (Early), raise with ace-king offsuit.` |
  | SB unopened | K9o | call | `Unopened pot in SB (Blinds), complete with king-nine offsuit.` |
  | BB limpers | 72o | call | `Facing limpers in BB (Blinds), check with seven-two offsuit.` |
  | CO limpers | 55 | call | `Facing limpers in CO (Late), call with a pair of fives.` |
  | HJ raise | AKs | raise | `Facing a raise in HJ (Middle), re-raise with ace-king suited.` |
  | CO raise-and-calls | 77 | call | `Facing a raise and callers in CO (Late), call with a pair of sevens.` |
  | BTN re-raise | KK | raise | `Facing a re-raise of your raise in BTN (Late), cap with a pair of kings.` |
  | MP re-raise-not-mine | JJ | call | `Facing a raise and a re-raise in MP (Middle), call with a pair of jacks.` |
  | BB blind-defence-early | 72o | fold | `Defending BB (Blinds) against a raise from UTG to LJ, fold seven-two offsuit.` |
  | SB blind-defence | KJo | fold | `Defending SB (Blinds) against a raise from HJ or later, fold king-jack offsuit.` |
- Over all 47 × 169 = 7,943 drillable cells the sentences are 47–88 characters (scratch run, 2026-12-06).

### Error handling and configuration
- `RangeError('Unknown hand class <hand>')` from `handWords`/`advancedReason` (A-6). `readCell` errors cannot occur
  for dealt cards (spot from `DRILLABLE_SPOTS`, hand from `HAND_CLASSES`). No settings, no new scripts.

## 6. Behaviour specification

Test conventions: core tests run in Node; `src/ui/AdvancedDrill.reason.test.tsx` starts with
`// @vitest-environment happy-dom` and copies the mount / click / key helpers of
`src/ui/AdvancedDrill.feedback.test.tsx:17-50`. "Reason" is `[data-part="reason"]`; "Feedback" is
`section[aria-label="Feedback"]`; "table" is `ul[aria-label="Table"]`; "codes" are the `data-card` values in
`ul[aria-label="Hole cards"]`. One `it` per SPEC item, loops inside, no `it.each`. "One sentence" means it matches
`/^[A-Z][^.!?]*\.$/`.

### SPEC-01: AKs in HJ facing a raise reads the AC#1 sentence
- Verifies: AC#1
- Behaviour: Given `readCell('HJ', 'raise', 'AKs')` (precondition: action `raise`), When
  `advancedReason({seat:'HJ', situation:'raise'}, 'AKs', cell)` is built, Then it is exactly
  `Facing a raise in HJ (Middle), re-raise with ace-king suited.`
- Verification: acceptance `src/core/reason/reason.test.ts::AKs in HJ facing a raise is "Facing a raise in HJ (Middle), re-raise with ace-king suited."`

### SPEC-02: each of the 8 situations names its situation, the exact seat label, the action and the hand
- Verifies: AC#2
- Behaviour: Given one drillable spot per situation with the bundled cell (the 8 rows of the worked-examples table for
  UTG+1 unopened AKo, BB limpers 72o, HJ raise AKs, CO raise-and-calls 77, BTN re-raise KK, MP re-raise-not-mine JJ,
  BB blind-defence-early 72o, SB blind-defence KJo), When each reason is built, Then it equals the table's sentence
  exactly; it contains the literal seat label (`UTG+1 (Early)`, `BB (Blinds)`, `HJ (Middle)`, `CO (Late)`,
  `BTN (Late)`, `MP (Middle)`, `BB (Blinds)`, `SB (Blinds)`), the literal hand words, and exactly one of the eight
  literal situation markers `Unopened pot`, `Facing limpers`, `Facing a raise in`, `Facing a raise and callers`,
  `Facing a re-raise of your raise`, `Facing a raise and a re-raise`, `against a raise from UTG to LJ`,
  `against a raise from HJ or later` — its own (so the 8 sentences use 8 different markers).
- Verification: acceptance `src/core/reason/reason.test.ts::each situation's reason names its situation, the seat with its group, the chart action and the hand in words`

### SPEC-03: the BB's call against limpers is named check
- Verifies: AC#3
- Behaviour: Given `readCell('BB', 'limpers', '72o')` (precondition: action `call`), When its reason is built, Then it
  is exactly `Facing limpers in BB (Blinds), check with seven-two offsuit.` and does not match `/\bcall/i`. And for
  every hand of BB limpers whose cell action is `call`, the reason contains `, check with ` and no `call`.
- Verification: acceptance `src/core/reason/reason.test.ts::72o in BB limpers names the chart's call as check, not call`

### SPEC-04: every reason for all 47 × 169 cells is one clean sentence of at most 200 characters
- Verifies: AC#4, DoD#3
- Behaviour: Given every spot of `DRILLABLE_SPOTS` (47) and every hand of `HAND_CLASSES` (169), When
  `advancedReason(spot, hand, readCell(...))` is generated, Then 7,943 sentences are produced and each: has length
  1–200; is one sentence; contains `seatLabel(spot.seat)`; contains none of `undefined`, `null`, `NaN`, `{`, `}`,
  `<`, `>`, `  ` (double space), ` ,`, ` .`, `, ,`, `()`; has no leading/trailing whitespace. The test has a
  `30_000` ms timeout.
- Verification: acceptance `src/core/reason/reason.test.ts::all 47 x 169 Advanced reasons are one sentence of 1-200 characters with no empty or unfilled slot`

### SPEC-05: hand words for every hand class, and an unknown hand throws
- Verifies: AC#2, AC#4
- Behaviour: Given `HAND_CLASSES`, Then `handWords` gives 169 distinct strings; `AA` → `a pair of aces`, `77` →
  `a pair of sevens`, `22` → `a pair of twos`, `AKo` → `ace-king offsuit`, `T9s` → `ten-nine suited`, `72o` →
  `seven-two offsuit`; every pair matches `/^a pair of [a-z]+s$/`, every other hand
  `/^[a-z]+-[a-z]+ (suited|offsuit)$/`. Given `'AKx'`, `''` and a 30-character string, Then `handWords` and
  `advancedReason` throw `RangeError` with message `Unknown hand class <hand>` (cut to 20 characters + `...`).
- Verification: unit `src/core/reason/reason-rules.test.ts::hand words spell every hand class and an unknown hand class throws`

### SPEC-06: action words per situation and action
- Verifies: AC#2, AC#3
- Behaviour: For every spot of `CHART_SPOTS` (52) and every action fold, call, raise (cell `{action, borderline:false,
  alternative:null}`, hand `AKo`), the clause after `, ` is: BB limpers fold or call → `check with ace-king offsuit`;
  other fold → `fold ace-king offsuit`; call → `complete with` for SB unopened and SB limpers, else `call with`;
  raise → `raise with` (unopened, limpers), `re-raise with` (raise, raise-and-calls, blind-defence-early,
  blind-defence), `cap with` (re-raise, re-raise-not-mine). And a borderline cell (`{action:'call', borderline:true,
  alternative:'raise'}`) gives the same sentence as the non-borderline call cell (A-3). Extra literal checks:
  SB unopened K9o → `Unopened pot in SB (Blinds), complete with king-nine offsuit.`; CO limpers 55 →
  `Facing limpers in CO (Late), call with a pair of fives.`
- Verification: unit `src/core/reason/reason-rules.test.ts::the action word fits the situation for every spot and action`

### SPEC-07: an answered Advanced card shows exactly one reason for its spot and hand, whatever the pick
- Verifies: AC#5, AC#1
- Behaviour: Given `<AdvancedDrill card={AKS_HJ_RAISE} />` (`makeCard(12,3)`, `makeCard(11,3)`, HJ raise,
  `priorActionFor(spot, createRandom(1))`), Then before any answer there is no reason. For each answer in Fold,
  Call, Raise on a fresh mount, When it is clicked, Then exactly one reason exists, it is inside Feedback, it follows
  the status in document order, its text is exactly `Facing a raise in HJ (Middle), re-raise with ace-king suited.`,
  and Continue's `aria-describedby` contains the reason's id. Given `<AdvancedDrill seed={S} />` (S fixed; twin
  stream `createRandom(S)`, `L = unlockedLevels([])`), When the first answer button is clicked, Then the reason equals
  `advancedReason` for twin deal 1 (spot, hand, `readCell`); When the reason itself is clicked, Then twin deal 2 is
  shown (codes) with no reason; When its first answer is clicked, Then the one reason equals twin deal 2's.
- Verification: acceptance `src/ui/AdvancedDrill.reason.test.tsx::an answered Advanced card shows exactly one reason sentence for its spot and hand`

### SPEC-08: the table diagram makes room for the feedback and returns with the next card
- Verifies: AC#5, DoD#5
- Behaviour: Given `<AdvancedDrill seed={S} />`, Then the table is present with 9 seats. When an answer is clicked,
  Then the table is absent, while the codes, the action line text, the "Your action" group (picked button
  `aria-pressed="true"`) and Feedback are present. When Continue is clicked, Then the table is present again with
  9 seats and there is no Feedback. (Q-1 option (a).)
- Verification: acceptance `src/ui/AdvancedDrill.reason.test.tsx::the table diagram gives way to the feedback after an answer and returns with the next card`

### SPEC-09: Feedback renders an optional reason and describes Continue with it
- Verifies: AC#5, DoD#4
- Behaviour: Given `<Feedback grade={{grade:'correct',major:false}} lines={[]} layout="row" reason="R." onContinue={spy} />`,
  Then there is exactly one `p.feedback-reason[data-part="reason"]` with text `R.`, between the status and Continue
  in document order, Continue's `aria-describedby` is `<statusId> <reasonId>`, and a click on the reason calls `spy`
  once. Given the stacked layout with two lines and a reason, Then `aria-describedby` is
  `<statusId> <reasonId> <linesId>`. Given no `reason` prop, Then there is no reason element and the markup equals
  today's (`aria-describedby` exactly the status id for no lines).
- Verification: unit `src/ui/Feedback.test.tsx::an optional reason renders between the grade and Continue and describes Continue`

### SPEC-10: the Advanced feedback with the longest reason passes the layout sweep
- Verifies: AC#5, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: In `e2e/layout-sweep.spec.ts` a new state "Advanced drill feedback with reason, longest line"
  (`drillCard: true`): `open` computes the longest `advancedReason` over `DRILLABLE_SPOTS` × `HAND_CLASSES` with
  `readCell` (first longest in loop order), sets a fixture page with the back link,
  `AdvancedCardView` for `LAYOUT_FIXTURES['BB re-raise, three limpers']` with `pick: 'fold'`, and
  `<Feedback grade={{grade:'wrong',major:true}} lines={[]} layout="row" reason={longest} onContinue={() => {}} />`,
  then waits until the status, Continue and `[data-part="reason"]` (text exactly `longest`) are visible. Its `check`
  asserts `ul[aria-label="Table"]` has count 0. When the sweep runs in all 6 projects, Then it passes axe with
  0 violations, every visible control (back link, answer buttons, Continue) is ≥ 44 × 44 CSS px, there is no
  horizontal scroll at 320–1440 px, the page fits 375 × 667 without vertical scroll (measured 491 px), and no
  request leaves the app origin. The existing "Advanced drill answered" state (real route) now also renders the
  reason and still passes unchanged.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill feedback with reason, longest line passes the layout sweep`

### SPEC-11: lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3, DoD#6
- Behaviour: When CI's commands run, Then lint (ESLint `--max-warnings 0` incl. the pure-module rule on
  `src/core/reason/**`, plus Prettier check) and typecheck exit 0; `npm test` reports `Test Files 81 passed (81)` and
  `Tests 320 passed (320)` (311 + 4 + 2 + 2 + 1) with coverage ≥ 90% lines in `src/core/**` and ≥ 70% overall;
  `npm run e2e` lists 186 tests (180 + 6) and passes all non-skipped ones; `npm run test:tooling` passes with its
  pre-change count (counts read from the runner summaries). No new URL or `fetch` appears in `src/**`.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-12: README describes the reason
- Verifies: DoD#7
- Behaviour: Given `README.md`, Then the Advanced feedback paragraph says the feedback shows one reason sentence
  (situation, seat with its group, the chart's action and the hand in words) built by
  `src/core/reason/reason.ts`, gives the example "Facing a raise in HJ (Middle), re-raise with ace-king suited.",
  and says the table diagram is hidden while the feedback is shown.
- Verification: command `grep -q "src/core/reason/reason.ts" README.md && grep -q "Facing a raise in HJ (Middle), re-raise with ace-king suited." README.md`

## 7. Edge cases
- BB limpers (call/fold → check; only raise and call cells exist) — SPEC-03, SPEC-06.
- SB call in unopened and limpers ("complete") — SPEC-06.
- Blind-defence contexts put the seat inside the phrase — SPEC-02.
- Borderline cells — reason states only the main action — SPEC-06 (A-3).
- Unknown hand class — SPEC-05 (A-6).
- Same reason for every pick and grade — SPEC-07.
- Tap on the reason continues (it is inside the feedback) — SPEC-07, SPEC-09.
- Narrow 320 px: the row wraps and the reason wraps to three lines with no horizontal scroll — SPEC-10.
- Next card after Continue: no stale reason, table back — SPEC-07, SPEC-08.
- Spots never dealt (5 excluded chart spots) still get a sentence — SPEC-06 covers all 52 `CHART_SPOTS`.
- Storage, network, permissions, concurrency: N/A — nothing stored or fetched; the reason is a pure function.

## 8. Security considerations
- No new trust boundary: inputs are the dealt card (from `DRILLABLE_SPOTS`/`HAND_CLASSES`) and the bundled chart;
  the sentence is rendered as React text (no HTML injection). No new dependency, request (SPEC-10 origin check),
  secret, logging or randomness.

## 9. Non-functional
- Fit 375 × 667: longest line + longest reason measured at 491 px (SPEC-10 enforces ≤ 667).
- Reason length: 47–88 characters over all 7,943 cells (limit 200, SPEC-04).
- Cost: `advancedReason` is a few string operations per render; the 7,943-cell test runs in well under a second
  (fast correctness, stays in `npm test`). Test cost: +9 Vitest tests, +6 sweep tests.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Advanced drill", tap an answer and read the reason under the grade badge; also `npm run e2e -- e2e/layout-sweep.spec.ts`
- New tests (path → SPEC ids):
  - `src/core/reason/reason.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04 (acceptance)
  - `src/core/reason/reason-rules.test.ts` → SPEC-05, SPEC-06 (unit)
  - `src/ui/AdvancedDrill.reason.test.tsx` → SPEC-07, SPEC-08 (acceptance)
  - `src/ui/Feedback.test.tsx` → SPEC-09 (unit, added test)
  - `e2e/layout-sweep.spec.ts` → SPEC-10 (registration; locked, additive change)
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling` are green.
  2. `npm run build && npm run preview`; at 375 × 667 open Advanced drill, tap any answer: the table diagram goes
     away, the hole cards, action line and marked answer stay, and below them the grade badge, Continue and one
     reason sentence naming the situation, "<seat> (<group>)", the action and the hand in words — no scrolling.
     Tap the reason → next card with the table back. Repeat until a BB facing limpers card: its reason says
     "check", never "call".
  3. Mutations (each must fail a listed test, then revert): use `ANSWER_NAMES`/`cell.action` instead of `answerFor`
     (SPEC-03, SPEC-06); drop the seat group from the label (SPEC-01, SPEC-02, SPEC-04); return "raise" for every
     raise (SPEC-01, SPEC-06); keep the table diagram after an answer (SPEC-08, SPEC-10 fit); render the reason
     outside the Feedback section (SPEC-07, SPEC-09).
- Orchestrator-only steps (not for the builder): done — `e2e/layout-sweep.spec.ts` is unlocked under all 8 owners
  (TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2) for the one additive state; it
  re-locks at the next green gate.

## 11. Open questions
None. Q-1 (option (a)), Q-2 and Q-3 answered as recommended; see `doit/TASK-6.3/qa.md`.

## 12. Clarifications log
See `doit/TASK-6.3/qa.md`.
