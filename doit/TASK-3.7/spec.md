# Spec: TASK-3.7 — Learn play behind limpers and facing a raise in lessons 4 and 5

Status: READY (approved 2026-12-06)
Task: TASK-3.7 · Parent/epic: TASK-3 · Requirements: REQ-012, REQ-013, REQ-014 · Dream: limit-flash

## 1. Summary
This task adds lesson 4 "Behind limpers" and lesson 5 "Facing a raise" as lesson data. Both use the TASK-3.6 format and pass the same content rules (3–6 pages, ≤ 120 words a page, chart-checked structured examples, the D-4 free-text rule). Each lesson ends with 5 Advanced practice cards from its own situations:
- lesson 4: drillable `limpers` spots;
- lesson 5: drillable `raise` and `raise-and-calls` spots.

The cards are dealt whatever levels are unlocked. They carry the E05 prior-action stories and only the legal answers (BB limpers: Check and Raise). They are graded, recorded and scheduled exactly as lesson 2–3 cards are. The UI, the dealer and the save path from TASK-3.6 are reused unchanged, so lessons 4–5 only add two entries to `LESSON_PRACTICE_SITUATIONS`. The task also fixes the TASK-3.6 sweep gap: the lesson feedback sweep state now renders the real `AdvancedFeedback`.

