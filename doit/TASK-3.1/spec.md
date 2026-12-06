# Spec: TASK-3.1 — Read lesson 1 Hand tiers from the Learn screen

Status: READY (approved 2026-12-06)
Task: TASK-3.1 · Parent/epic: TASK-3 · Requirements: REQ-004.8, REQ-010.1, REQ-012.1, REQ-012.2, REQ-013.1, REQ-013.2, REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1 · Dream: limit-flash

## 1. Summary
This story adds the first lesson slice. A pure lesson module in `src/core/lesson/` defines the lesson data format:
pages of paragraphs made of text runs and structured references. It also defines how a reference renders as text,
how page words are counted, and a content check (`lessonProblems`). The check resolves every chart example against
the bundled chart and tier table, and it enforces REQ-012.2 (3 to 6 pages, at most 120 words a page, at least one
chart example). Lesson 1 "Hand tiers" is the first content, and it states the five REQ-004.8 definitions word for
word. A Learn screen, registered first in the Home route table, lists the lessons in number order and lets the
learner page through a lesson with Previous and Next.

## 2. Scope
- In scope:
  - `src/core/lesson/lesson.ts` (pure): the types `Lesson`, `LessonPage`, `LessonParagraph`, `LessonPart` and
    `ChartSource`; `LESSON_TITLES` (REQ-012.1); `partText`, `paragraphText`, `pageText`, `pageWordCount`,
    `chartExamples`, `lessonsInOrder`, `lessonProblems` and `freeTextProblems`.
  - `src/core/lesson/lessons.ts` (pure data): `LESSONS`, which holds only lesson 1 "Hand tiers" for now.
  - `src/ui/Learn.tsx`: the Learn screen (lesson list, then a lesson reader with page position, Previous, Next and
    All lessons). `src/ui/routes.ts` gets one `ROUTES` entry for Learn. `src/ui/app.css` gets the styles.
  - Tests: pure unit and acceptance tests, one content test over `LESSONS`, and happy-dom screen tests.
  - Locked-test edits (Q-3): four `SWEEP_STATES` entries appended to `e2e/layout-sweep.spec.ts`. The expected Home
    entries are updated from `['Basic drill']` to `['Learn', 'Basic drill']` in `e2e/smoke.spec.ts` and
    `src/ui/BasicDrill.test.tsx`. The unlocked `src/ui/App.test.tsx` gets the same update.
  - README: a "Lessons" section.
