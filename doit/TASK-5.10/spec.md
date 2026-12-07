# Spec: TASK-5.10 — Answer an Advanced card with only the legal actions

Status: READY (approved 2026-12-06)
Task: TASK-5.10 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-005.1–005.4, REQ-016.5 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Advanced drill card (TASK-5.8/5.9) gets its answer buttons: exactly the legal answers of the card's spot from
`legalAnswers` (TASK-1.7) — Check, Raise in BB limpers; Fold, Call, Raise everywhere else — in the order Fold, Check or
Call, Raise. A tap grades the answer with `gradeAdvanced` (TASK-1.8), builds the answer record with
`buildAnswerRecord` (TASK-1.9), marks the picked button on the card and hands `{card, grade, record}` to the feedback
step through an `onAnswered` callback. Rendering the feedback and dealing the next card stay with TASK-6.2.

## 2. Scope
- In scope:
  - `src/ui/AdvancedDrill.tsx`: an answer group in `AdvancedCardView` (buttons from `legalAnswers(card.spot)`, text
    from `ANSWER_NAMES`), the picked-answer mark, and in `AdvancedDrill` the grade + record hand-off via a new
    `onAnswered` prop; a `card` test hook prop so fixture cards (BB limpers, AA UTG, 72o BB) can be driven through the
    real drill component (the route still deals unopened cards only until TASK-5.7).
  - Layout CSS for the answer row and the picked mark in `src/ui/app.css`.
  - Updating the shared layout sweep: the existing "Advanced drill card" state now also waits for its answer buttons;
    one new state "Advanced drill answered".
  - One e2e journey (REQ-005 fit criterion: "e2e check of the BB limpers and SB unopened buttons") in Chromium and
    WebKit, using the existing server-rendered fixture page.
  - README: one paragraph on the answer buttons.
- Not doing:
  - Rendering feedback (grade word, colour, icon, Major, chart answer, reason, chart grid), Continue and the next card
    (TASK-6.2–6.5). After answering, the screen stays on the answered card until Back to Home; reopening deals a new
    card (as today, `src/ui/AdvancedDrill.tsx:33`).
  - Keyboard shortcuts for answers (TASK-5.12); the countdown/time-out (TASK-10.4); decks, deck ids, storing records
    (TASK-7.3, TASK-7.15); the level-aware dealer and routed non-unopened spots (TASK-5.7); palette colours (TASK-2.15).
  - Changes to `legalAnswers`, `ANSWER_NAMES`, `gradeAdvanced`, `buildAnswerRecord`, `Feedback`, `BasicDrill`,
    `TableDiagram`, `advanced-fixtures.ts`, Playwright/Vitest config, CI, npm scripts. No slow tests (nothing here is a
    speed/scale check).
- Scope budget: files=8, lines=450   (AdvancedDrill.tsx ~60; app.css ~25; AdvancedDrill.answers.test.tsx ~150;
  AdvancedDrill.answer-rules.test.tsx ~120; e2e/advanced-answers.spec.ts ~35; layout-sweep ~20; README ~8;
  AdvancedDrill.test.tsx 0–5 if an existing assertion needs the new group excluded)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Until decks exist, the hand-off record's `deckId` is `` `advanced-${seed}` `` where `seed` is the screen's resolved seed (`seed ?? clockSeed()`, read once per mount). Nothing is stored in this story | yes | `buildAnswerRecord` rejects an Advanced record without a non-empty deck id (`src/core/record/answer-record.ts:106-108`); deck ids are TASK-7.15's; one screen open is the nearest thing to a deck today | A `deckId` prop defaulting to a constant `'advanced'`; `crypto.randomUUID()` |
