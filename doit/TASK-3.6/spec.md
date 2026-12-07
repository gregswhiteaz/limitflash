# Spec: TASK-3.6 — Learn position and folded-to-you play in lessons 2 and 3

Status: READY (approved 2026-12-06)
Task: TASK-3.6 · Parent/epic: TASK-3 · Requirements: REQ-012, REQ-013, REQ-014, REQ-042 · Dream: limit-flash

## 1. Summary
This task adds lessons 2 "Position and seat groups" and 3 "Folded to you" as lesson data, checked by the same content rules as lesson 1. Each lesson ends with 5 Advanced practice cards in drillable unopened spots, every seat before the learner folding, with no card repeated. Cards are dealt whatever levels are unlocked. They are graded, shown and given feedback like Advanced drill cards, then recorded (mode `lesson`, lesson id, spot) and scheduled under `adv:<seat>:unopened:<class>`. The lesson practice runner becomes mode-aware: Basic for lesson 1 (unchanged), Advanced for lessons 2–3. Completion ticks and replay reuse TASK-3.3/3.4 as they are.

## 2. Scope
- In scope:
  - Lessons 2 and 3 as data in `src/core/lesson/lessons.ts`, with the text in §5 "Lesson text" (pending sign-off, Q-1).
  - A `seat` lesson part that renders `seatLabel(seat)` ("UTG+1 (Early)").
  - The per-lesson practice scope and an Advanced practice dealer in `src/core/lesson/practice.ts`.
  - Mode-aware `LessonPractice`.
  - Start practice on lessons 2–3.
  - An optional `heading` on `AdvancedCardView`.
  - An extracted `AdvancedFeedback` that the drill and the lesson share.
  - Tests: content, property, UI acceptance, one e2e journey, and additive layout-sweep states.
  - Re-pins in 3 locked test files (§5 "Locked tests that change").
  - README Lessons section.
- Not doing:
  - Lessons 4–7 and their practice scopes (TASK-3.7, TASK-3.8).
  - Any change to lesson 1's text, its Basic practice, or its records.
  - Changing `partText` for action examples: they still render "AQs at UTG, unopened: Raise", pinned by locked `src/core/lesson/lesson.test.ts:53`.
  - Answer keyboard shortcuts (REQ-046.3).
  - The no-countdown rule (TASK-3.11). Lesson cards have no timer today, and none is added.
  - Changing `storeAnswer`, `progress-store`, `store-lesson-tick`, the record format or the schedule rules. No storage code changes.
  - Changing `AdvancedDrill` behaviour or saving drill answers.
  - Counting lesson records in levels or accuracy. `newestUnlockedLevel` already skips mode `lesson` (`src/core/level/level.ts:52`).
  - A second e2e journey.
  - Sweep states for lesson middle pages.
  - URL routes per lesson.
