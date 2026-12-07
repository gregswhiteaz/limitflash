# Spec: TASK-3.8 — Learn re-raises and blind play in lessons 6 and 7

Status: READY (approved 2026-12-06)
Task: TASK-3.8 · Parent/epic: TASK-3 · Requirements: REQ-012, REQ-013, REQ-014 · Dream: limit-flash

## 1. Summary
This task adds the last two lessons as data: lesson 6 "Re-raises" and lesson 7 "Playing the blinds". With them, Learn lists all 7 lessons of REQ-012.1. Both lessons use the TASK-3.6/3.7 format and pass the same content rules (3–6 pages, ≤ 120 words a page, chart-checked structured examples, the D-4 free-text rule). Each ends with 5 Advanced practice cards from its own situations:
- lesson 6: drillable `re-raise` and `re-raise-not-mine` spots (never UTG or UTG+1 re-raise-not-mine);
- lesson 7: drillable `blind-defence-early` and `blind-defence` spots, which are only SB and BB.

The cards are dealt whatever levels are unlocked. They carry the E05 prior-action stories and are graded, recorded and scheduled like lesson 2–5 cards. As in TASK-3.7, the runner, the dealer and the save path are reused unchanged. The only production change is the lesson data plus two `LESSON_PRACTICE_SITUATIONS` entries.