| A-2 | `answeredAt = Date.now()` at the click; `answerMs = performance.now()` at the click minus `performance.now()` read in a mount effect (stored in a ref) | yes | TASK-1.9 A-3 makes the caller supply the clock (`doit/TASK-1.9/spec.md:48`); reading the clock in an effect/handler keeps render pure (`react-hooks` lint); TASK-10.4 will own precise card-shown timing | Reading `performance.now()` in the `useState` initializer; a `now` prop |
| A-3 | The hand-off carries the card too: `AdvancedAnswered = { card, grade, record }` | yes | The task says grade and record are handed over; TASK-6.3–6.5 need the spot, prior action and cards to render feedback, and the record keeps only cards as strings | `{ grade, record }` only; `record` only (it already holds `grade`/`major`) |
| A-4 | One answer per card: after a pick, further clicks on any answer button do nothing and `onAnswered` is not called again. Buttons get `aria-disabled="true"` (not native `disabled`) so the picked button keeps full text contrast | yes | Task notes: single answer per card is the implementation choice shared with Basic (`src/ui/BasicDrill.tsx:43-61`, buttons are replaced once picked) | Native `disabled`; allow changing the answer |

## 3. Current system
- React 19 + Vite, TypeScript, Vitest (happy-dom component tests with `createRoot` + `act`, e.g.
  `src/ui/AdvancedDrill.test.tsx:1-53`), Playwright e2e with Chromium and WebKit projects incl. 375×667
  (`playwright.config.ts:9-10,27-29`), ESLint + Prettier (`package.json` scripts `lint`, `typecheck`, `format`).
  Coverage thresholds: overall lines 70, `src/core/**` lines 90 (`vite.config.ts:41-44`).
- `src/ui/AdvancedDrill.tsx:8-25` `AdvancedCardView({card})` renders h1, hole cards, `TableDiagram`, action line;
  `:32-36` `AdvancedDrill({seed})` deals one card per mount with `dealAdvancedCard(createRandom(seed ?? clockSeed()))`
  (unopened spots only, `src/core/deal/advanced-card.ts:143-151`). Route: `src/ui/routes.ts:20`.
- Basic drill hand-off pattern (`src/ui/BasicDrill.tsx:23-61`): `pick` state; a group
  `<div className="tier-answers" role="group" aria-labelledby=…>` of `<button type="button">`; grading
  (`gradeBasic`) happens when rendering `Feedback`. Basic builds no answer record.
- Legal answers: `legalAnswers(spot)` → `['check','raise']` for BB limpers, else `['fold','call','raise']`, already in
  display order (`src/core/answer/answer.ts:26-37`); button text `ANSWER_NAMES` (`:10-15`).
- Grading: `gradeAdvanced(spot, hand, answer)` (`src/core/grade/grade.ts:57-75`); AA UTG unopened = raise → Correct
  (`src/core/grade/grade-advanced.test.ts:26-34`); 72o BB limpers chart call → Check (`src/core/answer/answer.test.ts:31`).
- Record: `buildAnswerRecord(AnsweredCard)` (`src/core/record/answer-record.ts:100-151`): needs `mode`, `hand`,
  `cards`, `spot`, `answer`, `answerMs`, `answeredAt`, `deckId` (non-empty for advanced), `lessonId: null`.
- Fixtures: `ADVANCED_FIXTURES` (SB unopened, BB limpers, AKo Ah Kd) and `ACTION_FIXTURES['BB limpers']`
  (`src/ui/advanced-fixtures.ts:15-30,84`); `makeCard(rank, suit)` with `RANK_CHARS='23456789TJQKA'`,
  `SUIT_CHARS='cdhs'` (`src/core/cards/cards.ts:10-17`).
- Layout sweep: `e2e/layout-sweep.spec.ts:28-186` (`SWEEP_STATES`; `drillCard: true` checks fit 375×667; every state
  gets axe, 44×44 touch targets, no horizontal scroll, same-origin requests). Advanced state at `:174-185`.
- Static fixture pages for e2e: `screenFixtureHtml` (`e2e/support/home-fixture.ts:9-18`), used by
  `e2e/prior-action.spec.ts:7-12`.
- CSS: `.tier-answers button { width:100%; min-height:44px; padding:8px 16px; font:inherit }` (`src/ui/app.css:88-93`);
  `.seat[aria-current='true'] { border-width:3px; font-weight:bold }` (`:241-244`); `.table-diagram` 184 px tall
  (`:190-194`).