## 2. Scope
- In scope:
  - Lessons 4 and 5 as data in `src/core/lesson/lessons.ts`, with the text in §5 "Lesson text" (pending Q-1).
  - Two entries in `LESSON_PRACTICE_SITUATIONS` (`src/core/lesson/practice.ts`): `4: ['limpers']` and `5: ['raise', 'raise-and-calls']`.
  - Test-only lesson fixture cards in `src/ui/advanced-fixtures.ts`.
  - The layout sweep:
    - re-pin the TASK-3.6 lesson feedback state so it renders the real `AdvancedFeedback` (AC#6);
    - add 5 states.
  - Tests:
    - content (AC#1);
    - property (AC#2, AC#3);
    - UI acceptance (AC#4, AC#5, lesson list);
    - one e2e journey (lesson 5 on a fresh profile).
  - Re-pins in 4 locked unit/UI test files plus the sweep (§5 "Locked tests that change").
  - README Lessons section.
- Not doing:
  - Lessons 6–7 and their scopes (TASK-3.8).
  - Any change to lessons 1–3 text, their practice, or their records.
  - Any change to `dealAdvancedPractice`, `LessonPractice.tsx`, `Learn.tsx`, `AdvancedDrill.tsx`, `lesson.ts` (`partText`, `freeTextProblems`), the deal builders, `storeAnswer`, the record format or the schedule rules.
  - The no-countdown rule (TASK-3.11).
  - Answer keyboard shortcuts.
  - Sweep states for lesson 4–5 middle pages, or a live lesson 4–5 practice-card state (the fixtures are the worst cases).
  - A second e2e journey.
  - Changing how BB limpers action examples render. We avoid them instead (A-3).
- Scope budget: files=13, lines=900. Expected footprint:
  - `lessons.ts` ~+170;
  - `practice.ts` +2;
  - `advanced-fixtures.ts` ~+45;
  - `lessons-4-5.content.test.ts` ~80;
  - `limpers-raise-practice.test.ts` ~120;
  - `Learn.limpers-raise-practice.test.tsx` ~190;
  - `e2e/lesson-facing-raise.spec.ts` ~45;
  - `layout-sweep.spec.ts` ~+120/−25;
  - 4 locked re-pins ~15 in total;
  - README ~+12.

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The scopes are `LESSON_PRACTICE_SITUATIONS[4] = ['limpers']` and `[5] = ['raise', 'raise-and-calls']`. Nothing else changes in `practice.ts` | yes | TASK-3.6 A-1 keyed scopes by lesson number (`src/core/lesson/practice.ts:19-22`). `hasPractice`, `LessonPractice` and Learn then light up lessons 4–5 with no UI code (`src/ui/LessonPractice.tsx:44-49`, `src/ui/Learn.tsx:130`) | A `practice` field on `Lesson` |
| A-2 | Each lesson has 4 pages. Practice records use `deckId: null` | yes | Within REQ-012.2's 3–6. It matches lessons 2–3 and lets the sweep reuse `openLessonLastPage`, which expects "4 / 4" (`e2e/layout-sweep.spec.ts:319-336`). `buildAnswerRecord` requires `deckId: null` for mode lesson (`src/core/record/answer-record.ts:101-104`) | 3, 5 or 6 pages (the sweep helper would then need a page-count parameter) |
| A-3 | The text has no BB limpers action example whose chart action is `call` | yes | `partText` renders the chart action name (`src/core/lesson/lesson.ts:80-81`), so such an example would read "K7s at BB, limpers: Call", while the app's answer there is Check (`src/core/answer/answer.ts:40-42`). The rendering is pinned by locked `lesson.test.ts:53`. Lesson 4 describes Check in prose ("you can check and see the flop for free") and its BB example is a Raise | Change `partText` to use `chartAnswerText` (a locked-test re-pin, and it touches lessons 1–3) |
| A-4 | The D-4 free-text rule (`freeTextProblems`, `src/core/lesson/lesson.ts:188-209`) applies to lessons 4–5. The prose never types fold/call/raise words, so it says "opens for two bets", "opener", "a third bet", "match the two bets", "come along" and "let the hand go". The words "limper(s)", "limps", "callers", "check" and "complete" are not banned and are used | yes | It is the same rule as TASK-3.6 A-5. Each chart action stated is a structured reference (REQ-013.1) | Relax D-4 for this lesson |
| A-5 | Sweep (DoD#5/#6/#9): 5 new states plus the re-pinned TASK-3.6 state (§5 "Layout sweep"). The fixture cards are the worst cases measured below. Feedback fixtures pass `grade: { grade: 'wrong', major: true }`, the longest status, as every existing feedback fixture does | yes | Measured with the real app.css in Chromium and WebKit (§9). The unanswered limpers card with 3 limpers is the tallest lesson card. Lean CI: no live practice-card state and no middle pages | A live state per lesson; one state per page |
| A-6 | One e2e journey: lesson 5 on a fresh profile (level 1 only). It reads 4 pages, answers 5 cards with `press('Enter')` on the first answer, and sees the tick | yes | It proves AC#4 "not blocked" in a real browser. Raise cards have the richest stories. TASK-3.6 already covers the tick path for unopened cards | Lesson 4; no e2e (sweep only) |
| A-7 | The AC#5 card is QJs (Qh Jh) in BB limpers, answered Check: graded Acceptable, Chart "Raise (Check also OK)", schedule box kept | yes | One card exercises the Check-only legal answers, the call→check answer mapping and a borderline cell (`src/core/answer/answer.ts:40-58`). `nextBox` keeps the box on Acceptable (`src/core/schedule/schedule.ts:44`) | AJo answered Raise (Correct only) |
| A-8 | The fake "lesson with no practice" in two locked tests moves from lesson 4 "Behind limpers" to lesson 6 "Re-raises" | yes | Lesson 4 now has practice. Lesson 6 has no scope until TASK-3.8, so both tests keep their meaning (as TASK-3.6 A-10 did) | Delete the assertions |
| A-9 | The re-pinned TASK-3.6 sweep state keeps its name "Lesson practice feedback, longest unopened reason". Its card becomes SB unopened Q8s, the card with the longest unopened reason. The Chart line becomes that card's own "Call", in place of the separately longest "Fold (Raise also OK)" | yes | With the real `AdvancedFeedback`, the reason and Chart line come from one card. Measured: same content height as the old fixture (535 px at 375, 612 px at 320, both browsers), so the state is not loosened | Pick UTG+1 KQo (Chart "Raise (Fold also OK)", reason 1 char shorter; same 535/612 px) |

## 3. Current system
- Lesson data: `src/core/lesson/lessons.ts`.
  - `LESSONS = [HAND_TIERS, POSITION, FOLDED_TO_YOU]` (`:230`).
  - The helpers `S(seat)` (`:75`) and `unopened(hand, seat, action)` (`:76-82`).
- Lesson model and checks: `src/core/lesson/lesson.ts`.
  - `LESSON_TITLES` already holds "Behind limpers" and "Facing a raise" (`:55-63`).
  - `partText` renders an action example as "<hand> at <seat>, <situation>: <Action>" (`:80-81`), e.g. "AQo at HJ, limpers: Raise" or "JJ at HJ, raise-and-calls: Call".
  - `lessonProblems` (`:146-186`).
  - `freeTextProblems` bans `premium|strong|playable|speculative|trash|fold…|call…|raise…` and hand classes in text runs (`:188-209`).
- Locked `src/core/lesson/lessons.content.test.ts:71-115` runs `lessonProblems(LESSONS)` and a mutation check on every example of every lesson, so lessons 4–5 join it automatically.
- `src/core/lesson/practice.ts`:
  - `LESSON_PRACTICE_SITUATIONS` (`:19-22`);
  - `practiceSituations` and `hasPractice` (`:25-32`);
  - `dealAdvancedPractice` (`:37-55`): spots = `DRILLABLE_SPOTS` filtered by the situations, levels ignored; each card is `dealAdvancedCard(random, spots)`, redrawn on a repeated `cardKey`.
- `src/core/deal/advanced-card.ts`:
  - `dealAdvancedCard` picks the spot uniformly, then the hand, the suits and the prior story (`:143-150`);
  - `priorActionFor` (`:111-140`);
  - limpers story `limpRound` (`:65-72`): 1–min(3, seats before) limpers, SB completes, the rest fold;
  - raise story (`:36-43`): one raiser before the learner, 0–3 limpers before the raiser;
  - raise-and-calls story (`:46-54`): one raiser at least two seats before the learner, 1–2 callers after it.
- `src/core/deal/advanced-deal.ts:11-26` — `DRILLABLE_SPOTS` excludes UTG raise, UTG raise-and-calls and UTG+1 raise-and-calls (and two re-raise-not-mine spots). Drillable spots in scope (from `CHART_SPOTS`, `src/core/chart/chart.ts:57-66`):
  - limpers: UTG+1, MP, LJ, HJ, CO, BTN, SB, BB (8 spots);
  - raise: UTG+1, MP, LJ, HJ, CO, BTN (6);
  - raise-and-calls: MP, LJ, HJ, CO, BTN (5).
- `src/core/deal/level-deal.ts:15-24` — `dealableSpots` filters by unlocked levels. Lesson practice does not use it (AC#4).
- `src/core/answer/answer.ts`:
  - `legalAnswers`: BB limpers → `['check','raise']`, else `['fold','call','raise']` (`:34-37`);
  - `answerFor` maps BB limpers fold/call → check (`:40-42`).
- `src/ui/LessonPractice.tsx:44-49,154-210` — mode-aware. Any lesson with a scope gets the Advanced card (no h1 of its own), legal answers, `AdvancedFeedback`, the `mode: 'lesson'` record and the shared save/tick hook.
- `src/ui/AdvancedDrill.tsx:85-113` — `AdvancedFeedback({ card, pick, grade, onContinue })` derives the lines and reason from `card`.
- `src/ui/Learn.tsx:130` — Start practice when `hasPractice(lesson)`.
- `e2e/layout-sweep.spec.ts`:
  - `openLessonLastPage` (`:319-336`);
  - `longestUnopened` (`:339-348`);
  - `openLessonAdvancedFeedbackFixture` (`:350-391`). It renders `Feedback` with copied props, not `AdvancedFeedback` (the doc-54 gap).
  - Its state is at `:727-732`.
- `e2e/support/home-fixture.ts:9-17` — `screenFixtureHtml` server-renders with the real app.css.
- Chart facts used in this spec: all from `src/core/chart/full-ring.expected.tsv`, with line numbers in §5 "Lesson text".
- Tests:
  - `npm test` runs Vitest with coverage thresholds (`vite.config.ts:36-46`). DOM tests use `// @vitest-environment happy-dom` + `react-dom/client` + `act`.
  - e2e runs Playwright, and only `smoke` and `layout-sweep` run the full matrix (`playwright.config.ts:4`).
  - The 1,000-run property `it`s end with a bare `}, 30_000);`.
  - Slow checks are opt-in (`SLOW_TESTS=1`). None are added.
- Existing code to reuse:
  - `src/core/lesson/practice.ts` → `dealAdvancedPractice`, `practiceSituations`, `hasPractice`, `PRACTICE_CARD_COUNT` (unchanged).
  - `src/ui/LessonPractice.tsx`, `src/ui/Learn.tsx` → unchanged practice UI and save/tick path.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedCardView` (`heading: null`) and `AdvancedFeedback` in the sweep fixtures.
  - `src/core/lesson/lessons.ts` → `S(seat)`. Add one general action-example helper next to `unopened`.
  - `src/core/answer/answer.ts` → `legalAnswers`, `chartAnswerText`.
  - `src/core/reason/reason.ts` → `advancedReason`.
  - `src/core/schedule/schedule.ts` → `cardKey`, `scheduleAnswer`.
  - `src/ui/advanced-fixtures.ts` → `AH_KD`, `folds`, `act` and `card` helpers (`:7, :44-53`) for the new fixture cards.
  - `src/core/lesson/lessons-2-3.content.test.ts` → the content-test shape (copy it; do not import from locked tests).
  - `src/ui/Learn.advanced-practice.test.tsx:23-90` → the mount/settle/click/toLastPage helpers (copy them).
  - `e2e/lesson-advanced-practice.spec.ts` → the journey shape.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | No production code beyond `lessons.ts` data and two `LESSON_PRACTICE_SITUATIONS` entries. The TASK-3.6 runner, dealer, card view, feedback and save path are used as they are | Per-lesson components | TASK-3.6 built them scope-driven (D-1, A-1 there). BB limpers legal answers already come from `legalAnswers` | no | n/a |
| D-2 | The text of lessons 4 and 5 is the draft in §5 "Lesson text". Approved by Q-1 (auto-accepted, recommended) | Rewrite or restructure | User-visible content | yes | Approved by Q-1 |
| D-3 | Lesson 5's practice picks a drillable spot uniformly from the 11 raise and raise-and-calls spots (today's `dealAdvancedPractice`), giving raise ≈ 6/11 (54.5 %) and raise-and-calls ≈ 5/11 (45.5 %) of cards. Approved by Q-2 (auto-accepted, recommended) | Situation 50/50 first, then spot | This is a randomness/fairness choice. The recommended option keeps one dealing rule app-wide, and both situations still appear in 94.5 % of single runs | yes | Approved by Q-2 |
| D-4 | The locked-test re-pins in §5 "Locked tests that change" are applied exactly. No assertion is removed and no sweep state is removed. Approved by Q-3 (auto-accepted, recommended) | Leave old tests failing; delete assertions | Lessons 4–5 change the real lesson list, the "no practice" fake lesson and the doc-54 sweep fixture | yes | Approved by Q-3 |
| D-5 | No storage, network, URL or HTML-rendering code changes, so no security review | — | Data plus test-only fixtures | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/lesson/lessons.ts` — modify: add the `example` helper, `BEHIND_LIMPERS` (lesson-4) and `FACING_A_RAISE` (lesson-5). `LESSONS = [HAND_TIERS, POSITION, FOLDED_TO_YOU, BEHIND_LIMPERS, FACING_A_RAISE]`.
- `src/core/lesson/practice.ts` — modify: add `4: ['limpers']` and `5: ['raise', 'raise-and-calls']` to `LESSON_PRACTICE_SITUATIONS`.
- `src/ui/advanced-fixtures.ts` — modify: add `LESSON_FIXTURES` (test-only).
- `src/core/lesson/lessons-4-5.content.test.ts` — create: SPEC-02.
- `src/core/lesson/limpers-raise-practice.test.ts` — create: SPEC-03, SPEC-04, SPEC-09.
- `src/ui/Learn.limpers-raise-practice.test.tsx` — create: SPEC-01, SPEC-05, SPEC-06.
- `e2e/lesson-facing-raise.spec.ts` — create: SPEC-07.
- `e2e/layout-sweep.spec.ts` — modify (locked; re-pin + additive): SPEC-08.
- `src/ui/Learn.test.tsx` — modify (locked re-pin).
- `src/ui/Learn.practice.test.tsx` — modify (locked re-pin).
- `src/ui/Learn.advanced-practice.test.tsx` — modify (locked re-pin).
- `src/core/lesson/advanced-practice.test.ts` — modify (locked re-pin).
- `README.md` — modify: Lessons section.

### Locked tests that change (re-pins; owners from `doit/*/state.json` `locked_tests`)
- `src/ui/Learn.test.tsx` (owner TASK-3.1), lines 101–105 and 128–132. Both `toEqual` lists become:
  ```ts
  ['1 Hand tiers', '2 Position and seat groups', '3 Folded to you', '4 Behind limpers', '5 Facing a raise']
  ```
  Why: AC#1 changes the real list. Line 154 (fake lessons 1 and 3) is unchanged.
- `src/ui/Learn.advanced-practice.test.tsx` (owner TASK-3.6), lines 105–109:
  - the same 5-entry list replaces the 3-entry list;
  - the test name is unchanged (the first three are still listed in that order).
- `src/ui/Learn.practice.test.tsx` (owner TASK-3.2), lines 83–85:
  - `const lesson4 = { ...LESSON_1, id: 'lesson-4', number: 4, title: 'Behind limpers' };` becomes `const lesson6 = { ...LESSON_1, id: 'lesson-6', number: 6, title: 'Re-raises' };`;
  - `lessons={[lesson4]}` becomes `lessons={[lesson6]}`;
  - `toLastPage(other, '4 Behind limpers')` becomes `toLastPage(other, '6 Re-raises')`;
  - both `expect`s are unchanged (A-8).
- `src/core/lesson/advanced-practice.test.ts` (owner TASK-3.6), lines 83–89:
  - `const lesson4: Lesson = { ...lessonByNumber(1), id: 'lesson-4', number: 4, title: 'Behind limpers' };` becomes `const lesson6: Lesson = { ...lessonByNumber(1), id: 'lesson-6', number: 6, title: 'Re-raises' };`;
  - `expect(hasPractice(lesson4)).toBe(false);` becomes `expect(hasPractice(lesson6)).toBe(false);`;
  - line 82 `for (const n of [1, 2, 3])` is unchanged.
- `e2e/layout-sweep.spec.ts`. Owners: TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-3.3, TASK-3.6, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2, TASK-6.3, TASK-6.5, TASK-6.6.
  - Re-pin, AC#6:
    - `openLessonAdvancedFeedbackFixture` (`:350-391`) is rewritten to call the new `openLessonFeedbackFixture`.
    - `card: LESSON_FIXTURES['SB unopened Q8s']`, title `'Folded to you practice'`.
    - The real `AdvancedFeedback` replaces the `Feedback` element. The local `chart` const goes.
    - It keeps every existing assertion (single h1 "Folded to you practice", "5 / 5", status, Continue, `dl.feedback-lines` visible, and the reason equal to `longestUnopened(advancedReason…)` and visible).
    - It adds an exact feedback-lines assertion (below).
    - The import on line 21 `ADVANCED_FIXTURES` becomes `LESSON_FIXTURES` (the old import is then unused).
    - Imports of `AdvancedFeedback` and `Situation` are added.
  - Additive: the 5 states appended after the TASK-3.6 entries.
  - No other existing line changes, and no state is removed or renamed.
- These locked tests stay unchanged and must still pass:
  - `src/core/lesson/lesson.test.ts`, `lessons.content.test.ts`, `lessons-2-3.content.test.ts`, `practice.test.ts`;
  - `src/ui/LessonPractice.test.tsx`, `Learn.ticks.test.tsx`, `Learn.replay.test.tsx`, `practice-start-guard.test.tsx`;
  - all `AdvancedDrill.*.test.tsx`;
  - `e2e/lesson-advanced-practice.spec.ts`, `e2e/lesson-tick.spec.ts`, `e2e/smoke.spec.ts`.

### Components, interfaces and data
- `lessons.ts`:
  ```ts
  const example = (hand: HandClass, seat: Seat, situation: Situation, action: ChartAction): ActionExample =>
    ({ kind: 'action', seat, situation, hand, action });
  ```
  - `unopened` stays as it is.
  - Ids and titles: `{ id: 'lesson-4', number: 4, title: 'Behind limpers' }` and `{ id: 'lesson-5', number: 5, title: 'Facing a raise' }`.
- `practice.ts`:
  ```ts
  export const LESSON_PRACTICE_SITUATIONS = {
    2: ['unopened'],
    3: ['unopened'],
    4: ['limpers'],
    5: ['raise', 'raise-and-calls'],
  };
  ```
  The type is unchanged.
- `advanced-fixtures.ts` (test-only), with suits from `makeCard(rank, suit)`: rank 12 = A, 11 = K, 10 = Q, 6 = 8; suit 1 = d, 2 = h, 3 = s.
  ```ts
  export type LessonFixtureId =
    'SB unopened Q8s' | 'BTN limpers, three limpers' | 'SB limpers KQo' | 'BTN raise-and-calls AQs';
  /** Worst-case lesson practice cards for the layout sweep (TASK-3.7 A-5, A-9). */
  export const LESSON_FIXTURES: Readonly<Record<LessonFixtureId, DealtAdvancedCard>>;
  ```
  | Id | spot | hand, cards | prior (acting order) | action line |
  |---|---|---|---|---|
  | `SB unopened Q8s` | SB unopened | Q8s, Qs 8s | `priorActionFor(spot)` (7 folds) | "Folded to you. You're on the SB." |
  | `BTN limpers, three limpers` | BTN limpers | AKo, `AH_KD` | UTG limp, UTG+1 limp, MP fold, LJ fold, HJ limp, CO fold | "UTG limps, UTG+1 limps, HJ limps. You're on the BTN." |
  | `SB limpers KQo` | SB limpers | KQo, Kh Qd | UTG limp, UTG+1 limp, MP fold, LJ fold, HJ fold, CO fold, BTN limp | "UTG limps, UTG+1 limps, BTN limps. You're on the SB." |
  | `BTN raise-and-calls AQs` | BTN raise-and-calls | AQs, Ah Qh | UTG raise, UTG+1 call, MP fold, LJ fold, HJ call, CO fold | "UTG raises, UTG+1 calls, HJ calls. You're on the BTN." |
- `layout-sweep.spec.ts`:
  ```ts
  /** TASK-3.7: a lesson practice screen for `card` — back link, h1 `title`, `position`, AdvancedCardView (no heading);
   *  when `pick` is set, the real AdvancedFeedback with grade wrong/major. Asserts the single h1 and the position;
   *  answered: status, Continue, the reason = advancedReason(card) and the feedback lines exactly
   *  ['Your answer', ANSWER_NAMES[pick], 'Chart', chartAnswerText(card)]; unanswered: 9 table seats and every legal
   *  answer visible. */
  async function openLessonFeedbackFixture(page, title: string, card: DealtAdvancedCard, position: string, pick?: Answer): Promise<void>;
  /** TASK-3.7: the first longest advancedReason over the drillable spots in `situations` and every hand. */
  function longestReasonIn(situations: readonly Situation[]): string;
  ```

### Rules and algorithms
- Dealing: `dealAdvancedPractice(random, practiceSituations(lesson))`, unchanged. Examples:
  - Lesson 4 with `createRandom(7)` deals MP limpers 86s, HJ limpers 86s, LJ limpers T2s, CO limpers Q4s and BB limpers 76s. The same class at two spots is not a repeat (TASK-3.6 A-2: the key is `cardKey`).
  - Lesson 5 with `createRandom(7)` deals:
    - LJ raise 86s ("UTG raises. You're on the LJ.");
    - BTN raise 86s;
    - MP raise-and-calls JTo ("UTG raises, UTG+1 calls. You're on the MP.");
    - BTN raise Q4s;
    - BTN raise-and-calls 76s ("UTG raises, LJ calls, CO calls. You're on the BTN.").
  - Both situations appear in that run.
- Situation mix (D-3, pending Q-2): spot-uniform over 11 spots. Measured with `createRandom(20261209)` over 1,000 runs (5,000 cards): raise share 0.5476, and 931 of 1,000 runs contain both situations. With lesson 4 and `createRandom(20261208)`, 0.1182 of cards are BB limpers (expected 1/8). Both loops together take about 15 ms.
- AC#5 worked example: QJs (Qh Jh) at BB limpers. The cell is raise, borderline, alternative call. Answering Check gives:
  - `gradeAdvanced` → `{ grade: 'acceptable', major: false }`;
  - status "Acceptable";
  - lines "Your answer" "Check" and "Chart" "Raise (Check also OK)";
  - reason "Facing limpers in BB (Blinds), raise with queen-jack suited.";
  - record `{ mode: 'lesson', hand: 'QJs', spot: { seat: 'BB', situation: 'limpers' }, answer: 'check', grade: 'acceptable', major: false, deckId: null, lessonId: 'lesson-4' }`;
  - with the stored `adv:BB:limpers:QJs` = `{ box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 }`, the new schedule is `scheduleAnswer(that, 'acceptable', record.answeredAt)`, still box 2.

### Lesson text (draft for Q-1; data form)
Parts join verbatim. `S(x)` = `{ kind: 'seat', seat: x }`, which renders "<seat> (<group>)". `E(h, s, sit, a)` = `example(h, s, sit, a)`, which renders "<h> at <s>, <sit>: <Action>". Each `¶` is one paragraph (array). Every example was checked against `full-ring.expected.tsv`; the line is given as `:n`. None is borderline. Word counts use `pageWordCount`.

**Lesson 4 — Behind limpers** (4 pages; 86 / 71 / 73 / 116 words; 11 examples)
- Page 1
  - ¶ "A limper is a player who comes in for just one bet instead of opening for two. When players have limped before you, the pot already holds their chips and nobody has shown much strength yet."
  - ¶ "That changes the chart in two ways. Your best hands put in a second bet to make the limpers pay and to thin the field: ", E(AQo, HJ, limpers, raise) `:1887`, "."
  - ¶ "Hands that do well in a big pot come along for one bet behind them: ", E(98s, HJ, limpers, call) `:1932`, "."
- Page 2
  - ¶ "In an Early seat, with one limper ahead of you, seven players still act behind you, so the list stays short."
  - ¶ "Big pairs and big aces go in for two bets: ", E(AKo, UTG+1, limpers, raise) `:1367`, "."
  - ¶ "Small pairs come along for one bet, hoping to make three of a kind: ", E(44, UTG+1, limpers, call) `:1494`, "."
  - ¶ "Most other hands wait for a better spot, even good-looking ones: ", E(KQo, UTG+1, limpers, fold) `:1381`, "."
- Page 3
  - ¶ "Further round the table the list grows, because fewer players are left to act behind you. From the ", S(BTN), " the same hand goes in for two bets: ", E(KQo, BTN, limpers, raise) `:2226`, "."
  - ¶ "Suited hands that can make straights and flushes like a crowd, so they come along cheaply rather than build the pot: ", E(T9s, CO, limpers, call) `:2087`, "."
  - ¶ "Offsuit hands without two high cards still stay out: ", E(K9o, BTN, limpers, fold) `:2265`, "."
- Page 4
  - ¶ "In the ", S(SB), " half a bet is in already, so completing costs only half a bet and many hands come along: ", E(QTs, SB, limpers, call) `:2398`, ". You act first after the flop, so only the very best go in for more: ", E(AQo, SB, limpers, raise) `:2394`, "."
  - ¶ "In the ", S(BB), " your blind already covers the limpers, so you never need to give up a hand: you can check and see the flop for free. With its best hands the chart puts in more: ", E(AJo, BB, limpers, raise) `:2576`, "."
  - ¶ "To sum up: behind limpers, go in for more with the best hands, come along cheaply with hands that like a crowd, and let the rest go."

**Lesson 5 — Facing a raise** (4 pages; 77 / 86 / 94 / 110 words; 11 examples)
- Page 1
  - ¶ "When a player before you opens for two bets, the pot is no longer cheap, and that player has told you their hand is good. An opener holds far better hands than a limper, so your list shrinks a lot."
  - ¶ "Facing an opener you can put in a third bet, match the two bets, or let the hand go. With most hands you let it go, even ones you would open yourself: ", E(KQo, HJ, raise, fold) `:3409` (HJ unopened KQo = raise, `:705`), "."
- Page 2
  - ¶ "The best hands put in the third bet, to play against the opener alone: ", E(AKo, MP, raise, raise) `:3057`, "."
  - ¶ "Some good hands just match the two bets. A third bet would mostly run into better hands, but they are too good to let go: ", E(TT, MP, raise, call) `:3100`, "."
  - ¶ "Further round the table the opener may have come from a later seat with more hands, so the list grows. From the ", S(CO), " the same pair goes in for three bets: ", E(TT, CO, raise, raise) `:3607`, "."
- Page 3
  - ¶ "Sometimes other players have already matched the opener's two bets before your turn. These callers make the pot bigger, and they make your hand worth less, because now you must beat several players."
  - ¶ "Even a pair that goes in for three bets against a lone opener now just comes along: ", E(JJ, HJ, raise, raise) `:3424`, " but ", E(JJ, HJ, raise-and-calls, call) `:4607`, "."
  - ¶ "Small pairs and suited connectors like a big pot with many players, so they join in: ", E(55, HJ, raise-and-calls, call) `:4691`, ". Against a lone opener they stay out: ", E(55, HJ, raise, fold) `:3508`, "."
- Page 4
  - ¶ "From the ", S(BTN), " only the blinds act after you, so the list is at its widest: ", E(KQs, BTN, raise, raise) `:3735`, " and ", E(KJs, BTN, raise, call) `:3736`, "."
  - ¶ "Offsuit hands that you would open when nobody is in still stay out against an opener: ", E(KJo, BTN, raise, fold) `:3760` (BTN unopened KJo = raise, `:1056`), "."
  - ¶ "To sum up: against an opener, go in for three bets only with the best hands, match the two bets with good hands just below them, and let the rest go. When others have come along too, go in for three bets less often and play more small pairs and suited hands. The practice cards that follow come from both spots."

### Layout sweep (SPEC-08)
New and re-pinned states. Fixture states server-render through `screenFixtureHtml` with the real app.css. Measured content bottoms are in §9.

| # | Name | Kind | drillCard | Content |
|---|---|---|---|---|
| re-pin | `Lesson practice feedback, longest unopened reason` | fixture | true | `openLessonFeedbackFixture(page, 'Folded to you practice', LESSON_FIXTURES['SB unopened Q8s'], '5 / 5', 'fold')`. Reason "Unopened pot in SB (Blinds), complete with queen-eight suited." equals `longestUnopened(advancedReason…)`. Lines: Your answer, Fold, Chart, Call |
| 1 | `Behind limpers last page` | live | — | `openLessonLastPage(page, '4 Behind limpers', 'Behind limpers')` |
| 2 | `Facing a raise last page` | live | — | `openLessonLastPage(page, '5 Facing a raise', 'Facing a raise')` |
| 3 | `Behind limpers practice card, longest line` | fixture | true | `openLessonFeedbackFixture(page, 'Behind limpers practice', LESSON_FIXTURES['BTN limpers, three limpers'], '1 / 5')`. Action line as in the fixture table, 9 seats, Fold/Call/Raise visible. `check`: `expectInView` on table seats |
| 4 | `Behind limpers practice feedback, longest reason` | fixture | true | `…('Behind limpers practice', LESSON_FIXTURES['SB limpers KQo'], '5 / 5', 'fold')`. Reason "Facing limpers in SB (Blinds), complete with king-queen offsuit." equals `longestReasonIn(['limpers'])`. Lines: Your answer, Fold, Chart, Call |
| 5 | `Facing a raise practice feedback, longest line` | fixture | true | `…('Facing a raise practice', LESSON_FIXTURES['BTN raise-and-calls AQs'], '5 / 5', 'fold')`. Reason "Facing a raise and callers in BTN (Late), re-raise with ace-queen suited.". Lines: Your answer, Fold, Chart, Raise (Call also OK) |

### Error handling and configuration
- No new error paths. The `dealAdvancedPractice` `RangeError('No drillable spot to deal')` cannot fire for the new scopes: 8 × 169 and 11 × 169 possible cards.
- Save or tick failures are unchanged (shared hook, `src/ui/LessonPractice.tsx:74-90`).
- No new settings.

## 6. Behaviour specification

### SPEC-01: Learn lists lessons 1–5 in order and lessons 4–5 offer Start practice
- Verifies: AC#1, DoD#2
- Behaviour: Given the Learn screen with the shipped `LESSONS`, When it opens, Then the lesson buttons read exactly `['1 Hand tiers', '2 Position and seat groups', '3 Folded to you', '4 Behind limpers', '5 Facing a raise']`. Opening "4 Behind limpers" shows h1 "Behind limpers" and "1 / 4". After 3 Next clicks it shows "4 / 4" with Previous, All lessons and Start practice. The same holds for "5 Facing a raise" (h1 "Facing a raise").
- Verification: acceptance `src/ui/Learn.limpers-raise-practice.test.tsx::the Learn screen lists lessons 1 to 5 in order and lessons 4 and 5 end in Start practice after 4 pages`

### SPEC-02: Lessons 4 and 5 pass the content rules and every example matches the chart
- Verifies: AC#1, DoD#2
- Behaviour: Given `LESSONS`, When the content test runs, Then:
  - `lesson-4` (number 4, "Behind limpers") and `lesson-5` (number 5, "Facing a raise") each have 3–6 pages;
  - every page has `pageWordCount` ≤ 120;
  - each lesson has `chartExamples` length ≥ 1;
  - every non-string part is `tier`, `action`, `definition` or `seat`;
  - each action example's action equals `chartCell(FULL_RING_CHART, seat, situation, hand).action`;
  - lesson 4's action examples all have situation `limpers`, and lesson 5's all have `raise` or `raise-and-calls`, with both present;
  - no action example is BB limpers with action `call` (A-3);
  - `lessonProblems([lesson])` is `[]` and `freeTextProblems(lesson)` is `[]`.
  - For every action example, a copy of the chart with that cell's action changed to the next action (fold→call→raise→fold) makes `lessonProblems([lesson], { chart, tiers })` contain `"<id> (<n> <title>) page <p>: action example <seat> <situation> <hand> <action> does not match the chart action <changed>"`.
- Verification: acceptance `src/core/lesson/lessons-4-5.content.test.ts::lessons 4 and 5 have 3 to 6 pages of at most 120 words, chart examples from their own situations, and only structured references that match the chart`

### SPEC-03: 1,000 seeded runs of lesson 4's practice deal 5 distinct drillable limpers cards
- Verifies: AC#2, DoD#2
- Behaviour: Given `practiceSituations(lesson 4)` equal to `['limpers']` and `createRandom(20261208)`, When `dealAdvancedPractice(random, situations)` runs 1,000 times, Then every run:
  - returns exactly 5 cards;
  - each spot is in `DRILLABLE_SPOTS` with situation `limpers`;
  - each card's two cards form its hand class;
  - each card's `prior` lists every seat before the learner once, in `SEATS` order, with kinds only `fold`, `limp` or (SB only) `complete`, and 1 to 3 non-folds;
  - `legalAnswers(spot)` is `['check','raise']` when the seat is BB, else `['fold','call','raise']`;
  - the 5 `cardKey(hand, spot)` values are distinct.
  
  Across the runs, at least one card is BB limpers. The `it` ends with a bare `}, 30_000);` and runs in the normal suite.
- Verification: acceptance `src/core/lesson/limpers-raise-practice.test.ts::with a fixed seed 1,000 practice runs of lesson 4 each deal 5 distinct Advanced cards in drillable limpers spots with a limp story before the learner`

### SPEC-04: 1,000 seeded runs of lesson 5's practice deal 5 distinct raise or raise-and-calls cards, and both situations appear
- Verifies: AC#3, DoD#2
- Behaviour: Given `practiceSituations(lesson 5)` equal to `['raise', 'raise-and-calls']` and `createRandom(20261209)`, When `dealAdvancedPractice` runs 1,000 times, Then every run:
  - returns exactly 5 cards;
  - each spot is drillable with situation `raise` or `raise-and-calls`;
  - no spot is UTG raise, UTG raise-and-calls or UTG+1 raise-and-calls;
  - cards form their class;
  - `legalAnswers` is `['fold','call','raise']`;
  - for `raise`, the prior has exactly one `raise`, with only `limp` or `fold` before it and only `fold` after it;
  - for `raise-and-calls`, the prior has exactly one `raise`, at least two seats before the learner, with only `fold` before it and 1 or 2 `call`s (and otherwise `fold`) after it;
  - the 5 `cardKey`s are distinct.
  
  Across the 5,000 cards, both situations appear, and the `raise` share lies in [0.50, 0.59]. That is the spot-uniform expectation 6/11 ≈ 0.545 with > 6σ slack, measured at 0.5476 (D-3, pending Q-2; under the alternative the bound becomes [0.46, 0.54]). The `it` ends with a bare `}, 30_000);`.
- Verification: acceptance `src/core/lesson/limpers-raise-practice.test.ts::with a fixed seed 1,000 practice runs of lesson 5 each deal 5 distinct cards in drillable raise or raise-and-calls spots and both situations appear`

### SPEC-05: Lesson 5 practice deals raise and raise-and-calls cards with only level 1 unlocked
- Verifies: AC#4, DoD#2
- Behaviour: Given `Learn` inside `StoredAnswersContext` `[]` (`unlockedLevels([])` is `[1]`), `LessonTicksProvider` with an empty map, a memory store and `seed={7}`, When the learner opens "5 Facing a raise", reaches the last page and presses Start practice, Then:
  - the screen shows h1 "Facing a raise practice" and "1 / 5";
  - for each card i, the shown seat (`[data-part="your-seat"]`) is `seatLabel(expected[i].spot.seat)`, where `expected = dealAdvancedPractice(createRandom(7), ['raise', 'raise-and-calls'])`;
  - the action line equals `actionLine(expected[i].prior, seat)` and contains "raises";
  - the answers are Fold, Call and Raise;
  - the `expected` situations include both `raise` and `raise-and-calls` (asserted);
  - answering Fold and pressing Continue 5 times returns to Learn with the status "Facing a raise completed";
  - the store holds 5 records with `mode 'lesson'`, `lessonId 'lesson-5'`, `deckId null`, and `[spot.seat, spot.situation, hand]` equal to `expected`'s.
- Verification: acceptance `src/ui/Learn.limpers-raise-practice.test.tsx::with only level 1 unlocked lesson 5's practice deals raise and raise-and-calls cards and is not blocked`

### SPEC-06: A lesson 4 BB limpers card offers Check and Raise and is graded, recorded and scheduled like an Advanced drill card
- Verifies: AC#5, DoD#2
- Behaviour: Given `LessonPractice` for lesson 4 with `advancedCards`:
  - the first card is QJs (Qh Jh) at BB limpers, with prior UTG+1 limp, BTN limp, SB complete and the other seats before BB folding;
  - 4 other distinct cards come from `dealAdvancedPractice(createRandom(99), ['limpers'])` without `adv:BB:limpers:QJs`;
  - a memory store holds `adv:BB:limpers:QJs` = `{ box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 }`.
  
  When the card is shown, Then:
  - the h1 is "Behind limpers practice";
  - the action line is "UTG+1 limps, BTN limps, SB completes. You're on the BB.";
  - the "Your action" group's buttons are exactly `['Check', 'Raise']`.
  
  When the learner clicks Check, Then:
  - Check has `aria-pressed="true"`;
  - the status reads "Acceptable";
  - `dl.feedback-lines` reads "Your answer" "Check" "Chart" "Raise (Check also OK)";
  - `[data-part="reason"]` reads "Facing limpers in BB (Blinds), raise with queen-jack suited.";
  - the stored record matches `{ mode: 'lesson', hand: 'QJs', spot: { seat: 'BB', situation: 'limpers' }, answer: 'check', grade: 'acceptable', major: false, deckId: null, lessonId: 'lesson-4' }`;
  - the stored schedule at `adv:BB:limpers:QJs` equals `scheduleAnswer(seeded, 'acceptable', record.answeredAt)`, with box 2.
- Verification: acceptance `src/ui/Learn.limpers-raise-practice.test.tsx::a lesson 4 card QJs in BB limpers offers Check and Raise and is graded, recorded and scheduled under adv:BB:limpers:QJs`

### SPEC-07: E2E — on a fresh profile, reading lesson 5 and answering its 5 cards ticks it
- Verifies: AC#4, DoD#2
- Behaviour: Given the built app at `APP_URL` on a fresh profile (one test, one journey), When the learner:
  - opens Learn, then "5 Facing a raise";
  - clicks Next until it is gone, waiting for each position change;
  - clicks Start practice;
  - for cards 1–5: waits for "n / 5", checks that `[data-part="action-line"]` contains "raises", presses `press('Enter')` on the first "Your action" button, and clicks Continue;
  
  Then the Learn heading shows, the status "Facing a raise completed" is visible, and the list item holding "5 Facing a raise" shows "Completed".
- Verification: acceptance `e2e/lesson-facing-raise.spec.ts::on a fresh profile reading lesson 5 and answering its 5 raise practice cards ticks it on Learn`

### SPEC-08: The lesson feedback sweep state renders the real AdvancedFeedback, and the new states pass the sweep
- Verifies: AC#6, DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given `SWEEP_STATES` with the re-pinned and 5 new states (§5 "Layout sweep"), When the sweep runs, Then each state passes axe, the 44 × 44 touch targets, no horizontal scroll at 320–1440 px and the same-origin check. Every `drillCard: true` state fits 375 × 667.
  - The re-pinned "Lesson practice feedback, longest unopened reason" builds its feedback with `createElement(AdvancedFeedback, { card, pick, grade, onContinue })`. No `Feedback` element is built with copied props, and no lesson state uses `Feedback` directly.
  - Its `dl.feedback-lines` text equals `['Your answer', 'Fold', 'Chart', chartAnswerText(card.spot, readCell(…))]`. Its reason equals `advancedReason(card.spot, card.hand, cell)` and the longest unopened reason.
  - So a markup or text change in `AdvancedFeedback` (e.g. a dropped Chart line) changes or fails this state.
  - No existing state is removed or renamed.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Lesson practice feedback, longest unopened reason passes the layout sweep`

### SPEC-09: Lesson scopes and practice availability
- Verifies: AC#2, AC#3
- Behaviour: Given `LESSONS`, Then:
  - `practiceSituations` returns `['limpers']` for lesson 4 and `['raise', 'raise-and-calls']` for lesson 5;
  - it still returns `['unopened']` for lessons 2–3 and `undefined` for lesson 1;
  - `hasPractice` is true for lessons 1–5 and false for a number-6 lesson;
  - the same seed deals the same lesson 4 and lesson 5 practice twice (deep-equal);
  - `DRILLABLE_SPOTS` is unchanged after dealing.
- Verification: unit `src/core/lesson/limpers-raise-practice.test.ts::lessons 4 and 5 have their own practice scopes and deal deterministically per seed`

### SPEC-10: Static checks, coverage and README
- Verifies: DoD#3, DoD#4, DoD#8
- Behaviour: Given the finished change, When the checks run, Then:
  - `npm run lint` and `npm run typecheck` exit 0 with zero warnings;
  - `npm test` passes with pure-module coverage ≥ 90 % lines and overall ≥ 70 %;
  - README's Lessons section names the five lessons in its list sentence;
  - it says lesson 4 ends in 5 Advanced cards in limpers spots (BB answers Check or Raise) and lesson 5 in raise and raise-and-calls spots, each with its prior action, scheduled under `adv:<seat>:<situation>:<class>`;
  - it names `lessons-4-5.content.test.ts` with the content tests.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-11: Post-merge user item — the user signs off the text of lessons 4 and 5
- Verifies: DoD#1
- Behaviour: This is a post-merge user item. The judge is not asked to prove it, and autopilot cannot satisfy it. The build must:
  - ship the text exactly as §5 "Lesson text", as approved or edited in Q-1;
  - record Q-1's answer in `doit/TASK-3.7/qa.md`;
  - quote it in the PR body.
  
  The story doc and final report list "[user] review and sign off the text of lessons 4 and 5" as open. DoD#1 stays unticked until the user records the sign-off in the story notes or PR.
- Verification: manual — compare `src/core/lesson/lessons.ts` lesson-4/lesson-5 against spec §5; confirm qa.md Q-1 and the PR body quote. User sign-off is checked after merge.

## 7. Edge cases
- BB limpers (Check, no Fold): SPEC-03 (legal answers per card), SPEC-06 (UI shows exactly Check, Raise; Check is recorded and graded).
- SB limpers (the SB completes; the reason says "complete"): covered by the sweep fixture `SB limpers KQo` (SPEC-08) and by lesson 4's example `QTs at SB, limpers: Call` (SPEC-02).
- Excluded spots (UTG raise, UTG raise-and-calls, UTG+1 raise-and-calls): SPEC-04.
- A raise story with limpers before the raiser ("UTG limps, UTG+1 raises."): allowed by SPEC-04's raise rule. The longest such line is in the existing `Advanced drill raise card, longest line` state.
- The same hand class at two spots in one run (seed 7, lesson 4: 86s at MP and HJ): not a repeat, because keys differ (TASK-3.6 A-2). SPEC-03 checks `cardKey` distinctness.
- A run with only one situation in lesson 5 (p ≈ 5.5 % a run): allowed. AC#3 asks for both across the runs (SPEC-04).
- Levels not unlocked: SPEC-05, SPEC-07.
- A lesson with no scope still shows no Start practice: re-pinned `Learn.practice.test.tsx:83-87` and `advanced-practice.test.ts:83-89` (lesson 6, A-8).
- Empty scope / save failure / StrictMode / double tap / replay: unchanged TASK-3.6 paths, covered by its locked tests.
- Concurrency, permissions, dependency failure: N/A. This is a single-user local app with no new I/O.

## 8. Security considerations
- Trust boundaries: none new. The lesson text is static bundled data that React escapes. Records go through the existing `buildAnswerRecord` validation and `storeAnswer`.
- No authn/authz, secrets, injection surface or sensitive logging. No new dependencies. No new origin (the sweep's `expectOnlyOrigin`, SPEC-08).
- Randomness: the existing seeded PRNG (`createRandom`), as all drills use. Q-2 is a fairness-of-mix question for learning, not a security one, so no CSPRNG is needed.
- No storage code changes (D-5), so the security review is skipped.

## 9. Non-functional
- Drill-card fit, pre-measured with the real app.css. Each figure is the bottom of the deepest element in `#app-root` (px), at 375×667 / 320×667. In every case `scrollHeight` = `clientHeight` = 667 and `scrollWidth` = viewport width, identical in Chromium and WebKit:
  - unanswered lesson 4 card with 3 limpers (`BTN limpers, three limpers`, h1 "Behind limpers practice", "1 / 5"): 651 / 651. This is the tightest lesson card; all 3-limper seats measure 651.
  - unanswered lesson 5 cards (longest raise or raise-and-calls line per seat): ≤ 613 / ≤ 651;
  - `SB limpers KQo` answered: 591 / 630;
  - `BTN raise-and-calls AQs` answered: 553 / 630. The longest-reason MP raise-and-calls AKo measures 535 / 630;
  - re-pinned `SB unopened Q8s` answered: 535 / 612, the same as the old `Feedback` fixture (535 / 612).
- The property tests (2 × 1,000 runs, about 5 deals each) run in the normal suite well under the 30 s budget. No slow-only checks are added.
- Coverage: `practice.ts` and `lessons.ts` are data/constants exercised by SPEC-02/03/04/09, so pure-module coverage stays ≥ 90 %.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173`, then open `http://localhost:4173/limitflash/`.
  - Go to Learn and open "4 Behind limpers". Read 4 pages, press Start practice and answer 5 cards; a BB card shows only Check and Raise. Learn then shows "Behind limpers completed" and a tick.
  - Repeat with "5 Facing a raise" (action lines name a raiser and sometimes callers).
  - E2E: `npx playwright test e2e/lesson-facing-raise.spec.ts e2e/layout-sweep.spec.ts`
- New tests:
  - `src/core/lesson/lessons-4-5.content.test.ts` → SPEC-02
  - `src/core/lesson/limpers-raise-practice.test.ts` → SPEC-03, SPEC-04, SPEC-09
  - `src/ui/Learn.limpers-raise-practice.test.tsx` → SPEC-01, SPEC-05, SPEC-06
  - `e2e/lesson-facing-raise.spec.ts` → SPEC-07
  - `e2e/layout-sweep.spec.ts` (1 re-pinned + 5 new states) → SPEC-08
- Judge scenario: the Run command, then:
  - check each lesson 4–5 page against §5 "Lesson text";
  - check that lesson 4 cards are limpers spots with a limp story and lesson 5 cards are raise or raise-and-calls spots;
  - check that the feedback shows a reason;
  - check that lessons 1–3 behave as before;
  - inspect the re-pinned sweep fixture: it builds `AdvancedFeedback`, not `Feedback`.

## 11. Open questions
- None blocking. Q-1, Q-2, Q-3 auto-accepted (recommended) — see qa.md. DoD#1 (user sign-off on lesson 4/5 text) stays a post-merge user item.

## 12. Clarifications log
See `doit/TASK-3.7/qa.md`.