- Scope budget: files=15, lines=1000   (lessons.ts ~+150, lesson.ts ~+12, practice.ts ~+45, LessonPractice.tsx ~+100, AdvancedDrill.tsx ~+30, Learn.tsx ~+2, lesson-seat test ~30, lessons-2-3 content test ~90, advanced-practice test ~90, Learn.advanced-practice test ~230, e2e journey ~45, layout-sweep ~+120, Learn.test.tsx 2, Learn.practice.test.tsx ~4, README ~+12)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The practice scope is a constant in `practice.ts` keyed by lesson number: `{ 2: ['unopened'], 3: ['unopened'] }`. A lesson with neither Basic practice (lesson 1) nor a scope shows no Start practice | yes | The task Notes say "give it the list of allowed situations per lesson". REQ-012.3 fixes the scope by lesson number, just as `hasBasicPractice` does (`src/core/lesson/practice.ts:10-12`). Lesson data and its type stay as they are | A `practice` field on `Lesson` (touches lesson 1's data and type) |
| A-2 | "No card repeated within the 5" means no two cards share a schedule key `cardKey(hand, spot)` (`adv:<seat>:<situation>:<class>`). The same class at the same spot with other suits counts as a repeat | yes | It is the card's identity for scheduling (`src/core/schedule/schedule.ts:37-39`). Lesson 1 uses the same rule (no hand class repeated, `practice.ts:14`) | Distinct concrete cards only |
| A-3 | The dealer calls `dealAdvancedCard(random, spots)` on the drillable spots in the scope's situations and redraws the whole card when its key was already dealt, until 5. Levels are never read. The scope must give at least 5 possible cards (spots × 169 ≥ 5), else it throws `RangeError('No drillable spot to deal')`, so the loop ends with probability 1. A redraw happens with p ≤ 4/1352 per draw | yes | It reuses the E05 builders exactly as the Notes ask (spot uniform, then hand, suits and prior action, `src/core/deal/advanced-card.ts:143-150`). It is deterministic per seed | Partial Fisher–Yates over the (spot, class) pairs (bounded, but a different draw order from the drill) |
| A-4 | Lesson text names seats with a new structured part `{ kind: 'seat', seat }` that renders `seatLabel(seat)`, e.g. "UTG+1 (Early)". It is not a chart example | yes | It holds the REQ-003.2 form through the existing helper (`src/core/seat/seat-group.ts:33-36`), so the text cannot drift from the app's seat names | Typing "UTG+1 (Early)" as free text |
| A-5 | The TASK-3.1 D-4 free-text rule (`freeTextProblems`, `src/core/lesson/lesson.ts:179-200`) also applies to lessons 2 and 3. Prose never types fold/call/raise words, tier names or hand classes, so lesson 3 says "nobody has come in" rather than "folded" | yes | REQ-013.1 asks that every chart action is a reference, and D-4 is the project's mechanical test for it. The title "Folded to you" is not a text run | Relax D-4 for "folded" |
| A-6 | The practice screen is h1 "<title> practice", then "n / 5", then the Advanced card with no "Advanced drill" heading, then the Advanced feedback | yes | It matches lesson 1's practice (`src/ui/LessonPractice.tsx:98-99`) and keeps one h1 per screen. Measured with the real app.css (SB fixture, longest unopened reason and Chart line): scrollHeight 667 = clientHeight 667 at 375×667 and at 320×667, Chromium and WebKit | Keep the "Advanced drill" h1 too (two h1s) |
| A-7 | Tap guards match lesson 1 and the drill: answers on card 1 are guarded when Start practice was a pointer click (TASK-6.12), and every card after a Continue is guarded (TASK-6.11) | yes | Same double-tap risk. It uses `AdvancedCardView guardAnswers` (`src/ui/AdvancedDrill.tsx:31-32,43`) | No guard on lesson cards |
| A-8 | Four new sweep states: the last page of each lesson (with Start practice), the live lesson 2 practice card, and a fixture for the answered lesson card with the longest unopened reason. Lesson 2–3 middle pages are not added | yes | Middle pages use the same controls and CSS as lesson 1's swept "page 2" state, and text wraps (`#app-root` `overflow-wrap: anywhere`, `src/ui/app.css:17`). Lean CI | One state per page |
| A-9 | Each lesson has 4 pages. Practice records use `deckId: null`, as lesson 1's do | yes | Within REQ-012.2's 3–6. `buildAnswerRecord` requires it for mode `lesson` (`src/core/record/answer-record.ts:100-103`) | 3 or 5 pages |
| A-10 | Locked `Learn.practice.test.tsx:83-87`, which proves "a lesson without practice shows no Start practice" with a fake lesson 3, is re-pinned to a fake lesson 4 "Behind limpers" | yes | Lesson 3 now has practice. Lesson 4 has no scope until TASK-3.7, so the test keeps its meaning | Delete the assertion |

## 3. Current system
- Lesson data and checks: `src/core/lesson/lesson.ts`.
  - `LessonPart` union: `:26-30`.
  - `partText`: `:68-78`.
  - `isChartExample` treats every non-`definition` part as a chart example (`:94-96`). It must change before a new part kind is added.
  - `lessonProblems` (`:137-177`) checks titles, 3–6 pages, ≤120 words, ≥1 example, and examples against the chart.
  - `freeTextProblems` (`:184-200`) is the D-4 rule.
  - `LESSON_TITLES` already holds "Position and seat groups" and "Folded to you" (`:48-56`).
- `src/core/lesson/lessons.ts:73` — `LESSONS = [HAND_TIERS]`.
- Locked `src/core/lesson/lessons.content.test.ts:71-115` runs `lessonProblems(LESSONS)` and a mutation check on every example of every lesson in `LESSONS`. Lessons 2–3 join it automatically.
- `src/core/lesson/practice.ts`:
  - `hasBasicPractice` = lesson number 1 (`:10-12`).
  - `dealBasicPractice` (`:16-25`).
  - `PRACTICE_CARD_COUNT = 5`.
- `src/ui/Learn.tsx`:
  - Start practice renders only when `hasBasicPractice(lesson)` (`:130`).
  - The seed comes from `seed ?? seeds()` (`:138`).
  - `guardFirst: e.detail > 0` (`:137`).
  - `LessonPractice` receives `lesson`, `seed`, `store`, `guardFirstCard` and `onDone` (`:92-104`).
  - The completed line is "<title> completed" (`:46`).
- `src/ui/LessonPractice.tsx`:
  - Deals once in a `useState` initialiser (`:39`).
  - Builds a `mode: 'lesson'` record (`:57-67`).
  - Saves through a serial promise chain with `storeAnswer` (`:69-74`), so a failed save is logged and the practice goes on.
  - Stores the tick after the 5th answer (`:76-83`).
  - Calls `onDone` once (`:86-94`).
  - h1 "<title> practice" and "n / 5" (`:98-99`).
- `src/ui/AdvancedDrill.tsx`:
  - `AdvancedCardView` renders h1 "Advanced drill" (`:46`), the hole cards, the `TableDiagram` while unanswered (`:55`), the action line (`:56-58`) and the legal answers (`:59-77`).
  - The feedback block is at `:149-160`: lines "Your answer" / "Chart" (`chartAnswerText`), `layout="row"`, `reason={advancedReason(...)}`.
  - The drill does not store answers.
- `src/core/deal/advanced-card.ts`:
  - `UNOPENED_SPOTS` (`:21-23`).
  - `priorActionFor` returns all folds before the seat for unopened, with no random draws (`:116`).
  - `dealAdvancedCard(random, spots)` (`:143-150`).
- `src/core/deal/advanced-deal.ts:24-26` — `DRILLABLE_SPOTS`.
- `src/core/deal/level-deal.ts:15-24` — `dealableSpots` is filtered by unlocked levels. Lesson practice must not use it (AC#4).
- `src/core/record/answer-record.ts:98-139` — `buildAnswerRecord` accepts mode `lesson` with a spot and grades it with `gradeAdvanced`.
- `src/storage/store-answer.ts:13-29` — schedules by `cardKey(record.hand, record.spot)`, which is `adv:<seat>:<situation>:<class>` when the spot is set (`src/core/schedule/schedule.ts:37-39`). This already works for lesson records with a spot.
- `src/core/seat/seat-group.ts:33-36` — `seatLabel(seat)` gives "<seat> (<group>)" (E01-S06 helper). `TableDiagram` shows it as `[data-part="your-seat"]` (`src/ui/TableDiagram.tsx:39`).
- `src/core/prior-action/action-line.ts:13-23` — for unopened spots: UTG gives "You're first to act. You're on the UTG.", other seats give "Folded to you. You're on the <seat>.".
- Chart facts used in this spec (from `src/core/chart/full-ring.expected.tsv`):
  - UTG unopened AJo = raise, borderline, alternative fold (`:41`).
  - Unopened action counts: UTG 20 raise / 149 fold, BTN 73 / 96, SB 51 raise / 15 call / 103 fold.
- Tests:
  - `npm test` runs Vitest with coverage thresholds.
  - DOM tests start with `// @vitest-environment happy-dom` and use `react-dom/client` + `act` (README).
  - e2e runs Playwright, and only `smoke` and `layout-sweep` run the full matrix (`playwright.config.ts:4`).
  - Heavy loops end with `}, 30_000);`.
- Existing code to reuse:
  - `src/core/deal/advanced-card.ts` → `dealAdvancedCard`, `priorActionFor` (via it), `UNOPENED_SPOTS` (tests).
  - `src/core/deal/advanced-deal.ts` → `DRILLABLE_SPOTS`.
  - `src/core/schedule/schedule.ts` → `cardKey` (repeat check), `scheduleAnswer` (expected schedule in tests).
  - `src/core/seat/seat-group.ts` → `seatLabel`.
  - `src/core/record/answer-record.ts` → `buildAnswerRecord`.
  - `src/storage/store-answer.ts`, `src/storage/store-lesson-tick.ts` → unchanged save and tick path.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedCardView`, plus the feedback block extracted as `AdvancedFeedback`.
  - `src/ui/advanced-fixtures.ts` → `ADVANCED_FIXTURES.SB` (sweep fixture).
  - `src/ui/practice-start-guard.test.tsx:46-53` → the `press(el, detail)` pattern. Copy it; do not import from locked tests.
  - `src/ui/Learn.ticks.test.tsx` → the mount/settle/click helper pattern.
  - `e2e/lesson-tick.spec.ts:42-55` → the read-pages and answer loop pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | `LessonPractice` dispatches on the lesson. `hasBasicPractice` → `BasicLessonPractice`, which is today's body with the same DOM and behaviour. Otherwise → `AdvancedLessonPractice`. Both share one hook `useLessonRun` for the position, `shownAt`, the serial save chain, the tick after the 5th answer, and `onDone` once | One component with a union card type; a copy of the save/tick code | Lesson 1 stays byte-for-byte the same for its locked tests. Completion and save semantics cannot diverge between modes | no | n/a |
| D-2 | `AdvancedCardView` gains `heading?: string \| null` (default `'Advanced drill'`; `null` = no h1). The feedback block becomes an exported `AdvancedFeedback` used by both the drill and the lesson | A lesson-only card view | One card view and one feedback, as the story says ("shown and answered as Advanced cards … with Advanced feedback"). Default props keep every drill test and sweep fixture unchanged | no | n/a |
| D-3 | No storage code changes, so no security review is needed | — | `storeAnswer` and `buildAnswerRecord` already handle lesson records with a spot | no | n/a |
| D-4 | The text of lessons 2 and 3 is the draft in §5 "Lesson text" | Rewrite or restructure | User-visible content; DoD#1 needs the user's sign-off | yes | Draft auto-accepted (Q-1); user sign-off for DoD#1 still pending |

## 5. Design

### Files to create / modify
- `src/core/lesson/lesson.ts` — modify: add the `SeatReference` part, `partText` case, and an explicit `isChartExample`.
- `src/core/lesson/lessons.ts` — modify: add `POSITION` (lesson-2) and `FOLDED_TO_YOU` (lesson-3). `LESSONS = [HAND_TIERS, POSITION, FOLDED_TO_YOU]`.
- `src/core/lesson/practice.ts` — modify: add `LESSON_PRACTICE_SITUATIONS`, `practiceSituations`, `hasPractice`, `dealAdvancedPractice`.
- `src/ui/LessonPractice.tsx` — modify: make it mode-aware (D-1) and add the `advancedCards` test hook.
- `src/ui/AdvancedDrill.tsx` — modify: add `heading` prop and extract `AdvancedFeedback` (D-2).
- `src/ui/Learn.tsx` — modify: Start practice when `hasPractice(lesson)`.
- `src/core/lesson/lesson-seat.test.ts` — create: unit tests for the seat part (SPEC-09).
- `src/core/lesson/lessons-2-3.content.test.ts` — create: acceptance tests for AC#2 (SPEC-02).
- `src/core/lesson/advanced-practice.test.ts` — create: property test for AC#3 (SPEC-03), and unit SPEC-10.
- `src/ui/Learn.advanced-practice.test.tsx` — create: acceptance tests for AC#1, AC#4, AC#5 and the guard (SPEC-01, 04, 05, 11).
- `e2e/lesson-advanced-practice.spec.ts` — create: the single AC#6 journey (SPEC-06).
- `e2e/layout-sweep.spec.ts` — modify, additive: 4 states (SPEC-07).
- `src/ui/Learn.test.tsx` — modify (locked re-pin, see below).
- `src/ui/Learn.practice.test.tsx` — modify (locked re-pin, see below).
- `README.md` — modify: Lessons section.

### Locked tests that change (re-pins; owners from `doit/*/state.json` `locked_tests`)
- `src/ui/Learn.test.tsx` (owner TASK-3.1), lines 101 and 124:
  - From: `expect(lessonButtons(el)).toEqual(['1 Hand tiers']);`
  - To: `expect(lessonButtons(el)).toEqual(['1 Hand tiers', '2 Position and seat groups', '3 Folded to you']);`
  - Why: AC#1 changes the real list.
- `src/ui/Learn.practice.test.tsx` (owner TASK-3.2), lines 83–87:
  - `const lesson3 = { ...LESSON_1, id: 'lesson-3', number: 3, title: 'Folded to you' };` becomes `const lesson4 = { ...LESSON_1, id: 'lesson-4', number: 4, title: 'Behind limpers' };`
  - `lessons={[lesson3]}` becomes `lessons={[lesson4]}`.
  - `toLastPage(other, '3 Folded to you')` becomes `toLastPage(other, '4 Behind limpers')`.
  - The two `expect`s are unchanged (A-10).
- `e2e/layout-sweep.spec.ts`: additive only (new helper functions and 4 entries appended to `SWEEP_STATES`). No existing line changes. Owners: TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-3.3, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2, TASK-6.3, TASK-6.5, TASK-6.6.
- These locked tests stay unchanged and must still pass. They prove lesson 1 is unaffected:
  - `src/ui/LessonPractice.test.tsx`, `Learn.ticks.test.tsx`, `Learn.replay.test.tsx`, `practice-start-guard.test.tsx`.
  - `src/core/lesson/lesson.test.ts`, `lessons.content.test.ts`, `practice.test.ts`.
  - All `AdvancedDrill.*.test.tsx`.
  - `e2e/lesson-tick.spec.ts`, `e2e/practice-double-click.spec.ts`, `e2e/smoke.spec.ts`.

### Components, interfaces and data
- `lesson.ts`:
  ```ts
  /** Names a seat as "<seat> (<group>)" (REQ-003.2); not a chart example. */
  export interface SeatReference { readonly kind: 'seat'; readonly seat: Seat; }
  export type LessonPart = string | ChartExample | TierDefinition | SeatReference;
  // partText: case 'seat': return seatLabel(part.seat);
  // isChartExample: typeof part !== 'string' && (part.kind === 'tier' || part.kind === 'action')
  ```
- `practice.ts` (pure):
  ```ts
  /** Situations each lesson's Advanced practice deals from, by lesson number (REQ-012.3). */
  export const LESSON_PRACTICE_SITUATIONS: Readonly<Partial<Record<number, readonly Situation[]>>> =
    { 2: ['unopened'], 3: ['unopened'] };
  /** The lesson's Advanced practice situations; undefined when it has none. */
  export function practiceSituations(lesson: Lesson): readonly Situation[] | undefined;
  /** True when the lesson ends with practice cards: Basic (lesson 1) or Advanced (a scope above). */
  export function hasPractice(lesson: Lesson): boolean;
  /** PRACTICE_CARD_COUNT Advanced cards: each dealAdvancedCard(random, spots), spots = DRILLABLE_SPOTS in
   *  `situations` (levels ignored), redrawn while its cardKey was already dealt. RangeError('No drillable spot
   *  to deal') when spots.length * 169 < PRACTICE_CARD_COUNT. */
  export function dealAdvancedPractice(random: Random, situations: readonly Situation[]): DealtAdvancedCard[];
  ```
- `AdvancedDrill.tsx`:
  - `AdvancedCardViewProps` gains `readonly heading?: string | null;` (default `'Advanced drill'`; `null` renders no h1).
  - `export function AdvancedFeedback({ card, pick, grade, onContinue }: { card: DealtAdvancedCard; pick: Answer; grade: Grade; onContinue: () => void }): JSX.Element`. It renders today's `Feedback` with lines `Your answer` = `ANSWER_NAMES[pick]` and `Chart` = `chartAnswerText(spot, readCell(...))`, `layout="row"` and `reason=advancedReason(spot, hand, cell)`. `AdvancedDrill` renders it in place of the inline block, with the same output.
- `LessonPractice.tsx`:
  - `LessonPracticeProps` gains `readonly advancedCards?: readonly DealtAdvancedCard[];`. This is a test hook: the exact cards, defaulting to `dealAdvancedPractice(createRandom(seed ?? clockSeed()), practiceSituations(lesson))`.
  - `cards` stays the Basic test hook.
  - `AdvancedLessonPractice` renders:
    - h1 `${lesson.title} practice`
    - `<p className="lesson-position">{index+1} / 5</p>`
    - `<AdvancedCardView heading={null} card pick onAnswer guardAnswers={continued || guardFirstCard === true} />`
    - once answered, `<AdvancedFeedback … onContinue={next}/>`
  - On answer:
    - The record is `buildAnswerRecord({ mode: 'lesson', hand, cards, spot: card.spot, answer, answerMs, answeredAt, deckId: null, lessonId: lesson.id })`.
    - The grade shown is `{ grade: record.grade, major: record.major }`.
    - Saving and the tick go through the shared hook, exactly as lesson 1 does.
  - With no Basic practice and no scope, `LessonPractice` throws `RangeError('Lesson <id> has no practice')`. Learn never mounts it for such a lesson.
- `Learn.tsx`: `hasBasicPractice(lesson)` at `:130` becomes `hasPractice(lesson)`. Nothing else changes.

### Rules and algorithms
- Lesson ids and titles: `{ id: 'lesson-2', number: 2, title: 'Position and seat groups' }`, `{ id: 'lesson-3', number: 3, title: 'Folded to you' }`.
- Dealer example: the scope `['unopened']` gives spots `UNOPENED_SPOTS` (UTG…SB, 8 spots), so 1352 possible cards. Say draw 3 is `UTG unopened 72o` and draw 4 is again `UTG unopened 72o` with other suits. Draw 4 is discarded, and the next draw becomes card 4. Every card's `prior` is `SEATS` before its seat, all `fold`. For UTG that is `[]`.
- AC#5 worked example: card `UTG unopened AJo`. Answering Raise gives:
  - grade `correct` (cell raise, borderline, alternative fold);
  - feedback status "Correct", lines "Your answer" "Raise" and "Chart" "Raise (Fold also OK)", and reason "Unopened pot in UTG (Early), raise with ace-jack offsuit.";
  - record `{ mode: 'lesson', hand: 'AJo', spot: { seat: 'UTG', situation: 'unopened' }, answer: 'raise', grade: 'correct', major: false, deckId: null, lessonId: 'lesson-3' }`;
  - with the stored schedule at `adv:UTG:unopened:AJo` = `{ box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 }`, the new schedule = `scheduleAnswer(that, 'correct', record.answeredAt)`, with box 3.

### Lesson text (draft for Q-1; data form)
Parts join verbatim. `S(x)` = `{ kind: 'seat', seat: x }`. `A(h, s, a)` = `{ kind: 'action', seat: s, situation: 'unopened', hand: h, action: a }`. Each action example renders as "<hand> at <seat>, unopened: <Action>". Every action below was checked against `full-ring.expected.tsv`.

**Lesson 2 — Position and seat groups** (4 pages; 83 / 80 / 75 / 99 words)
- Page 1
  - ¶ "Where you sit changes which hands you play. Seats after yours act after you in every betting round, so the later you sit, the more you see before you decide and the fewer players are left to act behind you."
  - ¶ "That is why the same hand can be worth playing from one seat and not from the one before it. With nobody in yet, the chart says ", A(A8o, HJ, fold), ", but one seat later it says ", A(A8o, CO, raise), "."
- Page 2
  - ¶ "The table has nine seats. Before the flop they act in this order, and each seat belongs to one of four groups: ", S(UTG), ", ", S(UTG+1), ", ", S(MP), ", ", S(LJ), ", ", S(HJ), ", ", S(CO), ", ", S(BTN), ", ", S(SB), " and ", S(BB), "."
  - ¶ "Early seats act first and Middle seats next. Late seats act last before the blinds. The two Blinds put in forced bets before the cards are dealt."
  - ¶ "Every Advanced card names your seat this way, for example ", S(CO), "."
- Page 3
  - ¶ "From the Early seats up to eight players still act behind you, so the chart keeps its list of hands short. Hands that look fine elsewhere wait for a better seat: ", A(T9s, UTG, fold), "."
  - ¶ "In the Middle seats the list grows with each seat, and the same hand comes in: ", A(T9s, MP, raise), "."
  - ¶ "Offsuit hands join later than suited ones: ", A(QJo, LJ, fold), ", but ", A(QJo, HJ, raise), "."
- Page 4
  - ¶ "The Late seats open the most hands. Only the blinds are left behind the button, so the chart opens far more there: ", A(K2s, BTN, raise), ", while ", A(K2s, CO, fold), "."
  - ¶ "The Blinds already have chips in the pot, but they act first after the flop, and that costs them. Even with nobody in yet, the small blind passes on some hands the button opens: ", A(K5s, SB, fold), "."
  - ¶ "To sum up: the later your group, the more hands the chart plays. Lesson 3 shows what to do when every seat before yours has stayed out."

**Lesson 3 — Folded to you** (4 pages; 79 / 62 / 61 / 90 words)
- Page 1
  - ¶ "When every player before you has let their hand go, nobody has put chips in yet and the pot is unopened. The first player to come in sets the price for everyone after."
  - ¶ "On an Advanced card the line above your answers tells you when nobody before you has come in. In the first seat there is nobody before you at all."
  - ¶ "Here the chart gives each hand one of three answers, and which one depends on your seat."
- Page 2
  - ¶ "From ", S(UTG), " only the best hands come in. Eight players act behind you, and any of them may hold something better."
  - ¶ "The best suited hands make the list: ", A(QJs, UTG, raise), "."
  - ¶ "Most offsuit hands wait for a later seat: ", A(KJo, UTG, fold), ". One seat later the list is only a little longer: ", A(AJo, UTG+1, raise), "."
- Page 3
  - ¶ "Each seat further round adds hands, because fewer players are left to act behind you."
  - ¶ "In a Middle seat: ", A(KJo, LJ, raise), ". In a Late seat: ", A(A8o, CO, raise), ", and from the button even ", A(65s, BTN, raise), "."
  - ¶ "The button opens the widest range of all, since only the two blinds can still act after you."
- Page 4
  - ¶ "In the ", S(SB), " only the ", S(BB), " is left. Half a bet is in already, so some hands just complete rather than come in for a full bet: ", A(76s, SB, call), "."
  - ¶ "Other hands are best left alone even here: ", A(A4o, SB, fold), "."
  - ¶ "Hands no seat plays stay out everywhere: ", A(72o, BTN, fold), "."
  - ¶ "To sum up: when nobody has come in, start from the short Early list and add hands with each later seat. The practice cards that follow are all in this spot."

### Error handling and configuration
- `dealAdvancedPractice`: `RangeError('No drillable spot to deal')` when the scope has fewer than 5 possible cards (e.g. `[]`). The wording matches `dealLevelCard` (`src/core/deal/level-deal.ts:33`).
- `LessonPractice` for a lesson with no practice: `RangeError('Lesson <id> has no practice')`. This is unreachable from Learn.
- Save or tick failures: unchanged from lesson 1. They are logged, and the practice and tick continue (`src/ui/LessonPractice.tsx:69-83`, kept in the shared hook).
- No new settings.

## 6. Behaviour specification

### SPEC-01: Learn lists lessons 1–3 in order
- Verifies: AC#1
- Behaviour: Given the Learn screen with the shipped `LESSONS`, When it opens, Then the lesson buttons read exactly `['1 Hand tiers', '2 Position and seat groups', '3 Folded to you']`, in that order. The re-pinned locked `Learn.test.tsx:101,124` also assert this list.
- Verification: acceptance `src/ui/Learn.advanced-practice.test.tsx::the Learn screen lists 1 Hand tiers, 2 Position and seat groups and 3 Folded to you in that order`

### SPEC-02: Lessons 2 and 3 pass the content rules and every example matches the chart
- Verifies: AC#2
- Behaviour: Given `LESSONS`, When the content test runs, Then:
  - `lesson-2` (number 2, "Position and seat groups") and `lesson-3` (number 3, "Folded to you") each have 3–6 pages, every page `pageWordCount` ≤ 120, and `chartExamples` length ≥ 1;
  - every non-string part is `tier`, `action`, `definition` or `seat`, and each action example's action equals `chartCell(FULL_RING_CHART, seat, situation, hand).action`;
  - `lessonProblems([lesson])` is `[]` and `freeTextProblems(lesson)` is `[]`;
  - lesson 2's page text contains `seatLabel(s)` for all 9 seats.
  - A changed referenced cell (`chartWithAction`-style copy with the next action) makes `lessonProblems` report `"<id> (<n> <title>) page <p>: action example … does not match the chart action <x>"`.
- Verification: acceptance `src/core/lesson/lessons-2-3.content.test.ts::lessons 2 and 3 have 3 to 6 pages of at most 120 words, a chart example, and only structured references that match the chart`

### SPEC-03: 1,000 seeded runs of each lesson's practice deal 5 distinct Advanced unopened cards
- Verifies: AC#3, DoD#2
- Behaviour: Given `createRandom(20261206)` for lesson 2 and `createRandom(20261207)` for lesson 3, with `practiceSituations(lesson)` equal to `['unopened']`, When `dealAdvancedPractice(random, situations)` runs 1,000 times per lesson, Then every run:
  - returns exactly 5 cards;
  - each card's spot is in `DRILLABLE_SPOTS` with situation `unopened`;
  - each card's `prior` equals `SEATS.slice(0, SEATS.indexOf(seat)).map(s => ({ seat: s, kind: 'fold' }))`;
  - each card's two cards form its hand class;
  - `legalAnswers(spot)` is `['fold','call','raise']`;
  - the 5 `cardKey(hand, spot)` values are distinct.
  - The `it` ends with a bare `}, 30_000);` and runs in the normal suite.
- Verification: acceptance `src/core/lesson/advanced-practice.test.ts::with a fixed seed 1,000 practice runs of lesson 2 and of lesson 3 each deal 5 Advanced unopened cards with every seat before the learner folding and no card repeated`

### SPEC-04: Lesson 3 practice deals unopened cards with only level 1 unlocked
- Verifies: AC#4, DoD#2
- Behaviour: Given `Learn` inside `StoredAnswersContext` with `[]` (only level 1 unlocked: `unlockedLevels([])` is `[1]`), a memory store and `seed={7}`, When the learner opens "3 Folded to you", reaches the last page and presses Start practice, Then:
  - the screen shows h1 "Folded to you practice" and "1 / 5";
  - each of the 5 cards shows the action line matching `/^(You're first to act|Folded to you)\. You're on the (UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB)\.$/`, the answers Fold, Call and Raise, and the seat label equal to `seatLabel(seat)`;
  - the cards equal `dealAdvancedPractice(createRandom(7), ['unopened'])` by seat and hand;
  - answering Fold and pressing Continue 5 times returns to Learn with the status "Folded to you completed";
  - the store holds 5 records with `mode 'lesson'`, `lessonId 'lesson-3'`, `deckId null` and `spot.situation 'unopened'`.
- Verification: acceptance `src/ui/Learn.advanced-practice.test.tsx::with only level 1 unlocked lesson 3's practice deals 5 unopened Advanced cards and is not blocked`

### SPEC-05: A lesson 3 card is graded, given feedback, recorded and scheduled like an Advanced drill card
- Verifies: AC#5, DoD#2
- Behaviour: Given `LessonPractice` for lesson 3 with `advancedCards` whose first card is AJo (Ah Jd) at `UTG unopened` (prior `[]`), plus 4 other distinct unopened cards, and a memory store holding `adv:UTG:unopened:AJo` = `{ box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 }`, When the learner clicks Raise, Then:
  - Raise has `aria-pressed="true"`;
  - the status reads "Correct";
  - `dl.feedback-lines` shows "Your answer" "Raise" and "Chart" "Raise (Fold also OK)";
  - `[data-part="reason"]` reads "Unopened pot in UTG (Early), raise with ace-jack offsuit.";
  - the stored record has `mode 'lesson'`, `hand 'AJo'`, `spot { seat: 'UTG', situation: 'unopened' }`, `answer 'raise'`, `grade 'correct'`, `major false`, `deckId null` and `lessonId 'lesson-3'`;
  - the stored schedule at `adv:UTG:unopened:AJo` equals `scheduleAnswer(seeded, 'correct', record.answeredAt)`, with box 3.
- Verification: acceptance `src/ui/Learn.advanced-practice.test.tsx::a lesson 3 card AJo in UTG unopened is graded as Advanced, shows Advanced feedback, and is recorded and scheduled under adv:UTG:unopened:AJo`

### SPEC-06: E2E — reading lesson 2 and answering its 5 cards ticks it
- Verifies: AC#6, DoD#2
- Behaviour: Given the built app at `/` (one test, one journey), When the learner:
  - opens Learn, then "2 Position and seat groups";
  - clicks Next until it is gone, waiting for each position change;
  - clicks Start practice;
  - for cards 1–5, waits for "n / 5", presses Enter on the first button of the "Your action" group (`press('Enter')`, no tap-guard wait), and clicks Continue;
  Then the Learn heading shows, the status "Position and seat groups completed" is visible, and the list item holding "2 Position and seat groups" shows "Completed".
- Verification: acceptance `e2e/lesson-advanced-practice.spec.ts::reading lesson 2 and answering its 5 practice cards ticks it on Learn`

### SPEC-07: Layout sweep covers the new states
- Verifies: DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given `SWEEP_STATES`, When the sweep runs, Then 4 appended states each pass axe, touch targets, no horizontal scroll and the same-origin check. Every `drillCard: true` state fits 375 × 667. The states:
  - "Position and seat groups last page": live; `4 / 4`, Previous, All lessons and Start practice are visible.
  - "Folded to you last page": live; same checks.
  - "Position and seat groups practice card": live, `drillCard: true`. It shows h1 "Position and seat groups practice", "1 / 5", 9 table seats and 3 visible "Your action" buttons, and no "Advanced drill" heading. Its `check` is `expectInView` on the table seats.
  - "Lesson practice feedback, longest unopened reason": fixture, `drillCard: true`. It contains the back link, h1 "Folded to you practice", "5 / 5", `AdvancedCardView` (`ADVANCED_FIXTURES.SB`, `heading: null`, `pick: 'fold'`) and `AdvancedFeedback`. The longest unopened `advancedReason` and `chartAnswerText` are passed through a `Feedback` with the same props, as existing fixtures do. Status, Continue and reason are visible.
  - No existing entry changes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Lesson practice feedback, longest unopened reason passes the layout sweep`

### SPEC-08: Static checks, coverage, README and sign-off
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#8
- Behaviour: Given the finished change, When the checks run, Then:
  - `npm run lint` and `npm run typecheck` exit 0 with zero warnings.
  - `npm test` passes with pure-module coverage ≥ 90% lines and overall ≥ 70%.
  - README's Lessons section names the three lessons, says lessons 2–3 end with 5 Advanced unopened cards scheduled under `adv:<seat>:unopened:<class>`, and describes the `seat` reference.
  - The Q-1 answer approving the lesson text is recorded in `doit/TASK-3.6/qa.md` and quoted in the PR body (manual).
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-09: Seat reference renders "<seat> (<group>)" and is not a chart example
- Verifies: AC#2
- Behaviour: Given `{ kind: 'seat', seat: 'UTG+1' }`, When rendered with `partText`, Then the result is "UTG+1 (Early)"; for `SB` it is "SB (Blinds)". `chartExamples` of a lesson whose only references are seat parts and one tier example returns just the tier example. `lessonProblems` of a 3-page lesson with only seat parts reports `"… has no chart example"`.
- Verification: unit `src/core/lesson/lesson-seat.test.ts::a seat reference renders the seat with its group and is not a chart example`

### SPEC-10: Dealer determinism, scope filter and empty scope
- Verifies: AC#3
- Behaviour: Given seed 42, When `dealAdvancedPractice` runs twice, Then the results are deep-equal, and `DRILLABLE_SPOTS` is unchanged. With `['raise']`, every spot's situation is `raise` and the seat is never `UTG` (an excluded spot). With `[]`, it throws `RangeError('No drillable spot to deal')`. `practiceSituations` returns `['unopened']` for lessons 2 and 3 and `undefined` for lesson 1. `hasPractice` is true for lessons 1–3 and false for a number-4 lesson.
- Verification: unit `src/core/lesson/advanced-practice.test.ts::the same seed deals the same practice, the scope filters spots, and an empty scope throws`

### SPEC-11: A pointer click on Start practice guards lesson 2's first card
- Verifies: AC#6
- Behaviour: Given lesson 2's last page, When Start practice is clicked with `detail: 1`, Then the "Your action" group has `data-tap-guard` and a `detail: 1` click on Fold inside it records nothing. When Start practice is activated with `detail: 0` (keyboard), Then the group has no `data-tap-guard`.
- Verification: acceptance `src/ui/Learn.advanced-practice.test.tsx::a pointer click on Start practice guards lesson 2's first card and a keyboard press does not`

## 7. Edge cases
- Empty scope or a lesson with no practice: SPEC-10 (dealer throws). Learn shows no Start practice: the re-pinned `Learn.practice.test.tsx:83-87` (A-10).
- Duplicate card in a run: SPEC-03 (1,000 runs × 2) and the redraw rule (A-3).
- UTG with no prior seats (action line "You're first to act"): covered by the SPEC-04 regex and SPEC-05's UTG card.
- SB unopened, where the chart says call and the reason says "complete": covered by lesson 3's example `76s at SB, unopened: Call` (SPEC-02), and by the sweep fixture on the SB card (SPEC-07).
- Double-tap on Start practice or Continue: SPEC-11. Continue re-guard reuses `AdvancedCardView guardAnswers` (A-7).
- Levels not unlocked: SPEC-04.
- Save failure or no IndexedDB: unchanged shared hook (D-1). Lesson 1's locked `LessonPractice.test.tsx` and `Learn.ticks.test.tsx` cover the path.
- Replay of lesson 2/3: Learn draws a new seed per Start practice (`src/ui/Learn.tsx:138`), and the tick keeps the first completion (`store-lesson-tick`). There is no new code path.
- StrictMode double initialiser: the deal is held in `useState` (as `src/ui/LessonPractice.tsx:39`).
- Concurrency, permissions, dependency failure: N/A. Single-user local app; no new I/O.

## 8. Security considerations
- Trust boundaries: none new. Lesson text is static, bundled data. Records go through the existing `buildAnswerRecord` validation and `storeAnswer`.
- No storage code changes (D-3), so the security review is not needed.
- No authn/authz, secrets, injection surface or new logging of sensitive data. React escapes the text.
- No new dependencies. No new origin (the sweep's `expectOnlyOrigin`, SPEC-07).
- Randomness: deals use the existing seeded PRNG (`createRandom`), as all drills do. It is a training deal with no fairness or security stake, so it needs no CSPRNG.

## 9. Non-functional
- Drill card fit: the lesson practice card and the answered card fit 375 × 667. Pre-measured at 667/667 for the SB fixture, longest unopened reason and Chart line, in Chromium and WebKit, at 375 and 320 px. SPEC-07 enforces it.
- The property test (2 × 1,000 runs, ~5 deals each) runs well under its 30 s budget in the normal suite. No slow-only checks are added.
- Coverage: `practice.ts` and `lesson.ts` stay ≥ 90% lines. SPEC-09/10 cover the new branches.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173`, open `http://localhost:4173/limitflash/`, go to Learn, open "2 Position and seat groups", read 4 pages, press Start practice and answer 5 Advanced cards. Learn then shows "Position and seat groups completed" and a tick. Repeat with "3 Folded to you". E2E: `npx playwright test e2e/lesson-advanced-practice.spec.ts e2e/layout-sweep.spec.ts`
- New tests:
  - `src/core/lesson/lessons-2-3.content.test.ts` → SPEC-02
  - `src/core/lesson/advanced-practice.test.ts` → SPEC-03, SPEC-10
  - `src/core/lesson/lesson-seat.test.ts` → SPEC-09
  - `src/ui/Learn.advanced-practice.test.tsx` → SPEC-01, 04, 05, 11
  - `e2e/lesson-advanced-practice.spec.ts` → SPEC-06
  - `e2e/layout-sweep.spec.ts` (4 states) → SPEC-07
- Judge scenario: the Run command. Check each lesson page against §5 "Lesson text". Check that a practice card shows the seat as "<seat> (<group>)", only Fold, Call and Raise, and the Advanced feedback with a reason. Lesson 1's practice must still be Basic tier cards.

## 11. Open questions
- None blocking. Q-1 auto-accepted (draft text used); DoD#1 (user sign-off on the text) stays unticked until the user reviews it — see qa.md.

## 12. Clarifications log
See `doit/TASK-3.6/qa.md`.