- Existing code to reuse:
  - `src/core/answer/answer.ts` → `legalAnswers`, `ANSWER_NAMES`, `type Answer` (never hard-code the button lists).
  - `src/core/grade/grade.ts` → `gradeAdvanced`, `type Grade`.
  - `src/core/record/answer-record.ts` → `buildAnswerRecord`, `type AnswerRecord`.
  - `src/ui/advanced-fixtures.ts` → `ADVANCED_FIXTURES.SB`, `ACTION_FIXTURES['BB limpers']`, `ADVANCED_FIXTURES.BB`.
  - `e2e/support/home-fixture.ts` → `screenFixtureHtml`; `src/ui/AdvancedDrill.test.tsx:22-53` mount/click helpers
    pattern (copy into the new test files; do not import across test files).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Buttons come from `legalAnswers(card.spot)` mapped through `ANSWER_NAMES`, in that order | A per-component list | REQ-005.4 order is already encoded once in `ANSWERS` (`src/core/answer/answer.ts:7`) | no | n/a |
| D-2 | After a pick the screen shows the same card with the picked button marked (`aria-pressed="true"`, 3 px border, bold) and all answer buttons `aria-disabled="true"`; no feedback block, no Continue — those come with TASK-6.2 | Render today's Basic `Feedback` (grade word + "Your answer" line + Continue → next card) now; leave buttons live | Q-1 answered (a): stays inside this story's stated outcome; TASK-6.2 AC#6 owns Continue and the next Advanced card | yes (user-visible UX) | Approved by Q-1 |
| D-3 | Answer layout: the buttons sit in one horizontal row of equal-width buttons (min-height 44 px, gap 8 px) directly below the action line; the group has no visible prompt, only an accessible name "Your action" | A stacked column like Basic's tier buttons with a visible prompt such as "Your play?" | Q-2 answered (a). Estimate at 375×667: page today ≈ 550 px tall (padding, back link, h1, 126 px cards, 184+32 px table, action line); a row adds ≈ 52 px, a stacked column with prompt ≈ 180 px (over 667) | yes (user-visible UX/text) | Approved by Q-2 |
| D-4 | Grade and record are built in the click handler (not a state updater, not during render) and passed to `onAnswered` exactly once | Build in render like Basic's `gradeBasic` call | StrictMode calls updaters twice (`src/ui/BasicDrill.tsx:26`); the hand-off is an event, not render output | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/AdvancedDrill.tsx` — answer group, picked mark, `onAnswered` hand-off, `card` test hook.
- `src/ui/app.css` — `.advanced-answers` row and the picked mark.
- `src/ui/AdvancedDrill.answers.test.tsx` — new, acceptance (happy-dom): SPEC-01, SPEC-02, SPEC-03.
- `src/ui/AdvancedDrill.answer-rules.test.tsx` — new, unit (happy-dom): SPEC-04, SPEC-05, SPEC-06, SPEC-07.
- `e2e/advanced-answers.spec.ts` — new, the story's one e2e journey: SPEC-08.
- `e2e/layout-sweep.spec.ts` — update "Advanced drill card", add "Advanced drill answered": SPEC-09.
- `README.md` — answer buttons paragraph: SPEC-10.
- `src/ui/AdvancedDrill.test.tsx` — only if an existing assertion breaks because of the new buttons (expected: none).

### Components, interfaces and data
```ts
// src/ui/AdvancedDrill.tsx
export interface AdvancedAnswered {
  readonly card: DealtAdvancedCard;
  readonly grade: Grade;          // gradeAdvanced(card.spot, card.hand, answer)
  readonly record: AnswerRecord;  // buildAnswerRecord({...})
}

export interface AdvancedCardViewProps {
  readonly card: DealtAdvancedCard;
  /** The picked answer; undefined until the learner answers. */
  readonly pick?: Answer;
  /** Called on a click of an answer button while pick is undefined. Absent: buttons render, clicks do nothing. */
  readonly onAnswer?: (answer: Answer) => void;
}

export interface AdvancedDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. Also names the deck id (A-1). */
  readonly seed?: number;
  /** Test hook; the route deals with dealAdvancedCard. */
  readonly card?: DealtAdvancedCard;
  /** The feedback step. Called exactly once per card, with the graded record. */
  readonly onAnswered?: (answered: AdvancedAnswered) => void;
}
```
- `AdvancedCardView` keeps everything it renders today and adds, after the action line:
  `<div className="advanced-answers" role="group" aria-label="Your action">` with one
  `<button type="button">` per `legalAnswers(card.spot)` entry, text `ANSWER_NAMES[a]`. While `pick === undefined`
  the buttons have no `aria-pressed`/`aria-disabled`. Once `pick` is set every answer button has
  `aria-disabled="true"`, the picked one `aria-pressed="true"`, the others `aria-pressed="false"`, and clicks do not
  call `onAnswer`.
