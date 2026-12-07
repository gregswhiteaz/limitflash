# Spec: TASK-3.5 — See Learn marked "Start here" until I have learned or answered any card

Status: READY (approved 2026-12-07)
Task: TASK-3.5 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-010.4, REQ-010.5 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
While the session holds no answer record (any mode: basic, advanced, focus or lesson) and no lesson tick, Home
marks its Learn entry with the visible text "Start here". The marker is derived on every render from the two
session sources StorageGate already provides: `StoredAnswersContext` (launch load plus each stored answer,
TASK-7.15/7.3) and `LessonTicksContext` (TASK-3.3). There is no flag and nothing new is stored, so any reset
that empties the store and remounts the providers brings the marker back. The Learn link's accessible name
stays "Learn"; the marker is announced as its description (`aria-describedby`), like the lesson tick's
"Completed".

## 2. Scope
- In scope:
  - `src/ui/Home.tsx`: read both contexts; when both are empty, render the marker next to the `learn` entry's
    link and point the link's `aria-describedby` at it.
  - `src/ui/app.css`: Home row layout for the marker (`.home-entries li` row, `.start-here`).
  - `src/ui/App.test.tsx` (not locked; last touched by TASK-5.8 build): update its exact-markup string, because
    `<App />` rendered without StorageGate is a fresh install and now shows the marker (A-2).
  - New unit/acceptance test `src/ui/Home.start-here.test.tsx`; one new e2e journey `e2e/start-here.spec.ts`
    (AC#1 + AC#2 + AC#5).
  - Locked-file edit, additive only: one new `SWEEP_STATES` entry in `e2e/layout-sweep.spec.ts`.
  - README "Screens and the layout sweep" / Home paragraph: one sentence on the marker.
- Not doing (owner in brackets):
  - Reset from Settings and its Home check (REQ-032.2) [TASK-9.12, AC#4 "Learn marked 'Start here'"]. The
    marker needs nothing from it beyond what TASK-9.12 must do anyway: after clearing the store, the session
    providers (`StoredProgressProvider`, `LessonTicksProvider`) must be remounted or emptied, e.g. by reloading
    through StorageGate; then the derivation restores the marker with no code here.
  - "No prompt or block about lessons" guard [TASK-3.9]. Rank on Home [E09], Resume deck [E07].
  - Any change to `StoredProgressProvider`, `LessonTicksProvider`, `StorageGate`, `stored-answers.ts`,
    `routes.ts`, storage modules, the schema, `LessonPractice.tsx`, `deck-run.ts` or `Learn.tsx`.
  - A stored "has started" flag (task Notes forbid it).
  - Any edit to a locked test other than the additive layout-sweep entry. No re-pins are needed (D-2).
  - A second e2e journey, a new npm script, CI job, slow test or dependency.
- Scope budget: files=7, lines=420   (Home.tsx ~+20; app.css ~+15; App.test.tsx ~±3; Home.start-here.test.tsx ~260; e2e/start-here.spec.ts ~55; layout-sweep ~+30; README ~+4)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | "No answer record" means `useContext(StoredAnswersContext).length === 0`; "no lesson tick" means `useContext(LessonTicksContext).ticks.size === 0`. Both are session state: the launch load plus each answer/tick stored since. A tick value that fails `isLessonTick` is already dropped by `lessonTicksFrom` (TASK-3.3 A-4), so it does not hide the marker. An invalid answer record makes the load 'unreadable' (`src/storage/app-storage.ts:58-72`), so Home is not shown at all | yes | Same sources Learn and the decks read; no extra store read on Home; updates without a reload | Query the store on each Home mount (async, flashes, duplicates the providers) |
| A-2 | Outside StorageGate (tests, the `homeFixtureHtml` sweep fixture, `renderToStaticMarkup(<App />)`) the context defaults are "no answers, no ticks", so the marker shows. That is a fresh install | yes | The defaults already mean "nothing stored" (`src/ui/stored-answers.ts:4-5`, `src/ui/lesson-ticks.tsx:11-15`) | Hide the marker without a provider (would need a new "provider present" signal) |
| A-3 | When storage is unavailable (in-memory fallback, "Progress won't be saved"), the marker follows the session: it shows at launch, goes once a card is answered, and returns on the next launch because nothing was kept | yes | Matches "won't be saved"; no special case in code | Hide the marker whenever storage is unavailable |
| A-4 | When a drill answer's save fails, `recordAnswer` is not called (`src/ui/deck-run.ts:100-111`) and the marker stays. A failed lesson-answer save likewise (`src/ui/LessonPractice.tsx:79-84`) | yes | "Both facts are read from the on-device store": an unsaved answer is not in it | Hide on any answer attempt |
| A-5 | The marker attaches to the entry whose `id === 'learn'`. If the routes have no `learn` entry (test subsets), no marker is rendered | yes | The marker is about Learn only (REQ-010.4) | Attach to the first entry |
| A-6 | Lesson practice saves run in the background (`src/ui/LessonPractice.tsx:75-84`). If the learner taps Back to Home before the first lesson answer's save resolves, Home may show the marker for a few ms until `recordAnswer` lands and Home re-renders. Tests wait with `vi.waitFor` / Playwright auto-wait | yes | No behaviour change to the practice; the window is a single IndexedDB put | Make the practice wait for the save before showing feedback |

## 3. Current system
- Stack: React 19 + Vite + TypeScript; `npm test` = `vitest run --coverage` (`package.json`); happy-dom per file
  via `// @vitest-environment happy-dom`; fake-indexeddb for real-store tests. Playwright runs every spec at
  375×667 in Chromium and WebKit; `smoke.spec.ts` and `layout-sweep.spec.ts` also at 390×844 and 1280×800
  (`playwright.config.ts:3-33`). The sweep checks widths `[320, 375, 390, 768, 1024, 1280, 1440]`
  (`e2e/support/layout.ts:3`), axe, 44 px targets and same-origin requests for each `SWEEP_STATES` entry
  (`e2e/layout-sweep.spec.ts:1029-1046`).
- Home: `src/ui/Home.tsx:4-21` renders `<h1>LimitFlash</h1>` and `nav[aria-label="Activities"] > ul.home-entries
  > li > a` per route, link text = `entry.label`. It reads no context today. `App` renders Home for any hash
  without a route (`src/ui/App.tsx:31-35`). `main.tsx` wraps `<App />` in `<StorageGate>`.
- Session sources (both mounted by StorageGate in the 'loaded' and 'unavailable' branches,
  `src/ui/StorageGate.tsx:53-77`; nothing is rendered while 'unreadable'/'confirm'):
  - `StoredProgressProvider` (`src/ui/stored-progress.tsx:25-57`) holds `answers` and provides them through
    `StoredAnswersContext` (`:53`); `recordAnswer` appends each stored record (`:42-47`).
  - Deck drills call `recordAnswer` after `store.addAnswer` resolves and before the feedback shows
    (`src/ui/deck-run.ts:98-104`). Lesson practice calls it after `storeAnswer` resolves (`src/ui/LessonPractice.tsx:77-84`),
    for every card, not only the 5th (TASK-7.3 A-6).
  - `LessonTicksProvider` (`src/ui/lesson-ticks.tsx:18-34`) holds valid ticks loaded at launch plus each `add`.
- Reset paths today: the unreadable-load Reset (`StorageGate.tsx:98-127`, `app-storage.ts:140-151`) clears the
  store and reloads, which remounts both providers with empty progress. Settings reset is TASK-9.12.
- Tick UI precedent (TASK-3.3 D-3): `src/ui/Learn.tsx:52-83` — sibling `<span id=… class="lesson-tick">` after the
  button in the same `<li>`, `aria-describedby` on the button, CSS `.lesson-list li` flex row (`app.css:230-251`).
- Home CSS: `.home-entries` column flex, gap 12; `.home-entries a` flex, width 100%, min-height 44, padding
  8/16, 1 px border, radius 8 (`src/ui/app.css:20-38`). `#app-root` max-width 640, padding 16 (`:13-18`).
- **Tests that read Home link text** (all compare `a.textContent` or Playwright `toHaveText` / role names, so a
  marker *outside* the `<a>` leaves them passing unchanged):
  - `src/ui/App.routing.test.tsx:58,62,79` (locked TASK-2.1)
  - `src/ui/Home.activities.test.tsx:59,71-78,82,111` (locked TASK-2.9) — also asserts Home text does not
    contain any absent label; "Start here" contains none of the seven labels.
  - `src/ui/AdvancedDrill.test.tsx:66-70,92-101` (locked TASK-5.8; `renderToStaticMarkup(<Home …/>)`)
  - `src/ui/Learn.test.tsx:55-58,68-72,88` (locked TASK-3.1)
  - `src/ui/StorageGate.test.tsx:201-207` (locked TASK-2.7; `toContain('Basic drill')`)
  - `e2e/smoke.spec.ts:41-49` (locked TASK-1.1, 2.2, 3.1, 4.1, 5.8): Home has exactly 3 interactive controls
    (`:is(button, a[href], input, select, textarea, [role=button], [tabindex])`) and links `toHaveText(['Learn',
    'Basic drill', 'Advanced drill'])`. The marker must not be focusable or have `tabindex`.
  - `e2e/layout-sweep.spec.ts:471-488` "Home with seven stub activities" `toHaveText([...7 labels])`.
  - Every e2e `getByRole('link', { name: 'Learn' })` (role name, unaffected by a description).
  - `src/ui/App.test.tsx:5-9` (NOT locked) compares the full static markup — it changes (A-2, §5).
- Layout sweep owners (`locked_tests` containing `e2e/layout-sweep.spec.ts` in `doit/*/state.json`): TASK-2.1,
  2.7, 2.9, 3.1, 3.3, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/stored-answers.ts` `StoredAnswersContext` → the answer-records source.
  - `src/ui/lesson-ticks.tsx` `LessonTicksContext` → the ticks source.
  - `src/ui/Learn.tsx:52-83` + `src/ui/app.css:230-251` → the sibling-span + `aria-describedby` pattern and the
    flex-row CSS.
  - `src/ui/Learn.ticks.test.tsx:26-62,205-215` → mount/settle/click helpers and seeding fake-indexeddb with
    `openProgressStore(factory).putEntry('lessonTicks', …)` behind `createAppStorage`.
  - `src/ui/StorageGate.test.tsx:350-372` → `openProgressStore(undefined)` gives the 'unavailable' path;
    `:210-219` (`unreadableDb`: valid records plus `{ bad: true }` in `answers`) → the unreadable load + Reset path; the load logs `console.error('Progress could not be loaded', …)`, so SPEC-08 spies on `console.error`.
  - `src/core/record/answer-record.ts:100` `buildAnswerRecord` and `:11` `RECORD_MODES` → valid seeded records for each mode (SPEC-06).
  - `e2e/deck-storage.spec.ts:36-58` → close the page and reopen in the same context as the "relaunch".
  - `e2e/layout-sweep.spec.ts:528-560` ("Learn, lesson 1 completed" `check`) → grayscale + in-item text check.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Derive `startHere = answers.length === 0 && ticks.size === 0` in Home from the two session contexts on each render | A stored flag; an async store query in Home | Task Notes; reset restores it with no code; Home re-renders when either provider changes | no | n/a (task Notes) |
| D-2 | Marker text, placement and accessibility: text "Start here" (REQ-010.4 wording). In the Learn `<li>`, after the `<a>`, a non-focusable `<span id="home-start-here" class="start-here">Start here</span>`; the link gets `aria-describedby="home-start-here"` while the marker shows and no `aria-describedby` otherwise. CSS: `.home-entries li { display:flex; align-items:center; gap:12px }`, `.home-entries a { flex:1 1 auto; min-width:0 }`, `.start-here { flex:none; font-weight:600 }`. Screen readers announce the link as "Learn, link, Start here" (VoiceOver reads the description after the name; NVDA "Learn link Start here"); in browse mode "Start here" is also read once as the next text, as with "Completed" on Learn. Approved by Q-1 (auto-accepted, recommended) | (b), (c), (d) in the marker | (a) is the shipped "Completed" pattern, keeps the accessible name "Learn" and every locked test unchanged, and needs no overlay. Cost: the Learn box is ~90 px narrower than the other entries | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-3 | One e2e journey: fresh context → Home shows the marker → Basic drill → answer one card with `press('Enter')` → Back to Home → no marker → close page, reopen in the same context → still no marker | `launchPersistentContext` browser restart (as `e2e/lesson-tick.spec.ts`) | AC#5 says "app closed and launched again"; the page close/reopen in the same context is the TASK-7.15 precedent (`e2e/deck-storage.spec.ts:51-58`), cheaper, and IndexedDB persists across it | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/Home.tsx` — modify: read `StoredAnswersContext` and `LessonTicksContext`; render the marker (D-2).
- `src/ui/app.css` — modify: `.home-entries li` row, `.home-entries a` flex sizing, `.start-here`.
- `src/ui/App.test.tsx` — modify: expected markup includes the marker on the Learn item.
- `src/ui/Home.start-here.test.tsx` — create: SPEC-02 … SPEC-08 (acceptance).
- `e2e/start-here.spec.ts` — create: SPEC-01 (acceptance; the one e2e journey).
- `e2e/layout-sweep.spec.ts` — modify (locked; additive): SPEC-09.
- `README.md` — modify: SPEC-10.

### Locked files
`e2e/layout-sweep.spec.ts` is locked by TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5
and 6.6. The orchestrator runs `doit.py unlock` under each owner before the build. The edit is additive: one new
`SWEEP_STATES` entry placed directly after the existing `'Home'` entry; no existing line changes. No other locked
file is edited, and with D-2 (a) or (b) none needs a re-pin.

### Components, interfaces and data
`src/ui/Home.tsx` (signature unchanged):
```tsx
export function Home({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element
```
- `const answers = useContext(StoredAnswersContext); const { ticks } = useContext(LessonTicksContext);`
- `const startHere = answers.length === 0 && ticks.size === 0;`
- Per entry: `const marked = startHere && entry.id === 'learn';`
  `<li key={entry.id}><a href={hrefFor(entry)} aria-describedby={marked ? START_HERE_ID : undefined}>{entry.label}</a>{marked && <span id={START_HERE_ID} className="start-here">Start here</span>}</li>`
  with `const START_HERE_ID = 'home-start-here'` (module constant, not exported).
- The span has no `tabindex`, role or event handler. No other Home markup changes.

`src/ui/App.test.tsx`: the Learn item in the expected string becomes
`<li><a href="#/learn" aria-describedby="home-start-here">Learn</a><span id="home-start-here" class="start-here">Start here</span></li>`; the rest of the string is unchanged.

No data, storage or interface changes.

### Rules and algorithms
| Session answers | Session ticks | Marker |
|---|---|---|
| 0 | 0 | shown |
| ≥ 1 (any mode, incl. lesson) | any | hidden |
| 0 | ≥ 1 | hidden |

Examples: fresh install → shown. One Basic deck card answered and stored → hidden at once on Home and after
relaunch. One lesson 1 practice card answered, lesson not finished → hidden (answer record, no tick). A tick
stored with no answers → hidden. Unreadable load → Reset → Home → shown.

### Error handling and configuration
No new errors, logs or settings. Storage failures follow A-3/A-4. Fit: at 320 px the content box is 288 px;
"Start here" at 16 px system-ui is ~80 px, plus the 12 px gap, leaving ~196 px for the Learn link ("Learn" ~45 px
plus 32 px padding). No wrap or overflow at 320/375; the link keeps `min-height: 44px`.

## 6. Behaviour specification

### SPEC-01: Fresh install shows the marker; one Basic answer removes it, also after relaunch (e2e)
- Verifies: AC#1, AC#2, AC#5
- Behaviour: Given a fresh browser context, When Home opens, Then the text "Start here" (exact) is visible in the
  Activities `listitem` that holds the link named "Learn", the link's accessible name is exactly "Learn" and its
  accessible description is "Start here". When the learner opens "Basic drill", presses Enter on the "Premium"
  answer, sees the feedback `status`, and follows "Back to Home", Then "Start here" has count 0 and the Learn link's
  accessible description is "". When that page is closed and a new page in the same context opens Home, Then
  "Start here" still has count 0. Requests stay on the app origin.
- Verification: acceptance `e2e/start-here.spec.ts::fresh install marks Learn Start here until one Basic card is answered, also after relaunch`

### SPEC-02: Fresh install inside StorageGate shows the marker with an unchanged link name
- Verifies: AC#1, DoD#1
- Behaviour: Given an empty fake-indexeddb behind `createAppStorage(openProgressStore(factory))`, When
  `<StorageGate><App/></StorageGate>` settles on Home, Then exactly one `.start-here` element exists, its
  `textContent` is "Start here", it is inside the `li` whose `a` has `href="#/learn"`, it is not inside any `a`,
  that link's `textContent` is "Learn" and its `aria-describedby` equals the marker's `id`; no other link has
  `aria-describedby`.
- Verification: acceptance `src/ui/Home.start-here.test.tsx::a fresh install marks Learn Start here, described by the link`

### SPEC-03: One Basic deck answer in-session removes the marker
- Verifies: AC#2
- Behaviour: Given the SPEC-02 fresh install, When the learner clicks "Basic drill", clicks "Premium", waits for
  the feedback, and clicks "Back to Home", Then no `.start-here` exists, no Activities link has
  `aria-describedby`, and the store holds exactly 1 answer record with `mode === 'basic'`.
- Verification: acceptance `src/ui/Home.start-here.test.tsx::one Basic deck answer removes Start here on return to Home`

### SPEC-04: One lesson practice answer, lesson not completed, removes the marker
- Verifies: AC#3
- Behaviour: Given the SPEC-02 fresh install, with the `learn` route's Screen replaced by `<Learn store={storage.current()} seed={7} />`, When the learner opens Learn → "1 Hand tiers" → Next until "Start practice" → "Start practice", answers card 1 / 5 with any tier, and clicks "Back to Home" without Continue, Then (`vi.waitFor`) no `.start-here` exists; the store holds exactly 1 answer record with `mode === 'lesson'` and `lessonTicks` is empty.
- Verification: acceptance `src/ui/Home.start-here.test.tsx::one lesson practice answer removes Start here before the lesson is completed`

### SPEC-05: A stored tick with no answers hides the marker at launch
- Verifies: AC#4
- Behaviour: Given fake-indexeddb seeded with `lessonTicks` `'lesson-1' → { lessonId: 'lesson-1', completedAt: 1765000000000 }` and no answers, When StorageGate + App settles on Home, Then no `.start-here` exists. And given instead only an invalid tick value (`'lesson-1' → true`), Then the marker is shown (A-1).
- Verification: acceptance `src/ui/Home.start-here.test.tsx::a stored lesson tick without answers hides Start here; an invalid tick does not`

### SPEC-06: A stored answer of any mode hides the marker at launch
- Verifies: AC#5, DoD#1
- Behaviour: Given, for each mode in `basic`, `advanced`, `focus`, `lesson` separately, a fresh fake-indexeddb
  seeded with exactly one valid answer record of that mode and no ticks, When StorageGate + App settles on Home,
  Then no `.start-here` exists (message names the mode).
- Verification: acceptance `src/ui/Home.start-here.test.tsx::one stored answer record of any mode hides Start here at launch`

### SPEC-07: Unavailable storage follows the session
- Verifies: DoD#1
- Behaviour: Given `createAppStorage(openProgressStore(undefined))` (IndexedDB missing → in-memory store and the
  "won't be saved" notice), When Home shows, Then the marker is shown; When one Basic deck card is answered and
  the learner returns Home, Then the marker is gone; When a new StorageGate is mounted over a new
  `createAppStorage(openProgressStore(undefined))` (a relaunch), Then the marker is shown again.
- Verification: acceptance `src/ui/Home.start-here.test.tsx::with storage unavailable Start here follows the session and returns on relaunch`

### SPEC-08: A reset of an unreadable store brings the marker back
- Verifies: DoD#1
- Behaviour: Given fake-indexeddb holding one valid answer record and one invalid answer record (load is
  'unreadable'), When the learner clicks "Reset" then the confirmation's "Reset", Then Home shows and the marker is
  shown (derivation after reset; Settings reset is TASK-9.12).
- Verification: acceptance `src/ui/Home.start-here.test.tsx::resetting unreadable progress brings Start here back`

### SPEC-09: Home with the marker passes the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the new `SWEEP_STATES` entry `"Home, Start here"` whose `open` goes to `/` and waits for the
  h1 "LimitFlash" and `getByText('Start here', { exact: true })` visible, When the sweep runs, Then axe reports 0
  violations, every control is ≥ 44 × 44 px, there is no horizontal scroll at 320–1440 px, and only the app origin
  is requested; its `check` applies `html { filter: grayscale(1) }` and asserts the marker is visible inside the
  `listitem` that has the link named "Learn", the link has accessible description "Start here", and
  `expectInView(page, 'nav[aria-label="Activities"] a', name)` passes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Home, Start here passes the layout sweep`

### SPEC-10: Quality gates and docs
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: Given the change, When the gates run, Then lint (eslint 0 warnings + prettier check) and typecheck
  pass, `npm test` passes with coverage thresholds (≥ 90 % `src/core/**`, ≥ 70 % overall) unchanged, and README's
  Home paragraph states that Learn is marked "Start here" until any card is answered or any lesson is completed.
- Verification: command `npm run lint && npm run typecheck && npm test && grep -q 'Start here' README.md`

## 7. Edge cases
- Empty: fresh install — SPEC-01, SPEC-02.
- Boundary: exactly one answer (SPEC-03, SPEC-04); tick but no answers (SPEC-05); each mode (SPEC-06).
- Invalid stored data: invalid tick ignored (SPEC-05); invalid answer → unreadable → Reset (SPEC-08).
- Dependency failure: storage unavailable (SPEC-07); a failed answer save keeps the marker (A-4) — no test,
  existing save-failure paths are covered by TASK-7.15/3.2 tests and nothing here changes them.
- Interruption: leaving lesson practice mid-way (SPEC-04); closing the app (SPEC-01).
- No `learn` route (A-5): covered by the locked `Home.activities.test.tsx` subset loop, which must keep passing.
- Concurrency/duplicates: N/A — single tab; the marker is a pure function of session state.

## 8. Security considerations
No new trust boundary, input, storage, secret, dependency, network request or randomness. Text is a constant.
N/A beyond REQ-049.1 (checked by SPEC-01 and SPEC-09 origin checks).

## 9. Non-functional
- No extra storage reads: Home reads two in-memory contexts (O(1)).
- Accessibility: axe 0 violations; Learn link accessible name unchanged ("Learn"); marker is text, not colour
  alone (SPEC-09 grayscale check).
- Fit: no horizontal scroll at 320/375/390/768/1024/1280/1440 (SPEC-09).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview` then open the app on a fresh profile: Home shows "Start here" next to Learn; answer one Basic drill card, go Back to Home: the marker is gone, also after reloading.
- New tests (path → SPEC ids):
  - `src/ui/Home.start-here.test.tsx` → SPEC-02 … SPEC-08 (acceptance; happy-dom + fake-indexeddb; real-store
    tests end with a bare `}, 30_000);` as in `Learn.ticks.test.tsx`).
  - `e2e/start-here.spec.ts` → SPEC-01 (acceptance; the only new journey; answers with `press('Enter')`).
  - `e2e/layout-sweep.spec.ts` → SPEC-09 (additive entry).
  - `src/ui/App.test.tsx` → updated expected markup (unit).
  - `npm run e2e` runs the new journey and sweep entry; nothing is added to the slow groups.
- Judge's end-to-end scenario: fresh browser profile → Home shows "Start here" beside Learn and a screen reader
  reads "Learn, link, Start here" → Basic drill → answer one card → Back to Home: no marker → reload: no marker.
  Separately on a fresh profile: Learn → lesson 1 → Start practice → answer card 1 → Back to Home: no marker.

## 11. Open questions
- Q-1 in D-2 (marker placement and look). Recommended (a).

## 12. Clarifications log
See `doit/TASK-3.5/qa.md`.