## 2. Scope
- In scope:
  - Lessons 6 and 7 as data in `src/core/lesson/lessons.ts`, with the text in §5 "Lesson text" (pending Q-1).
  - Two entries in `LESSON_PRACTICE_SITUATIONS` (`src/core/lesson/practice.ts`): `6: ['re-raise', 're-raise-not-mine']` and `7: ['blind-defence-early', 'blind-defence']`.
  - Three test-only lesson fixture cards in `src/ui/advanced-fixtures.ts`.
  - 6 new layout-sweep states, all appended (§5 "Layout sweep").
  - Tests:
    - content (AC#2);
    - property (AC#3, AC#4);
    - UI acceptance (AC#1, lesson 6 practice at level 1, one graded re-raise card);
    - one e2e journey (AC#5: lesson 7 on a fresh profile).
  - Re-pins in 6 locked unit/UI test files, plus the additive sweep change (§5 "Locked tests that change", pending Q-2).
  - README Lessons section.
- Not doing:
  - Any change to lessons 1–5 text, their practice, or their records.
  - Any change to `dealAdvancedPractice`, `LessonPractice.tsx`, `Learn.tsx`, `AdvancedDrill.tsx`, `lesson.ts` (`partText`, `freeTextProblems`, `lessonProblems`), the deal builders and story functions in `advanced-card.ts`, `DRILLABLE_SPOTS`, `storeAnswer`, the record format or the schedule rules.
  - A situation-first (50/50) mix. The spot-uniform rule stays (A-3).
  - The no-countdown rule (TASK-3.11).
  - Answer keyboard shortcuts.
  - Sweep states for lesson 6–7 middle pages, or a live lesson 6–7 practice-card state. The fixtures are the measured worst cases.
  - A second e2e journey.
  - Changing any existing sweep state.
- Scope budget: files=15, lines=950. Expected footprint:
  - `lessons.ts` ~+190;
  - `practice.ts` +2;
  - `advanced-fixtures.ts` ~+30;
  - `lessons-6-7.content.test.ts` ~85;
  - `reraise-blinds-practice.test.ts` ~170;
  - `Learn.reraise-blinds-practice.test.tsx` ~200;
  - `e2e/lesson-blinds.spec.ts` ~75;
  - `layout-sweep.spec.ts` ~+95;
  - 6 locked re-pins ~25 in total;
  - README ~+12.

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The scopes are `LESSON_PRACTICE_SITUATIONS[6] = ['re-raise', 're-raise-not-mine']` and `[7] = ['blind-defence-early', 'blind-defence']`. Nothing else changes in `practice.ts` | yes | TASK-3.6 A-1 / TASK-3.7 A-1 key scopes by lesson number (`src/core/lesson/practice.ts:19-24`). `hasPractice`, `LessonPractice` and Learn then light up lessons 6–7 with no UI code (`src/ui/LessonPractice.tsx:44-49`, `src/ui/Learn.tsx:130-142`) | A `practice` field on `Lesson` |
| A-2 | Each lesson has 4 pages. Practice records use `deckId: null` | yes | Within REQ-012.2's 3–6. It matches lessons 2–5 and lets the sweep reuse `openLessonLastPage`, which expects "4 / 4" (`e2e/layout-sweep.spec.ts:324-341`). `buildAnswerRecord` requires `deckId: null` for mode lesson (TASK-3.7 A-2) | 3, 5 or 6 pages (the sweep helper would then need a page-count parameter) |
| A-3 | Dealing stays spot-uniform (today's `dealAdvancedPractice`). Lesson 6: 16 spots, so re-raise ≈ 9/16 = 56.25 % and re-raise-not-mine ≈ 43.75 %. Lesson 7: 4 spots, so each situation 50 % and each blind 50 % | yes | It is the rule TASK-3.7 Q-2 approved for lesson 5. Both mixes are balanced: both situations appear in ≈ 92.8 % (lesson 6) and ≈ 93.8 % (lesson 7) of single runs. Measured over 1,000 seeded runs: 932 and 951 runs (§5 "Rules") | Situation 50/50 first, then spot (a change to `dealAdvancedPractice`) |
| A-4 | The D-4 free-text rule (`freeTextProblems`, `src/core/lesson/lesson.ts:188-209`) applies to lessons 6–7. `\braise\b` also matches inside "re-raise", so the prose never types "re-raise". It says "a third bet", "a fourth bet", "the cap", "match", "come back with", "let the hand go" and "defend". "Cap", "blinds", "limper(s)" and seat names are not banned and are used | yes | Same rule as TASK-3.7 A-4. Every chart action stated is a structured reference (REQ-013.1). The situation names in rendered examples ("re-raise", "blind-defence") come from references, not text runs | Relax D-4 for these lessons |
| A-5 | In a re-raise or re-raise-not-mine example, a rendered "Raise" means the cap (the fourth bet). Lesson 6 page 1 says so in prose: "putting in a fourth bet ... known as the cap. Only the very best hands cap: AKs at HJ, re-raise: Raise" | yes | `partText` prints the chart action name (`src/core/lesson/lesson.ts:80-81`). In these spots the app's Raise button is the cap, and the reason says "cap" (`src/core/reason/reason.ts:41-50`), so the text, the buttons and the feedback agree | Change `partText` (locked `lesson.test.ts`) |
| A-6 | Sweep (DoD#5/#6/#9): 6 new states (§5 "Layout sweep"). The fixture cards are the measured worst cases. Feedback fixtures pass `grade: { grade: 'wrong', major: true }`, as every existing feedback fixture does | yes | Measured with the real app.css in Chromium and WebKit, over every hand at every lesson 6–7 spot with its longest action line (§9). Lean CI: no live practice-card state and no middle pages | A live state per lesson; one state per page |
| A-7 | One e2e journey: lesson 7 on a fresh profile (level 1 only). It reads 4 pages and answers 5 cards with `press('Enter')` on the first answer. It then sees the tick and reads IndexedDB: 5 `answers` records with `lessonId 'lesson-7'` and a `schedules` entry for each card | yes | AC#5 asks for an e2e. Reading the stores proves "recorded with lesson 7's id" in a real browser. The read is copied from `e2e/storage-failure.spec.ts:11-29`. `press('Enter')` avoids the card-1 tap guard (TASK-6.12) | A UI-only record check |
| A-8 | The fake "lesson with no practice" in three locked tests moves from lesson 6 "Re-raises" to lesson 99 "No practice" (`id 'lesson-99'`). REQ-012.1 caps lessons at 7, so lesson 99 can never get a scope | yes | Lesson 6 now has practice. The tests keep their meaning: a lesson with no scope shows no Start practice and `hasPractice` is false. Learn renders any number (`src/ui/Learn.tsx:61`), and nothing validates it on that path | Delete the assertions; a stubbed `practiceSituations` |
| A-9 | The lesson 6 graded-card check uses JJ (Js Jh) at BB re-raise with the 3-limper story, answered Call. The result is Acceptable, Chart "Raise (Call also OK)", reason "Facing a re-raise of your raise in BB (Blinds), cap with a pair of jacks.", and the box is kept | yes | One card exercises the longest action line, a borderline cell (`full-ring.expected.tsv:6466`: raise, borderline, alt call) and the cap wording. The 3-limper story matches the existing `LAYOUT_FIXTURES['BB re-raise, three limpers']` (`src/ui/advanced-fixtures.ts:108-117`) | AA answered Raise (Correct only) |

## 3. Current system
- Lesson data: `src/core/lesson/lessons.ts`.
  - `LESSONS = [HAND_TIERS, POSITION, FOLDED_TO_YOU, BEHIND_LIMPERS, FACING_A_RAISE]` (`:394-400`).
  - Helpers: `S(seat)` (`:75`), `unopened` (`:76-82`) and the general `example(hand, seat, situation, action)` (`:83-88`).
- Lesson model and checks: `src/core/lesson/lesson.ts`.
  - `LESSON_TITLES` already holds "Re-raises" and "Playing the blinds" (`:55-63`). `lessonProblems` checks titles against it (`:160-165`).
  - `partText` renders an action example as "<hand> at <seat>, <situation>: <Action>" (`:80-81`), e.g. "AKs at HJ, re-raise: Raise".
  - `freeTextProblems` bans `premium|strong|playable|speculative|trash|fold…|call…|raise…` and hand classes in text runs (`:188-209`). `\b` makes "re-raise" match `raise`.
- Locked `src/core/lesson/lessons.content.test.ts:71-115` runs `lessonProblems(LESSONS)` and a mutation check on every example of every lesson, so lessons 6–7 join it automatically.
- `src/core/lesson/practice.ts`:
  - `LESSON_PRACTICE_SITUATIONS` (`:19-24`);
  - `practiceSituations`, `hasPractice` (`:27-34`);
  - `dealAdvancedPractice` (`:39-58`): spots = `DRILLABLE_SPOTS` filtered by situation, levels ignored, redraw on a repeated `cardKey`.
- Drillable spots in scope, from `CHART_SPOTS` (`src/core/chart/chart.ts:57-66`) minus `EXCLUDED` (`src/core/deal/advanced-deal.ts:11-17`):
  - re-raise: UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB (9);
  - re-raise-not-mine: MP, LJ, HJ, CO, BTN, SB, BB (7). UTG and UTG+1 are excluded;
  - blind-defence-early: SB, BB (2);
  - blind-defence: SB, BB (2).
  
  So AC#4's "user in SB or BB" holds by construction: `CHART_SPOTS` defines these two situations only for SB and BB (`chart.ts:65-66`).
- Stories (`src/core/deal/advanced-card.ts`):
  - re-raise, UTG–SB: `reRaiseStory` (`:57-63`). All 9 seats: folds before the learner, the learner `raise`, exactly one later seat `re-raise`, the rest fold.
  - re-raise, BB: `bbReRaiseStory` (`:75-84`). `limpRound` over UTG–SB (1–3 limpers, SB `complete`), then `BB raise`, then each limper once, exactly one `re-raise`, the others `fold`.
  - re-raise-not-mine: `reRaiseNotMineStory` (`:87-94`). Seats before the learner: one `raise`, one `re-raise` after it, the rest fold.
  - blind-defence(-early): `blindDefenceStory` (`:97-104`), dispatched at `:131-137`. One raiser picked uniformly from `EARLY_RAISERS` = UTG, UTG+1, MP, LJ (`src/core/prior-action/prior-action.ts:12`), or from the other seats before the learner (HJ, CO, BTN, and SB when the learner is BB). The rest fold.
- `src/core/answer/answer.ts:34-37` — `legalAnswers` is `['fold','call','raise']` for every lesson 6–7 spot (only BB limpers differs).
- `src/core/reason/reason.ts:27-50` — contexts "Facing a re-raise of your raise in …", "Facing a raise and a re-raise in …", "Defending … against a raise from UTG to LJ" / "… from HJ or later". The raise verb is "cap" (re-raise situations) or "re-raise" (blind defence).
- `src/core/prior-action/action-line.ts:13-23` — the learner's own raise reads "you raise". The longest possible BB re-raise line, 83 chars, is "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB." (enumerated over every story; tied with one other).
- `src/ui/LessonPractice.tsx:141,191` — the h1 is "<title> practice". `src/ui/Learn.tsx:46` shows the status "<title> completed", and `:61` labels lesson buttons "<number> <title>".
- `e2e/layout-sweep.spec.ts`:
  - `openLessonLastPage` (`:324-341`);
  - `longestReasonIn` (`:356-365`);
  - `openLessonFeedbackFixture` (`:372-424`);
  - `SWEEP_STATES` (`:442-843`), with the TASK-3.7 states at `:779-842`.
  - `LAYOUT_FIXTURES` and `LESSON_FIXTURES` are already imported (`:20`, `:26`).
- Tests:
  - `npm test` runs Vitest with coverage thresholds (`vite.config.ts:36-46`). DOM tests use `// @vitest-environment happy-dom` + `react-dom/client` + `act`.
  - e2e runs Playwright; only `smoke` and `layout-sweep` run the full matrix (`playwright.config.ts:4`).
  - The 1,000-run property `it`s end with a bare `}, 30_000);`.
  - Slow checks are opt-in (`SLOW_TESTS=1`). None are added.
- Existing code to reuse:
  - `src/core/lesson/practice.ts` → `dealAdvancedPractice`, `practiceSituations`, `hasPractice` (unchanged).
  - `src/ui/LessonPractice.tsx`, `src/ui/Learn.tsx` → unchanged practice UI and save/tick path.
  - `src/core/lesson/lessons.ts` → `S(seat)` and `example(...)`. No new helper.
  - `src/ui/advanced-fixtures.ts` → `card`, `act`, `folds` (`:44-53`) and `LAYOUT_FIXTURES['BB re-raise, three limpers']` (`:108-117`).
  - `e2e/layout-sweep.spec.ts` → `openLessonLastPage`, `openLessonFeedbackFixture`, `longestReasonIn`, `expectInView` (no new helper).
  - `src/core/lesson/lessons-4-5.content.test.ts` → the content-test shape (copy it; do not import from locked tests).
  - `src/core/lesson/limpers-raise-practice.test.ts:13-30` → `lessonByNumber`, `formsHand`, `isDrillable`, `seatsBefore` (copy).
  - `src/ui/Learn.limpers-raise-practice.test.tsx:1-87` → the mount/settle/click helpers and selectors (copy).
  - `e2e/lesson-facing-raise.spec.ts` → the journey shape. `e2e/storage-failure.spec.ts:11-29` → the IndexedDB read in `page.evaluate`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | No production code beyond the `lessons.ts` data and two `LESSON_PRACTICE_SITUATIONS` entries | Per-lesson components | TASK-3.6/3.7 built everything scope-driven (TASK-3.7 D-1). Lesson 6–7 spots have the standard three answers | no | n/a |
| D-2 | The text of lessons 6 and 7 is the draft in §5 "Lesson text" | Rewrite or restructure | User-visible content | yes | pending Q-1 |
| D-3 | The mix stays spot-uniform (A-3) | Situation 50/50 first | Already approved as the app-wide rule in TASK-3.7 Q-2, and both mixes are balanced (56/44 and 50/50) | no | n/a (TASK-3.7 Q-2 precedent) |
| D-4 | The locked-test re-pins in §5 "Locked tests that change" are applied exactly. No assertion is removed, and no sweep state is removed, renamed or changed | Leave old tests failing; delete assertions | Lessons 6–7 change the real lesson list and the fake "no practice" lesson 6 | yes | pending Q-2 |
| D-5 | No storage, network, URL or HTML-rendering code changes, so no security review | — | Data plus test-only fixtures | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/lesson/lessons.ts` — modify: add `RE_RAISES` (lesson-6) and `PLAYING_THE_BLINDS` (lesson-7). `LESSONS` becomes the 7 lessons in number order.
- `src/core/lesson/practice.ts` — modify: add `6: ['re-raise', 're-raise-not-mine']` and `7: ['blind-defence-early', 'blind-defence']`.
- `src/ui/advanced-fixtures.ts` — modify (test-only): add 3 ids to `LessonFixtureId` and `LESSON_FIXTURES`.
- `src/core/lesson/lessons-6-7.content.test.ts` — create: SPEC-02.
- `src/core/lesson/reraise-blinds-practice.test.ts` — create: SPEC-03, SPEC-04, SPEC-09.
- `src/ui/Learn.reraise-blinds-practice.test.tsx` — create: SPEC-01, SPEC-05, SPEC-06.
- `e2e/lesson-blinds.spec.ts` — create: SPEC-07.
- `e2e/layout-sweep.spec.ts` — modify (locked; additive only): SPEC-08.
- `src/ui/Learn.test.tsx` — modify (locked re-pin).
- `src/ui/Learn.advanced-practice.test.tsx` — modify (locked re-pin).
- `src/ui/Learn.limpers-raise-practice.test.tsx` — modify (locked re-pin).
- `src/ui/Learn.practice.test.tsx` — modify (locked re-pin).
- `src/core/lesson/advanced-practice.test.ts` — modify (locked re-pin).
- `src/core/lesson/limpers-raise-practice.test.ts` — modify (locked re-pin).
- `README.md` — modify: Lessons section.

### Locked tests that change (re-pins; owners from `doit/*/state.json` `locked_tests`)
Approved by Q-2 (auto-accepted, recommended)

`SEVEN` below means:
```ts
['1 Hand tiers', '2 Position and seat groups', '3 Folded to you', '4 Behind limpers', '5 Facing a raise', '6 Re-raises', '7 Playing the blinds']
```

- `src/ui/Learn.test.tsx` (owner TASK-3.1), lines 101–107 and 130–136. Both `toEqual` lists become `SEVEN`, written out inline: add `'6 Re-raises', '7 Playing the blinds'` after `'5 Facing a raise'`.
- `src/ui/Learn.advanced-practice.test.tsx` (owner TASK-3.6), lines 105–111. The same two entries are appended to the list. The test name is unchanged (the first three are still listed in that order).
- `src/ui/Learn.limpers-raise-practice.test.tsx` (owner TASK-3.7), lines 92–98. The same two entries are appended. The test name "lists lessons 1 to 5 in order" is unchanged: lessons 1 to 5 are still listed in order, and keeping the name keeps the locked test's identity. The loop over lessons 4 and 5 is unchanged.
- `src/ui/Learn.practice.test.tsx` (owner TASK-3.2), lines 83–85:
  - `const lesson6 = { ...LESSON_1, id: 'lesson-6', number: 6, title: 'Re-raises' };` becomes `const lesson99 = { ...LESSON_1, id: 'lesson-99', number: 99, title: 'No practice' };`;
  - `lessons={[lesson6]}` becomes `lessons={[lesson99]}`;
  - `toLastPage(other, '6 Re-raises')` becomes `toLastPage(other, '99 No practice')`;
  - both `expect`s (lines 86–87) are unchanged (A-8).
- `src/core/lesson/advanced-practice.test.ts` (owner TASK-3.6), lines 83–89:
  - the `lesson6` object becomes `const lesson99: Lesson = { ...lessonByNumber(1), id: 'lesson-99', number: 99, title: 'No practice' };`;
  - `expect(hasPractice(lesson6)).toBe(false);` becomes `expect(hasPractice(lesson99)).toBe(false);`;
  - line 82 `for (const n of [1, 2, 3])` is unchanged.
- `src/core/lesson/limpers-raise-practice.test.ts` (owner TASK-3.7), lines 112–113: the same `lesson6` → `lesson99` change. Line 111 `for (const n of [1, 2, 3, 4, 5])` is unchanged.
- `e2e/layout-sweep.spec.ts`. Owners: TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-3.3, TASK-3.6, TASK-3.7, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2, TASK-6.3, TASK-6.5, TASK-6.6.
  - Additive only: the 6 states in §5 "Layout sweep" are appended after the TASK-3.7 entries.
  - No existing line changes. `LAYOUT_FIXTURES` and `LESSON_FIXTURES` are already imported (`:20`, `:26`), so no import line changes either.
  - No state is removed, renamed or changed, and no helper changes.
- These locked tests stay unchanged and must still pass:
  - `src/core/lesson/lesson.test.ts`, `lessons.content.test.ts`, `lessons-2-3.content.test.ts`, `lessons-4-5.content.test.ts`, `practice.test.ts`;
  - `src/ui/LessonPractice.test.tsx`, `Learn.ticks.test.tsx`, `Learn.replay.test.tsx`, `practice-start-guard.test.tsx`;
  - all `AdvancedDrill.*.test.tsx`, all `src/core/deal/advanced-card.*.test.ts`;
  - `e2e/lesson-advanced-practice.spec.ts`, `e2e/lesson-facing-raise.spec.ts`, `e2e/lesson-tick.spec.ts`, `e2e/smoke.spec.ts`.

### Components, interfaces and data
- `lessons.ts`: `{ id: 'lesson-6', number: 6, title: 'Re-raises' }` and `{ id: 'lesson-7', number: 7, title: 'Playing the blinds' }`.
  ```ts
  export const LESSONS: readonly Lesson[] = [
    HAND_TIERS, POSITION, FOLDED_TO_YOU, BEHIND_LIMPERS, FACING_A_RAISE, RE_RAISES, PLAYING_THE_BLINDS,
  ];
  ```
- `practice.ts`:
  ```ts
  export const LESSON_PRACTICE_SITUATIONS = {
    2: ['unopened'],
    3: ['unopened'],
    4: ['limpers'],
    5: ['raise', 'raise-and-calls'],
    6: ['re-raise', 're-raise-not-mine'],
    7: ['blind-defence-early', 'blind-defence'],
  };
  ```
  The type is unchanged.
- `advanced-fixtures.ts` (test-only). `makeCard(rank, suit)`: rank 12 = A, 11 = K, 10 = Q, 9 = J; suit 1 = d, 2 = h, 3 = s.
  ```ts
  export type LessonFixtureId =
    | 'SB unopened Q8s' | 'BTN limpers, three limpers' | 'SB limpers KQo' | 'BTN raise-and-calls AQs'
    | 'BB re-raise JJ, three limpers' | 'SB blind-defence-early AKo' | 'SB blind-defence KQs';
  ```
  | Id | spot | hand, cards | prior (acting order) | action line |
  |---|---|---|---|---|
  | `BB re-raise JJ, three limpers` | BB re-raise | JJ, Js Jh | `LAYOUT_FIXTURES['BB re-raise, three limpers'].prior` | "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB." |
  | `SB blind-defence-early AKo` | SB blind-defence-early | AKo, `AH_KD` (via `card`) | UTG fold, UTG+1 raise, MP–BTN fold | "UTG+1 raises. You're on the SB." |
  | `SB blind-defence KQs` | SB blind-defence | KQs, Ks Qs | UTG–CO fold, BTN raise | "BTN raises. You're on the SB." |

### Rules and algorithms
- Dealing: `dealAdvancedPractice(random, practiceSituations(lesson))`, unchanged. Examples:
  - Lesson 6 with `createRandom(7)` deals:
    - LJ re-raise 86s ("You raise, HJ re-raises. You're on the LJ.");
    - MP re-raise-not-mine Q8o ("UTG raises, UTG+1 re-raises. You're on the MP.");
    - MP re-raise-not-mine JTo;
    - MP re-raise-not-mine 84s;
    - CO re-raise-not-mine 32o ("UTG raises, LJ re-raises. You're on the CO.").
    
    Both situations appear in that run.
  - Lesson 7 with `createRandom(7)` deals:
    - SB blind-defence-early 86s ("UTG raises. You're on the SB.");
    - SB blind-defence Q8o ("BTN raises. You're on the SB.");
    - SB blind-defence-early T7o;
    - BB blind-defence-early Q7s ("MP raises. You're on the BB.");
    - SB blind-defence-early 65s.
- Situation mix (A-3), spot-uniform. Measured over 1,000 runs (5,000 cards):
  - lesson 6 with `createRandom(20261210)`: re-raise 2,784 (0.5568; expected 0.5625), re-raise-not-mine 2,216. Both situations appear in 932 of 1,000 runs. UTG 318 and UTG+1 295 cards, all re-raise. Every other seat has 595–653.
  - lesson 7 with `createRandom(20261211)`: blind-defence-early 2,476 (0.4952; expected 0.5), blind-defence 2,524. Both appear in 951 of 1,000 runs. SB 2,519 and BB 2,481.
  - Both loops take about 10 ms.
- AC#5 shape: each lesson 7 record is `{ mode: 'lesson', lessonId: 'lesson-7', deckId: null, spot: { seat: 'SB'|'BB', situation: 'blind-defence-early'|'blind-defence' }, … }`. Its schedule lives under `adv:<seat>:<situation>:<hand>`.
- SPEC-06 worked example (A-9): JJ (Js Jh) at BB re-raise with the 3-limper story. The cell is raise, borderline, alternative call (`full-ring.expected.tsv:6466`). Answering Call gives:
  - `gradeAdvanced` → `{ grade: 'acceptable', major: false }`;
  - status "Acceptable";
  - lines "Your answer" "Call" "Chart" "Raise (Call also OK)";
  - reason "Facing a re-raise of your raise in BB (Blinds), cap with a pair of jacks.";
  - record `{ mode: 'lesson', hand: 'JJ', spot: { seat: 'BB', situation: 're-raise' }, answer: 'call', grade: 'acceptable', major: false, deckId: null, lessonId: 'lesson-6' }`;
  - with the stored `adv:BB:re-raise:JJ` = `{ box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 }`, the new schedule is `scheduleAnswer(that, 'acceptable', record.answeredAt)`, still box 2.

### Lesson text (draft for Q-1; data form)
Approved by Q-1 (auto-accepted, recommended)

Parts join verbatim. `S(x)` = `{ kind: 'seat', seat: x }`, which renders "<seat> (<group>)". `E(h, s, sit, a)` = `example(h, s, sit, a)`, which renders "<h> at <s>, <sit>: <Action>". Each `¶` is one paragraph (array). Every example was checked against `full-ring.expected.tsv` (line given as `:n`), and none is borderline. The draft was run through the real `lessonProblems([lesson])` and `freeTextProblems(lesson)`: both `[]`. Word counts are from `pageWordCount`.

**Lesson 6 — Re-raises** (4 pages; 79 / 56 / 95 / 115 words; 12 examples)
- Page 1
  - ¶ "Sometimes you open for two bets and a player after you puts in a third. A player who does that against an opener is telling you their hand is very good, often better than yours."
  - ¶ "You now choose between letting the hand go, matching the third bet, or putting in a fourth bet. The fourth bet is the last one allowed, so it is known as the cap. Only the very best hands cap: ", E(AKs, HJ, re-raise, raise) `:5749`, "."
- Page 2
  - ¶ "Your two bets are already in the pot, so one more bet buys the flop. That is a good price, so many hands you opened stay in: ", E(JJ, HJ, re-raise, call) `:5790`, " and ", E(A5s, HJ, re-raise, call) `:5757`, "."
  - ¶ "Weaker offsuit hands you opened now run into a better hand and go: ", E(KJo, HJ, re-raise, fold) `:5788` (HJ unopened KJo = raise, `:718`), "."
- Page 3
  - ¶ "From the ", S(BTN), " the third bet can only come from a blind. The blinds know the button opens many hands, so they come back with more hands, and you keep more: ", E(76s, BTN, re-raise, call) `:6185`, " but ", E(76s, HJ, re-raise, fold) `:5847`, "."
  - ¶ "In the ", S(BB), " you put in a second bet over the limpers and one of them came back with a third. A limper who does that was often hiding a big hand, so good hands just match: ", E(AQs, BB, re-raise, call) `:6426`, ". Only the best cap: ", E(QQ, BB, re-raise, raise) `:6452`, "."
- Page 4
  - ¶ "Sometimes one player opens and another puts in a third bet before your turn. You have nothing in yet and two players have shown good hands, so the list is tiny."
  - ¶ "The very best hands cap: ", E(KK, CO, re-raise-not-mine, raise) `:7452`, ". A few others just match: ", E(JJ, CO, re-raise-not-mine, call) `:7480`, ". Hands that match a third bet on your own open now go: ", E(AJs, CO, re-raise, call) `:5920`, " but ", E(AJs, CO, re-raise-not-mine, fold) `:7441`, "."
  - ¶ "To sum up: cap only with the very best hands. Against a third bet on your own open, match with most hands you opened, more from late seats. When the third bet came before you acted, play only the best few."

**Lesson 7 — Playing the blinds** (4 pages; 84 / 64 / 75 / 101 words; 12 examples)
- Page 1
  - ¶ "The blinds put chips in before the cards are dealt: the ", S(SB), " half a bet and the ", S(BB), " a full bet. When one player opens for two bets and everyone else lets their hand go, the blinds decide whether to defend those chips."
  - ¶ "Who opened matters. A player in an early seat, from UTG to LJ, opens only good hands. A player from HJ or later often opens just to win the blinds, so their hands are weaker and you defend more."
- Page 2
  - ¶ "In the ", S(BB), " one more bet sees the flop and nobody can come in behind you. That good price lets you match even an early opener with many hands: ", E(KTs, BB, blind-defence-early, call) `:8300`, " and ", E(76s, BB, blind-defence-early, call) `:8382`, "."
  - ¶ "The best hands put in a third bet: ", E(AKo, BB, blind-defence-early, raise) `:8296`, ". Weak offsuit hands still go: ", E(K9o, BB, blind-defence-early, fold) `:8349`, "."
- Page 3
  - ¶ "In the ", S(SB), " you need one and a half more bets, the big blind still acts behind you, and you act first after the flop. So against an early opener you mostly put in a third bet or let the hand go: ", E(TT, SB, blind-defence-early, raise) `:8170`, " but ", E(A9s, SB, blind-defence-early, fold) `:8119`, "."
  - ¶ "Hands the big blind happily plays are too weak here: ", E(22, SB, blind-defence-early, fold) `:8282`, " but ", E(22, BB, blind-defence-early, call) `:8451`, "."
- Page 4
  - ¶ "Against an opener from HJ or later, both blinds play more hands. In the small blind some hands now match instead of going: ", E(JTs, SB, blind-defence, call) `:8495`, ", where against an early opener ", E(JTs, SB, blind-defence-early, fold) `:8157`, ". The best hands still put in a third bet: ", E(AQo, SB, blind-defence, raise) `:8478`, "."
  - ¶ "In the big blind you match even weak offsuit hands: ", E(K9o, BB, blind-defence, call) `:8687`, "."
  - ¶ "To sum up: the big blind defends widely because it is cheap, the small blind mostly puts in a third bet or lets the hand go, and both play more against a late opener."

### Layout sweep (SPEC-08)
Six new states, appended after the TASK-3.7 entries. Fixture states server-render through `openLessonFeedbackFixture` (real app.css, real `AdvancedCardView` and `AdvancedFeedback`). Measured content bottoms are in §9.

| # | Name | Kind | drillCard | Content |
|---|---|---|---|---|
| 1 | `Re-raises last page` | live | — | `openLessonLastPage(page, '6 Re-raises', 'Re-raises')` |
| 2 | `Playing the blinds last page` | live | — | `openLessonLastPage(page, '7 Playing the blinds', 'Playing the blinds')` |
| 3 | `Re-raises practice card, BB re-raise three limpers` | fixture | true | `openLessonFeedbackFixture(page, 'Re-raises practice', LAYOUT_FIXTURES['BB re-raise, three limpers'], '1 / 5')`. Action line "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB." (the longest of any lesson 6 card). 9 seats, Fold/Call/Raise visible. `check`: `expectInView` on table seats |
| 4 | `Re-raises practice feedback, longest line` | fixture | true | `…('Re-raises practice', LESSON_FIXTURES['BB re-raise JJ, three limpers'], '5 / 5', 'fold')`. Same action line. Reason "Facing a re-raise of your raise in BB (Blinds), cap with a pair of jacks.". Lines: Your answer, Fold, Chart, Raise (Call also OK) |
| 5 | `Playing the blinds practice card` | fixture | true | `…('Playing the blinds practice', LESSON_FIXTURES['SB blind-defence-early AKo'], '1 / 5')`. Action line "UTG+1 raises. You're on the SB.". The h1 wraps to two lines at 320–375 px, so this is the tallest new card. `check`: `expectInView` on table seats |
| 6 | `Playing the blinds practice feedback, longest reason` | fixture | true | `…('Playing the blinds practice', LESSON_FIXTURES['SB blind-defence KQs'], '5 / 5', 'fold')`. Action line "BTN raises. You're on the SB.". Reason "Defending SB (Blinds) against a raise from HJ or later, re-raise with king-queen suited." equals `longestReasonIn(['blind-defence-early', 'blind-defence'])`. Lines: Your answer, Fold, Chart, Raise |

### Error handling and configuration
- No new error paths. `dealAdvancedPractice`'s `RangeError('No drillable spot to deal')` cannot fire: 16 × 169 and 4 × 169 possible cards.
- Save or tick failures are unchanged (shared hook, `src/ui/LessonPractice.tsx:74-90`).
- No new settings.

## 6. Behaviour specification

### SPEC-01: Learn lists all 7 lessons in order, and lessons 6–7 end in Start practice after 4 pages
- Verifies: AC#1, DoD#2
- Behaviour: Given the Learn screen with the shipped `LESSONS` and a memory store, When it opens, Then the lesson buttons read exactly `SEVEN` (§5). Opening "6 Re-raises" shows h1 "Re-raises" and "1 / 4". After 3 Next clicks it shows "4 / 4", no Next, and Previous, All lessons and Start practice. All lessons returns to h1 "Learn". The same holds for "7 Playing the blinds" (h1 "Playing the blinds").
- Verification: acceptance `src/ui/Learn.reraise-blinds-practice.test.tsx::the Learn screen lists all 7 lessons in order and lessons 6 and 7 end in Start practice after 4 pages`

### SPEC-02: Lessons 6 and 7 pass the content rules and every example matches the chart
- Verifies: AC#2, DoD#2
- Behaviour: Given `LESSONS`, When the content test runs, Then:
  - `lesson-6` (number 6, "Re-raises") and `lesson-7` (number 7, "Playing the blinds") each have 3–6 pages;
  - every page has `pageWordCount` ≤ 120;
  - each lesson has `chartExamples` length ≥ 1;
  - every non-string part is `tier`, `action`, `definition` or `seat`;
  - each action example's action equals `chartCell(FULL_RING_CHART, seat, situation, hand).action`;
  - lesson 6's action examples all have situation `re-raise` or `re-raise-not-mine`, with both present;
  - lesson 7's action examples all have situation `blind-defence-early` or `blind-defence`, with both present, and seat `SB` or `BB`;
  - `lessonProblems([lesson])` is `[]` and `freeTextProblems(lesson)` is `[]`;
  - for every action example, a copy of the chart with that cell's action changed to the next action (fold→call→raise→fold) makes `lessonProblems([lesson], { chart, tiers })` contain `"<id> (<n> <title>) page <p>: action example <seat> <situation> <hand> <action> does not match the chart action <changed>"`.
- Verification: acceptance `src/core/lesson/lessons-6-7.content.test.ts::lessons 6 and 7 have 3 to 6 pages of at most 120 words, chart examples from their own situations, and only structured references that match the chart`

### SPEC-03: 1,000 seeded runs of lesson 6's practice deal 5 distinct drillable re-raise or re-raise-not-mine cards, and both situations appear
- Verifies: AC#3, DoD#2
- Behaviour: Given `practiceSituations(lesson 6)` equal to `['re-raise', 're-raise-not-mine']` and `createRandom(20261210)`, When `dealAdvancedPractice(random, situations)` runs 1,000 times, Then every run:
  - returns exactly 5 cards;
  - each spot is in `DRILLABLE_SPOTS` with situation `re-raise` or `re-raise-not-mine`;
  - no spot is UTG re-raise-not-mine or UTG+1 re-raise-not-mine;
  - each card's two cards form its hand class;
  - `legalAnswers(spot)` is `['fold','call','raise']`;
  - the 5 `cardKey(hand, spot)` values are distinct.
  
  Each card's prior story follows its spot:
  - re-raise, seat ≠ BB: the prior's seats equal `SEATS` in order. Seats before the learner `fold`, the learner's entry is `raise`, exactly one later seat is `re-raise`, and every other entry is `fold`.
  - re-raise, BB: the first 8 entries are UTG–SB in order, with kinds `fold`/`limp` (SB: `fold`/`complete`) and 1–3 non-folds. Then comes `{ BB, raise }`, then each of those non-fold seats once in the same order, exactly one of them `re-raise` and the others `fold`.
  - re-raise-not-mine: the prior's seats equal the seats before the learner, with exactly one `raise`, exactly one `re-raise` after it, and every other entry `fold`.
  
  Across the 5,000 cards:
  - both situations appear;
  - at least one card is BB re-raise;
  - the `re-raise` share lies in [0.52, 0.61]: the spot-uniform expectation 9/16 = 0.5625 with > 5σ slack, measured at 0.5568 (A-3).
  
  The `it` ends with a bare `}, 30_000);` and runs in the normal suite.
- Verification: acceptance `src/core/lesson/reraise-blinds-practice.test.ts::with a fixed seed 1,000 practice runs of lesson 6 each deal 5 distinct cards in drillable re-raise or re-raise-not-mine spots and both situations appear`

### SPEC-04: 1,000 seeded runs of lesson 7's practice deal 5 distinct blind-defence cards with the learner in SB or BB, and both situations appear
- Verifies: AC#4, DoD#2
- Behaviour: Given `practiceSituations(lesson 7)` equal to `['blind-defence-early', 'blind-defence']` and `createRandom(20261211)`, When `dealAdvancedPractice` runs 1,000 times, Then every run:
  - returns exactly 5 cards;
  - each spot's seat is `SB` or `BB`, its situation is `blind-defence-early` or `blind-defence`, and it is in `DRILLABLE_SPOTS`;
  - cards form their class;
  - `legalAnswers` is `['fold','call','raise']`;
  - the prior's seats equal the seats before the learner, with exactly one `raise` and every other entry `fold`;
  - the raiser is in `EARLY_RAISERS` (UTG, UTG+1, MP, LJ) for `blind-defence-early`, and not in it for `blind-defence`;
  - the 5 `cardKey`s are distinct.
  
  Across the 5,000 cards:
  - both situations and both seats appear;
  - the `blind-defence-early` share lies in [0.46, 0.54] (expected 0.5, measured 0.4952; A-3).
  
  The `it` ends with a bare `}, 30_000);`.
- Verification: acceptance `src/core/lesson/reraise-blinds-practice.test.ts::with a fixed seed 1,000 practice runs of lesson 7 each deal 5 distinct blind-defence cards with the learner in SB or BB and both situations appear`

### SPEC-05: Lesson 6 practice deals re-raise cards with only level 1 unlocked
- Verifies: AC#3, DoD#2
- Behaviour: Given `Learn` inside `StoredAnswersContext` `[]` (`unlockedLevels([])` is `[1]`), `LessonTicksProvider` with an empty map, a memory store and `seed={7}`, When the learner opens "6 Re-raises", reaches the last page and presses Start practice, Then:
  - the screen shows h1 "Re-raises practice" and "1 / 5";
  - for each card i, the shown seat (`[data-part="your-seat"]`) is `seatLabel(expected[i].spot.seat)`, where `expected = dealAdvancedPractice(createRandom(7), ['re-raise', 're-raise-not-mine'])`;
  - the action line equals `actionLine(expected[i].prior, seat)` and contains "re-raises";
  - the answers are Fold, Call and Raise;
  - the `expected` situations include both `re-raise` and `re-raise-not-mine` (asserted);
  - answering Fold and pressing Continue 5 times returns to Learn with the status "Re-raises completed";
  - the store holds 5 records with `mode 'lesson'`, `lessonId 'lesson-6'`, `deckId null`, and `[spot.seat, spot.situation, hand]` equal to `expected`'s.
- Verification: acceptance `src/ui/Learn.reraise-blinds-practice.test.tsx::with only level 1 unlocked lesson 6's practice deals re-raise and re-raise-not-mine cards and is not blocked`

### SPEC-06: A lesson 6 BB re-raise card is graded, recorded and scheduled like an Advanced drill card
- Verifies: AC#3, DoD#2
- Behaviour: Given `LessonPractice` for lesson 6 with `advancedCards`:
  - the first card is JJ (Js Jh) at BB re-raise with prior UTG limp, UTG+1 limp, MP–BTN fold, SB complete, BB raise, UTG fold, UTG+1 re-raise, SB fold;
  - 4 other distinct cards come from `dealAdvancedPractice(createRandom(99), ['re-raise', 're-raise-not-mine'])` without `adv:BB:re-raise:JJ`;
  - a memory store holds `adv:BB:re-raise:JJ` = `{ box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 }`.
  
  When the card is shown, Then:
  - the h1 is "Re-raises practice";
  - the action line is "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.";
  - the "Your action" buttons are exactly `['Fold', 'Call', 'Raise']`.
  
  When the learner clicks Call, Then:
  - Call has `aria-pressed="true"`;
  - the status reads "Acceptable";
  - `dl.feedback-lines` reads "Your answer" "Call" "Chart" "Raise (Call also OK)";
  - `[data-part="reason"]` reads "Facing a re-raise of your raise in BB (Blinds), cap with a pair of jacks.";
  - the stored record matches `{ mode: 'lesson', hand: 'JJ', spot: { seat: 'BB', situation: 're-raise' }, answer: 'call', grade: 'acceptable', major: false, deckId: null, lessonId: 'lesson-6' }`;
  - the stored schedule at `adv:BB:re-raise:JJ` equals `scheduleAnswer(seeded, 'acceptable', record.answeredAt)`, with box 2.
- Verification: acceptance `src/ui/Learn.reraise-blinds-practice.test.tsx::a lesson 6 card JJ in BB re-raise is graded, recorded and scheduled under adv:BB:re-raise:JJ`

### SPEC-07: E2E — on a fresh profile with only level 1, finishing lesson 7's practice records its answers under lesson-7 and ticks it
- Verifies: AC#5, DoD#2
- Behaviour: Given the built app at `APP_URL` on a fresh profile (one test, one journey; a fresh profile has only level 1 unlocked), When the learner:
  - opens Learn, then "7 Playing the blinds";
  - clicks Next until it is gone, waiting for each position change;
  - clicks Start practice;
  - for cards 1–5: waits for "n / 5", checks that `[data-part="action-line"]` matches `/raises\. You're on the (SB|BB)\.$/`, presses `press('Enter')` on the first "Your action" button, and clicks Continue;
  
  Then:
  - the Learn heading shows, the status "Playing the blinds completed" is visible, and the list item holding "7 Playing the blinds" shows "Completed";
  - reading the app's IndexedDB `limitflash` in `page.evaluate` gives exactly 5 `answers` records, each with `mode 'lesson'`, `lessonId 'lesson-7'`, `deckId null`, `spot.seat` in {SB, BB} and `spot.situation` in {blind-defence-early, blind-defence};
  - `schedules` holds the key `adv:<seat>:<situation>:<hand>` for each of the 5 records.
- Verification: acceptance `e2e/lesson-blinds.spec.ts::on a fresh profile with only level 1 unlocked finishing lesson 7's practice records its answers under lesson-7 and ticks it on Learn`

### SPEC-08: The new lesson 6–7 screens pass the shared layout sweep
- Verifies: DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given `SWEEP_STATES` with the 6 new states (§5 "Layout sweep") appended, When the sweep runs, Then each state passes axe with zero violations, the 44 × 44 touch targets, no horizontal scroll at 320, 375, 768, 1024 and 1440 px, and the same-origin check. Every `drillCard: true` state fits 375 × 667.
  - Each fixture state asserts its exact action line.
  - Feedback states also assert the exact reason and the feedback lines (through `openLessonFeedbackFixture`).
  - State 6's reason equals `longestReasonIn(['blind-defence-early', 'blind-defence'])`.
  - No existing state is removed, renamed or changed.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Playing the blinds practice card passes the layout sweep`

### SPEC-09: Lesson scopes and practice availability
- Verifies: AC#3, AC#4
- Behaviour: Given `LESSONS`, Then:
  - `practiceSituations` returns `['re-raise', 're-raise-not-mine']` for lesson 6 and `['blind-defence-early', 'blind-defence']` for lesson 7;
  - lessons 2–5 keep their scopes, and lesson 1's is `undefined`;
  - `hasPractice` is true for lessons 1–7 and false for a number-99 lesson;
  - `LESSONS.map(l => l.number)` is `[1, 2, 3, 4, 5, 6, 7]`;
  - the same seed deals the same lesson 6 and lesson 7 practice twice (deep-equal);
  - `DRILLABLE_SPOTS` is unchanged after dealing.
- Verification: unit `src/core/lesson/reraise-blinds-practice.test.ts::lessons 6 and 7 have their own practice scopes and deal deterministically per seed`

### SPEC-10: Static checks, coverage and README
- Verifies: DoD#3, DoD#4, DoD#8
- Behaviour: Given the finished change, When the checks run, Then:
  - `npm run lint` and `npm run typecheck` exit 0 with zero warnings;
  - `npm test` passes with pure-module coverage ≥ 90 % lines and overall ≥ 70 %;
  - README's Lessons section names all seven lessons in its list sentence;
  - it says lesson 6 ends in 5 Advanced cards in re-raise and re-raise-not-mine spots, and lesson 7 in blind-defence-early and blind-defence spots with the learner in the SB or BB. Both carry their prior action and are scheduled under `adv:<seat>:<situation>:<class>`;
  - it names `lessons-6-7.content.test.ts` with the content tests.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-11: Post-merge user item — the user signs off the text of lessons 6 and 7
- Verifies: DoD#1
- Behaviour: This is a post-merge user item. The judge is not asked to prove it, and autopilot cannot satisfy it. The build must:
  - ship the text exactly as §5 "Lesson text", as approved or edited in Q-1;
  - record Q-1's answer in `doit/TASK-3.8/qa.md`;
  - quote it in the PR body.
  
  The story doc and final report list "[user] review and sign off the text of lessons 6 and 7" as open. DoD#1 stays unticked until the user records the sign-off in the story notes or PR.
- Verification: manual — post-merge user item, not judge-provable. Compare `src/core/lesson/lessons.ts` lesson-6/lesson-7 against spec §5; confirm qa.md Q-1 and the PR body quote. User sign-off is checked after merge.

## 7. Edge cases
- BB re-raise (two-round story, the longest line, three seats with two markers each): SPEC-03 (story shape), SPEC-06 (UI, grading, schedule), SPEC-08 states 3–4 (fit).
- Excluded spots (UTG and UTG+1 re-raise-not-mine): SPEC-03. UTG and UTG+1 still appear in re-raise spots.
- BB blind-defence with the SB as the raiser ("SB raises. You're on the BB."): allowed by SPEC-04's rule (SB is not in `EARLY_RAISERS`).
- A lesson 7 card outside SB/BB cannot be dealt: SPEC-04 asserts every seat, and `CHART_SPOTS` has no other seats for these situations.
- A run with only one situation (≈ 7.2 % of lesson 6 runs, ≈ 6.3 % of lesson 7 runs): allowed. AC#3/#4 ask for both across the runs (SPEC-03, SPEC-04).
- The same hand class at two spots in one run (seed 7, lesson 6: three MP re-raise-not-mine cards with different classes): keys differ, so this is not a repeat. SPEC-03 checks `cardKey` distinctness.
- Levels not unlocked: SPEC-05, SPEC-07.
- A lesson with no scope still shows no Start practice: the re-pinned tests with lesson 99 (A-8).
- Empty scope / save failure / StrictMode / double tap / replay: unchanged TASK-3.6 paths, covered by its locked tests.
- Concurrency, permissions, dependency failure: N/A. This is a single-user local app with no new I/O.

## 8. Security considerations
- Trust boundaries: none new. Lesson text is static bundled data that React escapes. Records go through the existing `buildAnswerRecord` validation and `storeAnswer`. The e2e only reads IndexedDB.
- No authn/authz, secrets, injection surface or sensitive logging. No new dependencies. No new origin (the sweep's `expectOnlyOrigin`, SPEC-08).
- Randomness: the existing seeded PRNG (`createRandom`), as all drills use. The mix is a learning-fairness choice already approved (TASK-3.7 Q-2), not a security one, so no CSPRNG is needed.
- No storage code changes (D-5), so the security review is skipped.

## 9. Non-functional
- Drill-card fit, pre-measured with the real app.css through the same fixture markup as `openLessonFeedbackFixture`. Each figure is the bottom of the deepest element in `#app-root` (px) at 375×667 / 320×667. In every case `scrollHeight` = 667 = `clientHeight`, and Chromium and WebKit are identical.
  - Exhaustive pass: every hand at every lesson 6 and lesson 7 spot, each with its longest action line, answered Fold. Plus every spot unanswered. 0 overflows.
  - Tallest lesson 6 unanswered card, BB re-raise with three limpers (state 3): 613 / 631.
  - Tallest lesson 6 answered card, BB re-raise JJ with the same line (state 4): 553 / 610. The longest lesson 6 reason (UTG+1 re-raise KQs, 78 chars) measures 535 / 592.
  - Lesson 7 unanswered (state 5): 633 / 633. The h1 "Playing the blinds practice" wraps to two lines (76 px). Every lesson 7 card is this tall, and it is the tallest new state. TASK-3.7's tightest card was 651.
  - Lesson 7 answered, longest reason SB blind-defence KQs (state 6): 573 / 630. The borderline "Raise (Fold also OK)" card SB blind-defence-early AJs measures the same, 573 / 630.
- Property tests: 2 × 1,000 runs of about 5 deals each, in the normal suite and well under the 30 s budget. No slow-only checks are added.
- Coverage: `practice.ts` and `lessons.ts` are data/constants exercised by SPEC-02/03/04/09, so pure-module coverage stays ≥ 90 %.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173`, then open `http://localhost:4173/limitflash/`.
  - Go to Learn: 7 lessons are listed. Open "6 Re-raises", read 4 pages, press Start practice and answer 5 cards. Action lines contain "re-raises", and some read "You raise, …". Learn then shows "Re-raises completed" and a tick.
  - Repeat with "7 Playing the blinds": every card is SB or BB facing one raise.
  - E2E: `npx playwright test e2e/lesson-blinds.spec.ts e2e/layout-sweep.spec.ts`
- New tests:
  - `src/core/lesson/lessons-6-7.content.test.ts` → SPEC-02
  - `src/core/lesson/reraise-blinds-practice.test.ts` → SPEC-03, SPEC-04, SPEC-09
  - `src/ui/Learn.reraise-blinds-practice.test.tsx` → SPEC-01, SPEC-05, SPEC-06
  - `e2e/lesson-blinds.spec.ts` → SPEC-07
  - `e2e/layout-sweep.spec.ts` (6 new states) → SPEC-08
- Judge scenario: the Run command, then:
  - check each lesson 6–7 page against §5 "Lesson text";
  - check that lesson 6 cards are re-raise or re-raise-not-mine spots (never UTG or UTG+1 re-raise-not-mine);
  - check that lesson 7 cards are only SB or BB facing one raiser;
  - check that the feedback shows a reason that says "cap" in lesson 6;
  - check that lessons 1–5 behave as before.

## 11. Open questions
- None blocking. Q-1 and Q-2 auto-accepted (recommended) — see qa.md. DoD#1 (user sign-off on lesson 6/7 text) stays a post-merge user item.
- DoD#1 (user sign-off on the lesson 6/7 text) stays a post-merge user item whatever Q-1's answer.

## 12. Clarifications log
See `doit/TASK-3.8/qa.md`.