- `AdvancedDrill` state: `{ seed, card }` resolved once (`seed ?? clockSeed()`; `card ?? dealAdvancedCard(createRandom(seed))`),
  `pick: Answer | undefined`, a ref `shownAt` set by a mount effect to `performance.now()` (A-2). Click handler
  `onAnswer(answer)`: if `pick !== undefined` return; read `answeredAt = Date.now()`,
  `answerMs = performance.now() - shownAt`; `grade = gradeAdvanced(card.spot, card.hand, answer)`;
  `record = buildAnswerRecord({ mode: 'advanced', hand: card.hand, cards: card.cards, spot: card.spot, answer,
  answerMs, answeredAt, deckId: `advanced-${seed}`, lessonId: null })`; `setPick(answer)`;
  `onAnswered?.({ card, grade, record })`.

### Rules and algorithms
- Worked examples:
  - BB limpers (any hand) → buttons ["Check", "Raise"].
  - SB unopened → ["Fold", "Call", "Raise"].
  - AA (As Ah), UTG unopened, Raise → grade `{grade:'correct', major:false}`; record `answer 'raise'`,
    `grade 'correct'`, `major false`, `mode 'advanced'`, `spot {seat:'UTG', situation:'unopened'}`, `hand 'AA'`,
    `cards ['As','Ah']`, `timedOut false`, `lessonId null`.
  - 72o (7c 2d), BB limpers, Check → record `answer 'check'`, `grade 'correct'`, `major false`.
- CSS (`app.css`): `.advanced-answers { display:flex; gap:8px; }`,
  `.advanced-answers button { flex:1 1 0; min-width:0; min-height:44px; padding:8px 16px; font:inherit; }`,
  `.advanced-answers button[aria-pressed='true'] { border:3px solid; font-weight:bold; }`. No colours (palette is
  TASK-2.15).

### Error handling and configuration
- `gradeAdvanced` throws for an illegal answer; the UI only offers `legalAnswers`, so it cannot happen. `buildAnswerRecord`
  throws on negative `answerMs`; `performance.now()` is monotonic, so it cannot happen. No try/catch is added.
- No new settings.

## 6. Behaviour specification

### SPEC-01: BB limpers card offers exactly Check then Raise
- Verifies: AC#1
- Behaviour: Given `<AdvancedDrill card={ACTION_FIXTURES['BB limpers']} />` (and also `ADVANCED_FIXTURES.BB`), When the
  learner reads the answers, Then the group named "Your action" contains exactly two buttons with text
  `['Check', 'Raise']` in that order, and no button anywhere in the rendered screen has text "Fold" or "Call".
- Verification: acceptance `src/ui/AdvancedDrill.answers.test.tsx::a BB limpers card offers exactly Check then Raise and no Fold or Call`

### SPEC-02: SB unopened card offers exactly Fold, Call, Raise
- Verifies: AC#2
- Behaviour: Given `<AdvancedDrill card={ADVANCED_FIXTURES.SB} />`, When the learner reads the answers, Then the
  "Your action" group contains exactly three buttons with text `['Fold', 'Call', 'Raise']` in that order and no
  "Check" button exists.
- Verification: acceptance `src/ui/AdvancedDrill.answers.test.tsx::an SB unopened card offers exactly Fold, Call, Raise in that order`

### SPEC-03: the picked answer is marked and the graded record is handed to the feedback step
- Verifies: AC#3
- Behaviour: Given `<AdvancedDrill seed={7} card={AA_UTG} onAnswered={spy} />` where `AA_UTG` is
  `{spot:{seat:'UTG',situation:'unopened'}, hand:'AA', cards:[As, Ah], prior: priorActionFor(spot)}`, When the learner
  clicks Raise, Then the Raise button has `aria-pressed="true"`, Fold and Call have `aria-pressed="false"`, and `spy`
  was called once with `grade` `{grade:'correct', major:false}` and a `record` with `answer 'raise'`,
  `grade 'correct'`, `major false`, `mode 'advanced'`, `hand 'AA'`, `cards ['As','Ah']`,
  `spot {seat:'UTG', situation:'unopened'}`, `timedOut false`. And Given `72o` (7c 2d) in BB limpers (prior from
  `ACTION_FIXTURES['BB limpers'].prior`), When the learner clicks Check, Then Check has `aria-pressed="true"` and the
  handed-over record has `answer 'check'`, `grade 'correct'`, `major false`.