- Not doing:
  - Practice cards at the end of a lesson (TASK-3.2), ticks (TASK-3.3), replay rules beyond "opening a lesson
    starts at page 1" (TASK-3.4), "Start here" (TASK-3.5), and lessons 2 to 7 (TASK-3.6 to TASK-3.8).
  - Any persistence. Nothing is written to storage, and the open page is not remembered.
  - Lesson or page URLs (for example `#/learn/1`). `routeForHash` stays an exact match (A-2).
  - Keyboard shortcuts for Previous and Next, swipe gestures, page animations, and moving focus on page change.
  - Applying the free-text rule (AC#3) to lessons other than lesson 1. `freeTextProblems` is generic, but only lesson 1
    is checked here (see scope concerns).
  - A new e2e spec file, CI or tooling changes, new npm scripts, new dependencies, or slow tests. The sweep states
    walk Home → Learn → lesson in the real build, so no extra e2e journey is added (Lean CI rule).
  - Editing `tests/readme.test.ts`, `src/ui/App.routing.test.tsx`, `src/ui/routes.test.ts`, `src/ui/route-table.test.ts`
    or `src/ui/Home.activities.test.tsx`. These must still pass unchanged.
- Scope budget: files=13, lines=900   (lesson.ts ~150, lessons.ts ~80, lesson.test.ts ~200, lessons.content.test.ts ~110, Learn.tsx ~85, Learn.test.tsx ~170, routes.ts ~3, app.css ~35, App.test.tsx ~3, BasicDrill.test.tsx ~6, smoke.spec.ts ~4, layout-sweep.spec.ts ~45, README ~12)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Lesson data is TypeScript in `src/core/lesson/lessons.ts`, typed by `Lesson`, not JSON | yes | `tsc` catches a bad seat, situation, tier or action at compile time, the module is pure (lint rule `eslint.config.js:9`), and the task Notes allow `lessons/*.ts` | JSON plus a runtime validator |
| A-2 | The Learn screen has one route, `{ id: 'learn', label: 'Learn', path: '/learn', order: 1 }`. The open lesson and page are component state, not URL state, so browser Back or a reload returns to Home or the Learn list | yes | `ACTIVITIES` fixes id `learn` and position 1 (`src/ui/routes.ts:35-43`). The path follows the `/<id>` convention (TASK-2.9 A-2). `routeForHash` is exact-match, and locked `src/ui/routes.test.ts:27` requires `#/basic/` to be unknown | `#/learn/<n>/<page>` sub-routes (needs a router change) |
| A-3 | A page is a list of paragraphs, and a paragraph is a list of parts. A part is a text string or a reference. Parts join verbatim, so authors write their own spaces and punctuation | yes | Pages need several paragraphs (one per definition). This is the task Notes' `Array<TextRun \| ExampleRef>` with one extra level | One flat part list per page with `{kind:'break'}` parts |
| A-4 | A word is a whitespace-separated token of the rendered page text that contains at least one letter or digit (`/[\p{L}\p{N}]/u`). Paragraphs join with a newline. The title, the page position and the buttons are not counted | yes | The task Notes say to count "rendered words of a page, examples included". "AKs is Premium" = 3 words; "re-raises" = 1; a lone "—" or ":" = 0 | Count every token, punctuation included |
| A-5 | An action example matches when its stated action equals the cell's `action`. A stated action equal only to a borderline cell's `alternative` is a mismatch | yes | REQ-013 asks for "chart actions", and the chart action is the cell's action (`src/core/chart/chart.ts:15-20`) | Accept the alternative too |
| A-6 | `lessonProblems` also reports a duplicate lesson id, a duplicate number, a number outside 1–7 and a title that differs from REQ-012.1 for that number | yes | The Learn list is ordered by number and shows "<number> <title>". Lessons 2–7 will be added by other stories, and these checks catch a copy-paste slip. About 10 lines | Page, word and example checks only |
| A-7 | Lesson 1 has 4 pages, matching AC#2's "1 / 4". It has at least one tier example and at least one action example. Outline: page 1, what tiers are; page 2, the Premium and Strong definitions with examples; page 3, Playable and Speculative; page 4, Trash and a recap. The builder drafts the prose, and the user signs it off (DoD#1) | yes | An action example in real data makes the AC#5 "change one referenced cell" test exercise lesson 1 itself, not only a fixture | 3, 5 or 6 pages; tier examples only |
| A-8 | `lessonsInOrder` sorts by `number`, keeps ties stable and does not mutate its input. The Learn screen takes an optional `lessons` prop (default `LESSONS`) for tests, like `BasicDrill`'s test hooks (`src/ui/BasicDrill.tsx:10-15`) | yes | It lets a screen test show number order with test lessons before lessons 2–7 exist | Test ordering only in the pure module |
| A-9 | Four sweep states: "Learn", "Hand tiers page 1", "Hand tiers page 2" (both Previous and Next) and "Hand tiers last page" | yes | Each control set is its own screen state (DoD#6). Page 2 has the widest button row at 320 px | List, first and last page only |

## 3. Current system
- Stack: React 19 + TypeScript 6 + Vite 8, Vitest 5 with v8 coverage, Playwright 1.65 with axe (`package.json`).
  Coverage thresholds are 70% overall and 90% for `src/core/**` (`vite.config.ts:41-44`). Pure modules under
  `src/core/**` may not import React, UI or storage code or use DOM globals (`eslint.config.js:9,70-82`).
- Chart: `chartCell(chart, seat, situation, hand)` returns `{action, borderline, alternative}`. It throws
  `RangeError('Chart has no spot <seat> <situation>')` or `RangeError('Unknown hand class <hand>')`
  (`src/core/chart/chart.ts:182-198`). A `Chart` is `{ spots: ChartSpot[] }`, and each spot has a
  `cells: ReadonlyMap<HandClass, ChartCell>` (`:27-35`), so a test can copy it and change one cell.
  `FULL_RING_CHART` is the bundled chart (`src/core/chart/full-ring.ts:14`). `Seat`, `Situation` and `ChartAction`
  are in `chart.ts:3-13`. `HAND_CLASSES` lists the 169 classes (`src/core/chart/hand-class.ts:15`).
- Tiers: `Tier`, `TIERS`, `TIER_NAMES`, `TIER_DEFINITIONS` (the REQ-004.8 strings, `src/core/tier/tier.ts:18-25`),
  and `computeTiers(chart)`, which returns a `ReadonlyMap<HandClass, Tier>` (`:72-74`). Known tiers include AA and
  AKs Premium, AQs and AJs Strong, A9s Playable, K8s Speculative and Q7s Trash (`src/core/tier/full-ring.tiers.tsv`).
- Routing: `ROUTES` holds only Basic drill (`src/ui/routes.ts:15-17`). `ACTIVITIES[0]` is
  `{ id: 'learn', label: 'Learn' }`, and `routeTableErrors` requires `order` = position (`:35-77`).
  `App` draws a routed screen under a "Back to Home" link (`src/ui/App.tsx:21-29`), and Home lists the routes by
  `order` (`src/ui/Home.tsx:4-22`).
- Screen pattern: `BasicDrill` renders an `h1` followed by its content and uses buttons for in-screen actions
  (`src/ui/BasicDrill.tsx:67-97`). Its 44 px button styles are in `src/ui/app.css:67-72,101-106`.
- Lesson id precedent: the storage test stores `lessonTicks` key `'lesson-1'`
  (`src/storage/app-storage.acceptance.test.ts:109`). Answer records carry `lessonId: string`
  (`src/core/record/answer-record.ts:34`).
- Tests that hard-code the production Home as only "Basic drill" (they break once Learn is registered):
  `e2e/smoke.spec.ts:39-48` (locked by TASK-1.1, TASK-2.2, TASK-4.1), `src/ui/BasicDrill.test.tsx:145-171` (locked
  by TASK-4.1, TASK-6.1), and `src/ui/App.test.tsx:5-9` (not locked). The other Home tests use stubs, `ROUTES`
  generically, or `toContain` (`src/ui/App.routing.test.tsx:73-81`, `src/ui/StorageGate.test.tsx:201-208`), and
  `routeTableErrors(ROUTES)` stays `[]` with Learn at order 1.
- Layout sweep: `e2e/layout-sweep.spec.ts:28-119` holds `SWEEP_STATES`, which is locked by TASK-2.1, TASK-2.7, TASK-2.9,
  TASK-4.1 and TASK-6.1. The touch-target selector covers `button` and `a[href]` (`e2e/support/layout.ts:7-22`).
- Commands: `npm test`, `npm run lint`, `npm run typecheck`, `npm run format`, `npm run e2e` (`package.json:10-20`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts` → `chartCell`, `Seat`, `Situation`, `ChartAction`, `Chart`. Do not re-index spots.
  - `src/core/chart/full-ring.ts` → `FULL_RING_CHART` for the default source.
  - `src/core/tier/tier.ts` → `computeTiers`, `TIER_NAMES`, `TIER_DEFINITIONS`, `Tier`, `TIERS`. Never copy the
    definition strings into lesson data.
  - `src/core/chart/hand-class.ts` → `HAND_CLASSES` for the free-text hand-class check.
  - `src/ui/routes.ts` → `RouteEntry`, `ROUTES`. Add one entry and no new routing code.
  - `src/ui/BasicDrill.test.tsx:12-60` → copy its mount, settle and click helpers into `Learn.test.tsx` (do not
    import from a test file).
  - `e2e/support/layout.ts` and `e2e/support/axe.ts` → unchanged. The sweep loop runs them for the new states.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Three reference kinds. `tier` example `{kind:'tier', hand, tier}` and `action` example `{kind:'action', seat, situation, hand, action}` are chart examples: they are resolved and they count toward "at least one chart example". `definition` `{kind:'definition', tier}` renders the REQ-004.8 line from `TIER_DEFINITIONS`. It is not a chart example and is never typed into the data | Definitions typed as text runs | AC#3 bans tier names and actions in free text, but the definitions contain "Premium", "raise" and "folds". A reference keeps them word for word with one source (`src/core/tier/tier.ts:19-25`) | no | n/a |
| D-2 | Rendered text of references (Q-1): tier `"<hand> is <Tier name>"` ("AKs is Premium"); action `"<hand> at <seat>, <situation>: <Action>"` ("AQs at UTG, unopened: Raise", with the situation id as in the glossary and the action capitalised); definition `"<Tier name>: <definition>"` ("Strong: opens from under the gun", the REQ-022.2 pattern) | "AKs (Premium)"; seat labels "UTG (Early)" | Readable inside a sentence. The definition format already appears in REQ-022.2 | yes (user-visible text) | Q-1 |
| D-3 | Learn screen text and controls (Q-1): list `h1` "Learn", one button per lesson "<number> <title>" ("1 Hand tiers"); lesson `h1` "<title>" ("Hand tiers"); position "<page> / <count>" ("1 / 4"); buttons "Previous" (not shown on page 1), "Next" (not shown on the last page) and "All lessons" (back to the list) | Disabled buttons at the ends; no "All lessons" (only the shell's Back to Home) | "1 Hand tiers" and "1 / 4" come from AC#2. Hidden end buttons avoid dead controls. "All lessons" avoids sending the learner to Home just to change lesson | yes (user-visible text) | Q-1 |
| D-4 | Free-text rule for AC#3 (Q-2): a text run in lesson 1 must not contain, case-insensitively as a whole word, a tier name (premium, strong, playable, speculative, trash) or a chart-action word (fold, folds, folded, folding, call, calls, called, calling, raise, raises, raised, raising; "re-raise" matches "raise"). Case-sensitively, it must not contain any of the 169 hand-class names (AA, AKs, 72o…) | Only hand-class names banned; a manual review only | It is mechanically testable and catches every way to state a tier or action. The cost: lesson 1 prose cannot use "strong" or "trash" as ordinary words | yes (story interpretation) | Q-2 |
| D-5 | Lesson id format `lesson-<number>`; lesson 1 is `'lesson-1'`. It will be persisted in answer records (TASK-3.2) and lesson ticks (TASK-3.3) | `'hand-tiers'` (slug) | Matches the existing storage fixture (`src/storage/app-storage.acceptance.test.ts:109`) and stays stable if a title changes | yes (persisted id) | Q-4 |
| D-6 | Locked-test edits (Q-3): append four states to `e2e/layout-sweep.spec.ts`, and update the expected Home entries in `e2e/smoke.spec.ts` and `src/ui/BasicDrill.test.tsx` to include Learn. The orchestrator unlocks these under each owner with reason "TASK-3.1 Q-3" before the build | A separate e2e file (breaks the Lean CI rule); keep Learn out of production `ROUTES` (fails AC#1) | AC#1 needs Learn on the production Home, so two locked tests that pin "only Basic drill" must change. No assertion is removed or loosened: the counts and lists stay exact | yes (locked test edit) | Q-3 |
| D-7 | No e2e journey is added. AC#1 and AC#2 are verified by happy-dom tests on the real `App` with production `ROUTES`. The four sweep states also walk Home → Learn → lesson → Next in Chromium and WebKit on the production build | A new `e2e/learn.spec.ts` | Lean CI rule: at most one journey per story, and the sweep `open` steps already exercise the path in real browsers | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/lesson/lesson.ts` — create: types, `LESSON_TITLES`, rendering, word count, `lessonsInOrder`,
  `chartExamples`, `lessonProblems`, `freeTextProblems`.
- `src/core/lesson/lessons.ts` — create: `LESSONS` with lesson 1 "Hand tiers".
- `src/core/lesson/lesson.test.ts` — create: rule tests (SPEC-06, SPEC-07, SPEC-10, SPEC-11, plus the unit half of SPEC-04).
- `src/core/lesson/lessons.content.test.ts` — create: the content test over `LESSONS` (SPEC-04, SPEC-05, SPEC-06,
  SPEC-08, SPEC-09).
- `src/ui/Learn.tsx` — create: the Learn screen.
- `src/ui/Learn.test.tsx` — create: happy-dom screen tests (SPEC-01, SPEC-02, SPEC-03, SPEC-09).
- `src/ui/routes.ts` — modify: add the Learn entry to `ROUTES`.
- `src/ui/app.css` — modify: lesson list, page and navigation styles (44 px controls).
- `src/ui/App.test.tsx` — modify: the expected Home markup now includes Learn (not locked).
- `src/ui/BasicDrill.test.tsx` — modify (locked, Q-3): expected Home entries and `ROUTES`.
- `e2e/smoke.spec.ts` — modify (locked, Q-3): expected Home controls.
- `e2e/layout-sweep.spec.ts` — modify (locked, Q-3): four appended `SWEEP_STATES` entries.
- `README.md` — modify: "Lessons" section.

### Locked files this story must change (orchestrator unlocks under each owner, with reason "TASK-3.1 Q-3")
| File | Owners (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1, TASK-2.7, TASK-2.9, TASK-4.1, TASK-6.1 | Append four `SWEEP_STATES` entries (below). Existing states, checks and probes are unchanged | 13 → 17 test definitions |
| `e2e/smoke.spec.ts` | TASK-1.1, TASK-2.2, TASK-4.1 | In "Home's only interactive controls are the registered activity entries": `toHaveCount(1)` → `toHaveCount(2)` on lines 44 and 46, and `toHaveText(['Basic drill'])` → `toHaveText(['Learn', 'Basic drill'])` on line 47. Nothing else changes | unchanged |
| `src/ui/BasicDrill.test.tsx` | TASK-4.1, TASK-6.1 | In "Home lists Basic drill, which opens a dealt card, and Back to Home returns": the expected entries become `[['Learn', '#/learn'], ['Basic drill', '#/basic']]`; the expected `ROUTES` becomes `[{ id: 'learn', path: '/learn', order: 1 }, { id: 'basic', path: '/basic', order: 2 }]`; `click(entries[0])` → `click(entries[1])`. Nothing else changes | unchanged |

### Components, interfaces and data
- `src/core/lesson/lesson.ts`
  ```ts
  export interface TierExample { readonly kind: 'tier'; readonly hand: HandClass; readonly tier: Tier }
  export interface ActionExample {
    readonly kind: 'action'; readonly seat: Seat; readonly situation: Situation;
    readonly hand: HandClass; readonly action: ChartAction;
  }
  export interface TierDefinition { readonly kind: 'definition'; readonly tier: Tier }
  export type ChartExample = TierExample | ActionExample;
  export type LessonPart = string | ChartExample | TierDefinition;
  export type LessonParagraph = readonly LessonPart[];
  export type LessonPage = readonly LessonParagraph[];
  export interface Lesson {
    readonly id: string;          // 'lesson-<number>' (D-5)
    readonly number: number;      // 1..7
    readonly title: string;       // REQ-012.1 title for that number
    readonly pages: readonly LessonPage[];
  }
  export interface ChartSource { readonly chart: Chart; readonly tiers: ReadonlyMap<HandClass, Tier> }

  /** REQ-012.1 titles; index + 1 = lesson number. */
  export const LESSON_TITLES: readonly string[] = ['Hand tiers', 'Position and seat groups', 'Folded to you',
    'Behind limpers', 'Facing a raise', 'Re-raises', 'Playing the blinds'];
  export const MIN_PAGES = 3, MAX_PAGES = 6, MAX_PAGE_WORDS = 120;

  export function partText(part: LessonPart): string;              // D-2 formats
  export function paragraphText(paragraph: LessonParagraph): string; // parts joined with ''
  export function pageText(page: LessonPage): string;              // paragraphs joined with '\n'
  export function pageWordCount(page: LessonPage): number;         // A-4
  export function chartExamples(lesson: Lesson): { page: number; example: ChartExample }[]; // page is 1-based, in reading order
  export function lessonsInOrder(lessons: readonly Lesson[]): Lesson[];  // A-8
  /** [] when every lesson is valid. Pure; input untouched. Default source: bundled chart + computeTiers(it). */
  export function lessonProblems(lessons: readonly Lesson[], source?: ChartSource): string[];
  /** D-4 rule; [] when no text run states a tier, chart action or hand class. */
  export function freeTextProblems(lesson: Lesson): string[];
  ```
- `src/core/lesson/lessons.ts`: `export const LESSONS: readonly Lesson[] = [HAND_TIERS]`, where `HAND_TIERS` has
  `{ id: 'lesson-1', number: 1, title: 'Hand tiers', pages: [...] }` (A-7 outline). All five `definition`
  references appear in the order Premium, Strong, Playable, Speculative, Trash. It has at least one `tier` example
  and one `action` example.
- `src/ui/Learn.tsx`
  ```ts
  export interface LearnProps { readonly lessons?: readonly Lesson[] } // default LESSONS (A-8)
  export function Learn({ lessons }: LearnProps): JSX.Element;
  ```
  State: `open: { id: string; page: number } | null` (page is 0-based internally), null on mount.
  - List view: `<h1>Learn</h1>` then `<ul className="lesson-list" aria-label="Lessons">` with one `<li><button
    type="button">{number} {title}</button></li>` per `lessonsInOrder(lessons)`.
  - Lesson view: `<h1>{title}</h1>`, `<p className="lesson-position">{page + 1} / {pages.length}</p>`, then one
    `<p>` per paragraph containing `paragraphText(paragraph)` inside `<div className="lesson-page">`. Then
    `<div className="lesson-nav">` with "Previous" when `page > 0` and "Next" when `page < pages.length - 1`, then
    an "All lessons" button. Opening a lesson always starts at page 1.
- `src/ui/routes.ts`: `ROUTES = [{ id: 'learn', label: 'Learn', path: '/learn', order: 1, Screen: Learn },
  { id: 'basic', … unchanged }]`.
- `e2e/layout-sweep.spec.ts`: the appended states (each `open` starts with `page.goto('/')` and clicks the "Learn"
  link):
  - "Learn": then expects `h1` "Learn" and a button "1 Hand tiers".
  - "Hand tiers page 1": then clicks "1 Hand tiers", expects `h1` "Hand tiers", text matching `/^1 \/ [3-6]$/`, a
    "Next" button and no "Previous" button.
  - "Hand tiers page 2": as page 1, then clicks "Next", expects `/^2 \/ [3-6]$/` and both "Previous" and "Next".
  - "Hand tiers last page": as page 1, then clicks "Next" until no "Next" button remains (at most 5 clicks), and
    expects `/^([3-6]) \/ \1$/`, "Previous" and "All lessons".

### Rules and algorithms
- `partText`: a string returns itself. `tier` → `` `${hand} is ${TIER_NAMES[tier]}` ``. `action` →
  `` `${hand} at ${seat}, ${situation}: ${Action}` `` with `Action` = `fold|call|raise` capitalised. `definition` →
  `` `${TIER_NAMES[tier]}: ${TIER_DEFINITIONS[tier]}` ``. (Formats approved by Q-1.) Examples:
  `{kind:'tier', hand:'AKs', tier:'premium'}` → "AKs is Premium". `{kind:'action', seat:'UTG',
  situation:'unopened', hand:'AQs', action:'raise'}` → "AQs at UTG, unopened: Raise".
  `{kind:'definition', tier:'speculative'}` → "Speculative: plays only from late seats or behind limpers".
- `pageWordCount(page)` = the number of `pageText(page).split(/\s+/)` tokens that match `/[\p{L}\p{N}]/u`.
  Examples: `[['For example, ', {tier AKs premium}, '.']]` → 5. `[[{definition premium}]]` → 6 ("Premium:",
  "re-raises", "even", "an", "early", "raise").
- `lessonProblems(lessons, source)`: let `P` = `` `${id} (${number} ${title})` ``, for example
  `lesson-1 (1 Hand tiers)`. For each lesson in input order, push in this order:
  1. If an earlier lesson has the same id: `${P} has the same id as an earlier lesson`.
  2. If an earlier lesson has the same number: `${P} has the same number as an earlier lesson`.
  3. If the number is not an integer from 1 to 7: `${P} has number ${number}; lessons are numbered 1 to 7`.
     Otherwise, if `title !== LESSON_TITLES[number - 1]`: `${P} should be titled "${expected}" (REQ-012.1)`.
  4. If the page count is outside 3..6: `${P} has ${n} pages; a lesson needs 3 to 6`.
  5. For each page p (1-based), if the words are over 120: `${P} page ${p} has ${w} words; a page allows at most 120`.
  6. For each chart example in reading order, with `R` = `tier example ${hand} ${tier}` or
     `action example ${seat} ${situation} ${hand} ${action}`:
     - tier: if `source.tiers.get(hand)` is undefined, then `${P} page ${p}: ${R} does not resolve: Unknown hand class ${hand}`;
       otherwise, if it differs from the stated tier, `${P} page ${p}: ${R} does not match the chart tier ${actual}`.
     - action: `chartCell(source.chart, seat, situation, hand)`. If it throws a RangeError, then
       `${P} page ${p}: ${R} does not resolve: ${error.message}`; otherwise, if `cell.action !== action`,
       `${P} page ${p}: ${R} does not match the chart action ${cell.action}`.
  7. If the lesson has no chart example: `${P} has no chart example`.
  Example: lesson-1 with `{tier AKs premium}` on page 2, checked against a tier table where AKs is strong, gives
  `lesson-1 (1 Hand tiers) page 2: tier example AKs premium does not match the chart tier strong`.
- `freeTextProblems(lesson)`: for each string part on page p, in order, each match of
  `/\b(premium|strong|playable|speculative|trash|fold|folds|folded|folding|call|calls|called|calling|raise|raises|raised|raising)\b/gi`,
  and each whitespace/punctuation-delimited token (split on `/[^A-Za-z0-9]+/`) that is in `HAND_CLASSES`, pushes
  `${P} page ${p}: "${match}" is typed as free text; use a reference`. (Rule approved by Q-2.) Example: the text run
  "Strong hands open." on page 1 gives `lesson-1 (1 Hand tiers) page 1: "Strong" is typed as free text; use a reference`.
- `lessonsInOrder`: `[...lessons].sort((a, b) => a.number - b.number)`.

### Error handling and configuration
- No runtime errors are added. `lessonProblems` and `freeTextProblems` return messages and are called only from tests.
  `partText` cannot throw: it reads only typed constants.
- No settings, storage, network or new dependency.

## 6. Behaviour specification

Fixtures for the pure tests: `ex(page words)` helpers build test lessons. `filler(n)` = n copies of "word " (n
words). `T_AA` = `{kind:'tier', hand:'AA', tier:'premium'}` (3 rendered words). A "valid page" is
`[[filler(117), T_AA]]` (exactly 120 words). The base test lesson is
`{ id: 'lesson-1', number: 1, title: 'Hand tiers', pages: [validPage × k] }`. Screen tests follow
`src/ui/BasicDrill.test.tsx:12-60` (happy-dom, `createRoot` + `act`, one macrotask after each click,
`history.replaceState(null, '', '/')` first).

### SPEC-01: Learn is Home's first entry and opens the Learn screen, which returns to Home
- Verifies: AC#1
- Behaviour: Given `<App />` with the production `ROUTES` and no hash, When Home renders, Then the links in
  `nav[aria-label="Activities"]` are exactly `[['Learn', '#/learn'], ['Basic drill', '#/basic']]` (text, href), in
  that order, and `routeTableErrors(ROUTES)` is `[]`. When the learner clicks "Learn", Then `location.hash` is
  `#/learn`, the only `h1` reads "Learn", a button "1 Hand tiers" is shown, and a "Back to Home" link with href `#/` is shown.
  When the learner clicks "Back to Home", Then `location.hash` is `#/`, the only `h1` reads "LimitFlash", and the
  entries are again Learn and Basic drill. `e2e/smoke.spec.ts` (updated, Q-3) checks the same two entries, and
  nothing else interactive, in the built app.
- Verification: acceptance `src/ui/Learn.test.tsx::Home lists Learn first, before Basic drill, and Learn opens the Learn screen and returns to Home`, acceptance `e2e/smoke.spec.ts::Home's only interactive controls are the registered activity entries`

### SPEC-02: Lesson 1 opens at page 1 with its position, and Next and Previous move between pages
- Verifies: AC#2
- Behaviour: Given the Learn screen with `LESSONS` and `N = LESSONS[0].pages.length`, When it opens, Then the list
  holds exactly one button, "1 Hand tiers". When the learner clicks it, Then the only `h1` reads "Hand tiers", the
  position reads `1 / N`, the page paragraphs' text equals `paragraphText` of page 1's paragraphs, "Next" is shown and
  "Previous" is not. When the learner clicks "Next" N − 1 times, Then after click k the position reads `${k + 1} / N`,
  the shown text equals page k + 1, and on the last page "Next" is gone and "Previous" is shown. When the learner
  clicks "Previous", Then the position reads `${N - 1} / N`. When the learner clicks "All lessons", Then the list
  with "1 Hand tiers" returns, and clicking it again opens at `1 / N`.
- Verification: acceptance `src/ui/Learn.test.tsx::picking 1 Hand tiers shows page 1 with its position and Next and Previous move between pages`

### SPEC-03: The Learn screen lists the lessons in the data in lesson-number order
- Verifies: AC#2
- Behaviour: Given `<Learn lessons={[lesson3, lesson1]} />`, where the test lessons are numbered 3 ("Folded to you")
  and 1 ("Hand tiers") with 3 valid pages each, When it renders, Then the lesson buttons read exactly
  `['1 Hand tiers', '3 Folded to you']`. `lessonsInOrder` does not mutate its input and keeps ties stable.
- Verification: acceptance `src/ui/Learn.test.tsx::the Learn screen lists the lessons in the data in lesson-number order`, unit `src/core/lesson/lesson.test.ts::lessonsInOrder sorts by number without mutating`

### SPEC-04: Lesson 1 states tiers and actions only through structured references
- Verifies: AC#3
- Behaviour: Given `LESSONS`' lesson `lesson-1`, When it is inspected, Then every part is either a string or an
  object whose `kind` is `tier` (with a hand in `HAND_CLASSES` and a tier in `TIERS`), `action` (with seat,
  situation, hand and action), or `definition` (with a tier in `TIERS`), and `freeTextProblems(lesson1)` is `[]`.
  `chartExamples(lesson1)` contains at least one `tier` and one `action` example (A-7). The unit test proves that the
  rule bites. For a test lesson whose page 1 text runs are "Strong hands ", "re-raise ", "with AKs" and
  "folds.", `freeTextProblems` returns exactly four messages, naming "Strong", "raise", "AKs" and "folds" in that order
  (`lesson-1 (1 Hand tiers) page 1: "Strong" is typed as free text; use a reference`, …). For the same words inside
  references, it returns `[]`.
- Verification: acceptance `src/core/lesson/lessons.content.test.ts::lesson 1 states chart actions and tiers only through structured references`, unit `src/core/lesson/lesson.test.ts::freeTextProblems flags tier names, chart actions and hand classes typed as text`

### SPEC-05: Every lesson's examples match the bundled chart and tiers
- Verifies: AC#4
- Behaviour: Given `LESSONS`, When `lessonProblems(LESSONS)` runs with the default source (`FULL_RING_CHART` and
  `computeTiers(FULL_RING_CHART)`), Then it returns `[]`. Also, for every chart example of every lesson,
  `chartCell(FULL_RING_CHART, …).action` equals the stated action, or `tierOf(hand)` equals the stated tier, each
  asserted separately so that a failure names the example.
- Verification: acceptance `src/core/lesson/lessons.content.test.ts::every lesson's chart examples match the bundled chart and tiers`

### SPEC-06: Changing one referenced cell or tier makes the check fail and name lesson, page and reference
- Verifies: AC#5
- Behaviour: Given each action example (lesson L, page p) in `LESSONS`, When a test chart is built from
  `FULL_RING_CHART` with only that cell's action replaced (fold→call, call→raise, raise→fold) and
  `lessonProblems(LESSONS, { chart: testChart, tiers: computeTiers(FULL_RING_CHART) })` runs, Then the result
  contains `${P} page ${p}: action example ${seat} ${situation} ${hand} ${stated} does not match the chart action ${new}`.
  Given each tier example, When a test tier table equals the bundled one except that this hand's tier is the next
  one in `TIERS` (trash→premium), Then the result contains
  `${P} page ${p}: tier example ${hand} ${stated} does not match the chart tier ${new}`. The bundled chart object is
  not mutated (`lessonProblems(LESSONS)` is still `[]` afterwards). With the fixed test lesson (page 2 holds
  `{tier AKs premium}` and `{action UTG unopened AQs raise}`), the tier table has AKs→strong and the chart has UTG
  unopened AQs→fold. Then the result equals exactly
  `['lesson-1 (1 Hand tiers) page 2: tier example AKs premium does not match the chart tier strong',
  'lesson-1 (1 Hand tiers) page 2: action example UTG unopened AQs raise does not match the chart action fold']`.
- Verification: acceptance `src/core/lesson/lessons.content.test.ts::changing one referenced cell or tier makes the content check fail and name the lesson, page and reference`, acceptance `src/core/lesson/lesson.test.ts::lessonProblems names the lesson, page and reference of a mismatched example`

### SPEC-07: Page count, word limit and example rules at their boundaries
- Verifies: AC#6
- Behaviour: Given test lessons built from valid pages, When `lessonProblems([lesson])` runs, Then:
  2 pages → `['lesson-1 (1 Hand tiers) has 2 pages; a lesson needs 3 to 6']`; 7 pages →
  `['lesson-1 (1 Hand tiers) has 7 pages; a lesson needs 3 to 6']`; 3 pages with page 2 at 121 words
  (`[[filler(118), T_AA]]`) → `['lesson-1 (1 Hand tiers) page 2 has 121 words; a page allows at most 120']`;
  3 pages of `[[filler(120)]]` (no example) → `['lesson-1 (1 Hand tiers) has no chart example']`. Also, 3 pages,
  6 pages, and pages of exactly 120 words with exactly one example in the whole lesson (page 1 `[[filler(117), T_AA]]`,
  the others `[[filler(120)]]`) → `[]`.
- Verification: acceptance `src/core/lesson/lesson.test.ts::lessonProblems enforces 3 to 6 pages, at most 120 words a page and at least one chart example`

### SPEC-08: Lesson 1 meets the page, word and example limits
- Verifies: AC#7
- Behaviour: Given `lesson-1` in `LESSONS`, When the content test runs, Then it has 3 to 6 pages,
  `pageWordCount(page) <= 120` for every page (the failure message names the page and its count),
  `chartExamples(lesson1).length >= 1`, its number is 1 and its title is "Hand tiers".
- Verification: acceptance `src/core/lesson/lessons.content.test.ts::lesson 1 Hand tiers has 3 to 6 pages of at most 120 words and at least one chart example`

### SPEC-09: Lesson 1 shows all five tier definitions word for word
- Verifies: AC#8
- Behaviour: Given `lesson-1`, When the text of all its pages is joined, Then it contains each of
  "Premium: re-raises even an early raise", "Strong: opens from under the gun", "Playable: opens from the middle seats",
  "Speculative: plays only from late seats or behind limpers" and "Trash: folds everywhere" (literal strings in the
  test, not read from `TIER_DEFINITIONS`). Given the Learn screen, When the learner opens "1 Hand tiers" and reads
  every page by clicking "Next", Then the page text seen in the DOM, joined, contains the same five literal strings.
- Verification: acceptance `src/core/lesson/lessons.content.test.ts::lesson 1 pages show all five tier definitions word for word`, acceptance `src/ui/Learn.test.tsx::reading lesson 1 page by page shows all five tier definitions word for word`

### SPEC-10: References render to their fixed text and words are counted as rendered
- Verifies: AC#3, AC#6
- Behaviour: Given the parts in section 5 "Rules and algorithms", When `partText` runs, Then it returns "AKs is
  Premium", "AQs at UTG, unopened: Raise" and "Speculative: plays only from late seats or behind limpers", and a
  string part returns itself. `paragraphText([`For example, `, T_AKs, '.'])` = "For example, AKs is Premium.".
  `pageText` joins paragraphs with "\n". `pageWordCount` gives 5 for that paragraph, 6 for `[[{definition premium}]]`,
  0 for `[[' — : ']]`, and 120 for `[[filler(117), T_AA]]`.
- Verification: unit `src/core/lesson/lesson.test.ts::partText renders tier, action and definition references`, unit `src/core/lesson/lesson.test.ts::pageWordCount counts rendered words including examples`

### SPEC-11: The check reports unresolvable references, duplicate lessons and wrong titles
- Verifies: AC#4
- Behaviour: Given test lessons otherwise valid, When `lessonProblems` runs, Then: a tier example with hand "AKx"
  gives `… page 1: tier example AKx premium does not resolve: Unknown hand class AKx`; an action example for spot
  UTG blind-defence gives `… page 1: action example UTG blind-defence AA raise does not resolve: Chart has no spot UTG blind-defence`;
  two lessons with id `lesson-1` give `… has the same id as an earlier lesson` for the second; two with number 1
  give `… has the same number as an earlier lesson`; number 8 gives `… has number 8; lessons are numbered 1 to 7`;
  number 1 titled "Tiers" gives `lesson-1 (1 Tiers) should be titled "Hand tiers" (REQ-012.1)`. The input is not
  mutated (deep-equal before and after).
- Verification: unit `src/core/lesson/lesson.test.ts::lessonProblems reports unresolvable references, duplicate lessons and wrong titles`

### SPEC-12: The Learn screen and lesson pages pass the shared layout sweep
- Verifies: DoD#5, DoD#6, DoD#7, DoD#9, AC#1, AC#2
- Behaviour: Given the four appended states "Learn", "Hand tiers page 1", "Hand tiers page 2" and "Hand tiers last
  page" (section 5), in each of the 6 sweep projects (Chromium and WebKit × 375×667, 390×844, 1280×800), When each
  state opens from Home in the production build, Then all requests go to the app's own origin, axe reports zero
  violations, every visible control ("Back to Home", the lesson button, "Previous", "Next", "All lessons") is at least
  44 × 44 CSS px, and there is no horizontal scroll at 320, 375, 390, 768, 1024, 1280 and 1440 px. The existing
  "Home" state now runs with two entries and still passes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Learn passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Hand tiers page 1 passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Hand tiers page 2 passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Hand tiers last page passes the layout sweep`

### SPEC-13: No new origin is referenced by the new code
- Verifies: DoD#7
- Behaviour: Given the new and changed source files, When they are searched for URLs, Then none contains `http://`
  or `https://`. The sweep's origin check (SPEC-12) covers the runtime.
- Verification: command `! grep -rnE "https?://" src/core/lesson src/ui/Learn.tsx`

### SPEC-14: Lint, typecheck and Prettier pass with zero warnings
- Verifies: DoD#3
- Behaviour: Given the finished change, When the checks run, Then each exits 0 with no warnings. `src/core/lesson/**`
  passes the pure-module lint rule.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-15: All tests pass and coverage holds
- Verifies: DoD#2, DoD#4
- Behaviour: Given the finished change, When `npm test` runs, Then every test passes, including the unchanged
  `src/ui/App.routing.test.tsx`, `src/ui/route-table.test.ts`, `src/ui/Home.activities.test.tsx` and
  `tests/readme.test.ts`. Line coverage stays at least 90% in `src/core/**` and 70% overall; `src/core/lesson/*.ts`
  is at least 95% line-covered. When `npm run e2e` runs, Then every test passes, with 4 more test definitions in the
  sweep and none removed.
- Verification: command `npm test && npm run e2e`

### SPEC-16: README describes the Learn screen and the lesson data and content test
- Verifies: DoD#8
- Behaviour: Given `README.md`, When read, Then a "Lessons" section states the following. Home's first entry, Learn
  (`#/learn`), lists the lessons in number order. A lesson is read page by page with Previous and Next. Lessons are
  data in `src/core/lesson/lessons.ts`, made of pages of text and structured references (tier example, action
  example, tier definition). The content test `src/core/lesson/lessons.content.test.ts` fails when an example
  disagrees with the chart, when a lesson has fewer than 3 or more than 6 pages, when a page has more than 120 words,
  or when a lesson has no chart example.
- Verification: command `grep -qF "## Lessons" README.md && grep -qF "src/core/lesson/lessons.ts" README.md && grep -qF "lessons.content.test.ts" README.md && grep -qF "#/learn" README.md`

### SPEC-17: The user signs off lesson 1's text
- Verifies: DoD#1
- Behaviour: Given the built lesson 1, When the user reads all its pages (shown in full in the story document or
  PR), Then the user's sign-off, or the changes they request, is recorded in the task notes or the PR. Until then,
  DoD#1 stays unchecked (Q-5): the build uses the builder's draft prose, the story document shows the full lesson 1
  text, and the task is not Done until the user signs off.
- Verification: manual the user reads lesson 1 (`npm run dev`, Home → Learn → 1 Hand tiers, every page) and records sign-off in the TASK-3.1 notes or PR

## 7. Edge cases
- Page-count boundaries 2, 3, 6 and 7, and word-count boundaries 120 and 121: SPEC-07.
- A lesson with no chart example (definitions only): SPEC-07. A definition is not an example (D-1).
- A first or last page (no Previous, no Next) and a single step back: SPEC-02, SPEC-12.
- A stale or typo'd reference (unknown hand, a spot that is not in the chart): SPEC-11. A borderline cell stated by its
  alternative counts as a mismatch (A-5); the SPEC-06 mutation covers mismatches in general.
- Lessons out of number order, and duplicate ids or numbers (for when lessons 2–7 are added): SPEC-03, SPEC-11.
- Reopening a lesson after leaving it on a later page starts at page 1: SPEC-02 ("clicking it again opens at 1 / N").
- Browser Back or a reload while reading: returns to Home or the Learn list (A-2). No test, because no state is kept.
- Narrow screens (320 px) with long words: SPEC-12. `#app-root` already has `overflow-wrap: anywhere`
  (`src/ui/app.css:17`).
- Concurrency, storage, interruption, dependency failure and permissions: N/A. Nothing is async, stored or fetched.

## 8. Security considerations
- Trust boundaries: none added. Lesson data is a compile-time constant in the bundle, and it is rendered as React
  text children (no `dangerouslySetInnerHTML`), so no markup injection is possible.
- No authn/authz, secrets, logging, randomness or new dependency.
- Network: no new origin (SPEC-12 at runtime, SPEC-13 in source). The bundle grows by the lesson module and the screen.

## 9. Non-functional
- Every new control is at least 44 × 44 CSS px, and no screen state scrolls horizontally at 320–1440 px (SPEC-12).
- Every control is reachable and works by keyboard (native `<button>`s, REQ-046.3). Text is conveyed as text.
- Test cost: the pure tests run in well under 1 s. SPEC-06 builds one test chart per action example: a shallow copy
  of 52 spots with one `Map` replaced. The e2e sweep adds 4 states × 6 projects, about 20–30 s locally. No slow test.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open http://localhost:5173/limitflash/ → Learn → 1 Hand tiers, and page through with Next and Previous
- New tests (path → SPEC ids):
  - `src/core/lesson/lesson.test.ts` → SPEC-03 (unit), SPEC-04 (unit), SPEC-06 (fixture), SPEC-07, SPEC-10, SPEC-11
  - `src/core/lesson/lessons.content.test.ts` → SPEC-04, SPEC-05, SPEC-06, SPEC-08, SPEC-09
  - `src/ui/Learn.test.tsx` → SPEC-01, SPEC-02, SPEC-03, SPEC-09
  - `e2e/layout-sweep.spec.ts` (4 appended states) → SPEC-12. `e2e/smoke.spec.ts` (updated) → SPEC-01
- Judge's end-to-end scenario: run `npm run lint && npm run typecheck && npm test && npm run e2e`. Open the dev app.
  Check that Home lists Learn above Basic drill, that Learn shows "1 Hand tiers", that the lesson opens at "1 / 4"
  with Next only, that Next and Previous move pages, that the last page has no Next, that "All lessons" returns to
  the list, and that "Back to Home" returns Home. Check that the five definitions appear word for word. Then, in
  `src/core/lesson/lessons.ts`, change one tier example's stated tier and confirm that
  `npx vitest run src/core/lesson/lessons.content.test.ts` fails with a message naming `lesson-1`, the page and the
  example. Revert it. Do the same with a page padded to 121 words, then revert.

## 11. Open questions
None. Resolved:
- Q-1 (auto-accepted, recommended): reference formats as in D-2, Learn screen text and controls as in D-3.
  Flagged for user review: user-visible text.
- Q-2 (auto-accepted, recommended): free-text rule as in D-4.
- Q-3 (auto-accepted, recommended): locked-test edits as in D-6; the orchestrator unlocks before the build.
- Q-4 (auto-accepted, recommended): lesson id `lesson-<number>` (D-5). Flagged for user review: persisted data.
- Q-5 (auto-accepted, recommended): build with draft prose; full lesson 1 text in the story document; DoD#1
  stays unchecked for the user's sign-off (SPEC-17).

## 12. Clarifications log
See `doit/TASK-3.1/qa.md`.
- Q-1 → D-2, D-3 approved ("AKs is Premium", "AQs at UTG, unopened: Raise", "Strong: opens from under the gun";
  list h1 "Learn", "1 Hand tiers", "1 / 4", Previous/Next hidden at the ends, "All lessons").
- Q-2 → D-4 approved (whole-word ban on tier names and fold/call/raise forms, case-insensitive; 169 hand-class
  names, case-sensitive; definitions pass as references).
- Q-3 → D-6 approved: unlock `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`, `src/ui/BasicDrill.test.tsx` with
  reason "TASK-3.1 Q-3"; no assertion removed or loosened. The orchestrator unlocks them before the build.
- Q-4 → D-5 approved (`lesson-<number>`; lesson 1 = `lesson-1`).
- Q-5 → SPEC-17: DoD#1 left unchecked for the user's sign-off; the branch may merge after the judge passes, the
  task stays In Progress until sign-off.