- Verification: acceptance `src/ui/AdvancedDrill.answers.test.tsx::answering Raise on AA in UTG and Check on 72o in BB limpers marks the pick and hands over a Correct record`

### SPEC-04: every drillable spot shows exactly its legal answers
- Verifies: AC#1, AC#2
- Behaviour: Given each of the 47 `DRILLABLE_SPOTS` (card built with `priorActionFor(spot, createRandom(1))`, hand
  AKo Ah Kd), When `AdvancedCardView` renders it, Then the button texts in the "Your action" group equal
  `legalAnswers(spot).map(a => ANSWER_NAMES[a])` — `['Check','Raise']` for BB limpers only, `['Fold','Call','Raise']`
  for the other 46.
- Verification: unit `src/ui/AdvancedDrill.answer-rules.test.tsx::every drillable spot shows exactly its legal answers in order`

### SPEC-05: one answer per card
- Verifies: AC#3
- Behaviour: Given an answered card (Fold clicked on `ADVANCED_FIXTURES.SB` with `onAnswered={spy}`), When the
  learner clicks Raise and then Fold again, Then `spy` was called exactly once (answer `'fold'`), Fold stays the only
  button with `aria-pressed="true"`, and all three buttons have `aria-disabled="true"`. Before any click no answer
  button has `aria-pressed` or `aria-disabled`.
- Verification: unit `src/ui/AdvancedDrill.answer-rules.test.tsx::a second click neither changes the pick nor hands over a second record`

### SPEC-06: the record carries the deck id and clock values
- Verifies: AC#3
- Behaviour: Given `<AdvancedDrill seed={42} card={ADVANCED_FIXTURES.CO} onAnswered={spy} />`, When the learner clicks
  Raise, Then the record has `deckId 'advanced-42'`, `lessonId null`, `chartVersion` = `FULL_RING_CHART_VERSION`,
  `answeredAt` between `Date.now()` read just before and just after the click (inclusive), `answerMs` an integer ≥ 0,
  and `isAnswerRecord(record)` is true; `handed.card` is the same object as the `card` prop and `handed.grade` equals
  `{grade: record.grade, major: record.major}`.
- Verification: unit `src/ui/AdvancedDrill.answer-rules.test.tsx::the handed-over record has the screen's deck id, clock values and a valid shape`

### SPEC-07: the routed drill (no handler) answers without error
- Verifies: AC#2, AC#3
- Behaviour: Given `<AdvancedDrill seed={s} />` for seeds 0–9 with no `onAnswered`, When the learner clicks the third
  answer button, Then the buttons are `['Fold','Call','Raise']` (routed cards are unopened), Raise is marked
  `aria-pressed="true"`, and nothing throws.
- Verification: unit `src/ui/AdvancedDrill.answer-rules.test.tsx::the routed drill deals unopened cards whose Raise can be picked without a handler`

### SPEC-08: e2e — BB limpers and SB unopened answer buttons in Chromium and WebKit
- Verifies: AC#1, AC#2, DoD#2
- Behaviour: Given the fixture page `screenFixtureHtml(createElement(AdvancedCardView, {card}))` for
  `ADVANCED_FIXTURES.BB` and then `ADVANCED_FIXTURES.SB`, When the page is shown, Then
  `page.getByRole('group', {name: 'Your action'}).getByRole('button')` has text `['Check','Raise']` and
  `['Fold','Call','Raise']` respectively, each button visible.
- Verification: integration `e2e/advanced-answers.spec.ts::fixture BB limpers and SB unopened cards show Check, Raise and Fold, Call, Raise`

### SPEC-09: layout sweep covers the card with answers and the answered card
- Verifies: DoD#1, DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given `SWEEP_STATES`, Then "Advanced drill card" (existing, `drillCard: true`) additionally waits until
  the "Your action" group shows 3 visible buttons, and a new state "Advanced drill answered" (`drillCard: true`) opens
  `/`, clicks "Advanced drill", clicks "Raise", and waits until Raise has `aria-pressed="true"`. When the sweep runs in
  every project (incl. `chromium-375x667`, `webkit-375x667`), Then both states pass axe (0 violations), every visible
  control (each answer button) ≥ 44×44 CSS px, no horizontal scroll at 320–1440 px, the card fits 375×667 without
  vertical scrolling, and no request leaves the app origin.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-10: README describes the answer buttons
- Verifies: DoD#8
- Behaviour: README's Advanced drill paragraph states that the card shows only the legal answers (Check and Raise for
  the BB facing limpers, otherwise Fold, Call and Raise, in that order), that a tap marks the pick, grades it and
  builds the answer record for the feedback step, and that feedback and the next card are not shown yet.
- Verification: manual `README.md` Advanced drill paragraph read by the Judge

### SPEC-11: full suite, coverage, lint, typecheck and format pass
- Verifies: DoD#2, DoD#3, DoD#4
- Behaviour: When CI's commands run, Then all Vitest and Playwright tests pass, coverage stays ≥ 90 % lines for
  `src/core/**` and ≥ 70 % overall (enforced by `vite.config.ts:41-44`), and lint (ESLint `--max-warnings 0` +
  Prettier check) and `tsc` exit 0.
- Verification: command `npm test && npm run e2e && npm run lint && npm run typecheck`

## 7. Edge cases
- Empty / boundary: BB limpers has two buttons, every other spot three — SPEC-01, SPEC-02, SPEC-04.
- Duplicates (double click / second answer): SPEC-05.
- Invalid input (illegal answer): impossible from the UI (only legal buttons exist); `gradeAdvanced` would throw — N/A.
- Concurrency / StrictMode double invocation: hand-off built in the event handler (D-4); SPEC-05 checks a single call.
- Interruption (leaving before answering): no record is built; nothing persisted — N/A.
- Dependency failure / permissions: no I/O — N/A.
- Narrow screens: three buttons in a row at 320 px (≈ 90 px each) — SPEC-09 (touch targets, horizontal scroll).

## 8. Security considerations
- No untrusted input: answers come from a fixed button set; no new network requests (SPEC-09 origin check); no new
  dependencies; no secrets; record is not persisted here. Randomness unchanged (seeded source, TASK-1.5).

## 9. Non-functional
- Fit: an Advanced card with table, action line and all answer buttons fits 375×667 without vertical scroll in
  Chromium and WebKit (SPEC-09). Touch targets ≥ 44×44 CSS px (SPEC-09). No horizontal scroll at 320–1440 px.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `http://localhost:5173/limitflash/`, pick "Advanced drill", tap an answer
- New tests (path → SPEC ids):
  - `src/ui/AdvancedDrill.answers.test.tsx` → SPEC-01, SPEC-02, SPEC-03 (acceptance, happy-dom)
  - `src/ui/AdvancedDrill.answer-rules.test.tsx` → SPEC-04 … SPEC-07 (unit, happy-dom)
  - `e2e/advanced-answers.spec.ts` → SPEC-08 (the story's one e2e journey)
  - `e2e/layout-sweep.spec.ts` → SPEC-09 (registration only)
- End-to-end scenario for the Judge: `npm run build && npx vite preview --port 4173`, open
  `http://localhost:4173/limitflash/` at 375×667 in Chromium and WebKit, pick "Advanced drill". Below the action line
  three buttons read Fold, Call, Raise in one row, all visible without scrolling. Tap Raise: it is marked (thick
  border, bold), the other two stay plain, further taps do nothing. Back to Home and reopen deals a fresh card with
  live buttons. BB limpers (Check, Raise) is checked via the fixture tests (SPEC-01, SPEC-08) since the route deals
  unopened spots only until TASK-5.7.

## 11. Open questions
- None open. Q-1 resolved (a): mark the picked button and lock the answers; feedback and the next card arrive with
  TASK-6.2 (D-2). Q-2 resolved (a): one row of equal-width buttons, no visible prompt, group named "Your action" (D-3).

## 12. Clarifications log
See `doit/TASK-5.10/qa.md`.
