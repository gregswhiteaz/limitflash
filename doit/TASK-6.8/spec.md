# Spec: TASK-6.8 — See Time's up and the chart answer when a card times out

Status: READY (approved 2026-12-08)
Task: TASK-6.8 · Parent/epic: TASK-6 · Requirements: REQ-008 (REQ-008.2) · Dream: limit-flash

## 1. Summary
A timed-out card is already graded and recorded (TASK-1.9: answer "Time-out", Wrong, not Major,
`src/core/record/answer-record.ts:133-153`), but no feedback view can show it: `BasicCardView` and
`AdvancedFeedback` only accept a real pick. This story lets both views take the time-out and show "Time's up" in
place of the learner's answer, the grade "Wrong" (never "Major"), the chart answer, the reason and the grid.
**No countdown exists yet** (no timer code in `src/`; TASK-10.4 builds it), so tests drive the time-out through
the grading entry point (`buildAnswerRecord` with `answer: null`) and render the views directly.

## 2. Scope
- In scope: time-out feedback in `BasicCardView` and `AdvancedFeedback`/`AdvancedCardView`; one shared time-out
  grade constant; README paragraph.
- Not doing: the countdown, its Settings value, or any trigger that times a card out (TASK-10.3, TASK-10.4,
  TASK-10.5); wiring a time-out into `useDeckRun`/the deck and stream components (TASK-10.4 does that when it has
  a trigger, A-1); lesson practice (never timed, REQ-034.4); any change to the answer record or storage format;
  any change to the deck summary (already shows "Time-out", `src/core/deck/deck-summary.ts:88`); a new e2e.
- Scope budget: files=6, lines=200

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The views accept `TIME_OUT_ANSWER` as `pick`; no drill/deck code calls it yet. TASK-10.4 passes `TIME_OUT_ANSWER` through `run.answer` when its countdown hits zero. | yes | Nothing can trigger a time-out before TASK-10.4; a wired-but-unreachable path would be dead code. | Widen `useDeckRun`'s `P` and add a `timeOut()` now. |
| A-2 | On a time-out the Advanced answer buttons stay visible, disabled as after any answer, with none pressed. | yes | Same as the answered state (`AdvancedDrill.tsx:113-114`); keeps the layout identical. | Hide the buttons. |

## 3. Current system
- No timer: `grep -riE "countdown|time's up" src` finds nothing; the only `setTimeout`s are the tap guards
  (`src/ui/Feedback.tsx:95`, `src/ui/tap-guard.ts:17`) and `src/ui/deck-view.tsx:71`. TASK-10.3/10.4/10.5 are To Do.
- Time-out grading: `buildAnswerRecord` with `answer: null` → `{ grade: 'wrong', major: false }`, answer
  `'Time-out'`, `timedOut: true` (`src/core/record/answer-record.ts:133-135,149,153`); tested at
  `src/core/record/answer-record.test.ts:132`. `TIME_OUT_ANSWER` at `answer-record.ts:14`.
- Basic feedback: `BasicCardView` computes `gradeBasic(card.hand, pick)` and lines "Your pick" / "Hand's tier",
  reason `basicReason`, then `TierGrid` (`src/ui/BasicDrill.tsx:213-224`).
- Advanced feedback: `AdvancedFeedback` lines "Your answer" / "Chart" (`chartAnswerText`, includes "also OK"),
  `layout="row"`, reason `advancedReason`, then `ChartGrid` (`src/ui/AdvancedDrill.tsx:142-166`).
  `AdvancedCardView` marks `aria-pressed` from `pick` (`AdvancedDrill.tsx:64,113`).
- Grade text: `gradeText(grade)` in `Feedback` (`src/ui/Feedback.tsx:137`) — "Wrong" for `{wrong, major:false}`.
- Feedback lines are each a full-width row (`src/ui/app.css:290-300,333-336`), so a longer value does not add a line.
- Tests: Vitest + happy-dom, `createRoot` + `act` pattern (`src/ui/AdvancedDrill.compare.test.tsx:1-40`).
- Existing code to reuse:
  - `src/core/record/answer-record.ts` → `buildAnswerRecord`, `TIME_OUT_ANSWER` (the grading entry point).
  - `src/ui/Feedback.tsx` → `Feedback`, `TAP_GUARD_MS` (unchanged).
  - `src/core/answer/answer.ts:55` → `chartAnswerText`; `src/core/tier/tier.ts:10` → `TIER_NAMES`, `tierOf`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | "Time's up" is shown as the value of the existing learner-answer line ("Your pick" / "Your answer"). | See Q-1 | Zero added height; fit margins unchanged. | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | `TIME_OUT_GRADE: Grade = { grade: 'wrong', major: false }` exported from `answer-record.ts` and used by `buildAnswerRecord` and both views. | Inline literals | One source for REQ-008's grade. | no | n/a |
| D-3 | Layout sweep / axe / 44 px coverage of the timed-out state is registered by TASK-10.4. | See Q-2 | No route can reach the state until a timer exists. | yes | Approved by Q-2 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/record/answer-record.ts` — export `TIME_OUT_GRADE`; use it at line 135.
- `src/ui/Feedback.tsx` — export `TIME_UP_TEXT = "Time's up"`.
- `src/ui/BasicDrill.tsx` — `BasicCardViewProps.pick?: Tier | typeof TIME_OUT_ANSWER`; time-out branch.
- `src/ui/AdvancedDrill.tsx` — `AdvancedCardViewProps.pick` and `AdvancedFeedbackProps.pick` widened to
  `Answer | typeof TIME_OUT_ANSWER`; time-out branch.
- `src/ui/time-out-feedback.acceptance.test.tsx` — new (SPEC-01..04).
- `README.md` — one paragraph in the feedback section.

### Components, interfaces and data
- `BasicCardView` with `pick === TIME_OUT_ANSWER`: grade `TIME_OUT_GRADE`; lines
  `[{ 'Your pick', TIME_UP_TEXT }, { "Hand's tier", TIER_NAMES[tierOf(hand)] }]`; reason and `TierGrid` unchanged.
- `AdvancedFeedback` with `pick === TIME_OUT_ANSWER`: lines `[{ 'Your answer', TIME_UP_TEXT }, { 'Chart',
  chartAnswerText(spot, cell) }]`; `grade` prop as passed (the caller passes `record`'s grade or `TIME_OUT_GRADE`).
- `AdvancedCardView` with the time-out: `answered` true, every button `aria-pressed="false"`, `aria-disabled`.
- No data format change: the record is unchanged (`isAnswerRecord` already accepts `'Time-out'`, line 195).

### Rules and algorithms
- AA UTG unopened → chart "Raise". Basic: the test uses the first `HAND_CLASSES` entry with
  `tierOf(h) === 'strong'` → "Strong".

### Error handling and configuration
- None new. Continue rules unchanged (`Feedback` untouched).

## 6. Behaviour specification

### SPEC-01: Advanced AA UTG unopened timed out
- Verifies: AC#1, DoD#1
- Behaviour: Given the record `buildAnswerRecord({ mode:'advanced', hand:'AA', spot:{UTG, unopened}, answer:null, … })`,
  When `AdvancedCardView` and `AdvancedFeedback` render with `pick=TIME_OUT_ANSWER` and `grade` = the record's
  grade/major, Then the status reads exactly "Wrong" (no "Major"), the "Your answer" line reads "Time's up", the
  "Chart" line reads "Raise", the reason equals `advancedReason(...)`, the chart grid renders, and no answer
  button has `aria-pressed="true"`.
- Verification: acceptance `src/ui/time-out-feedback.acceptance.test.tsx::Advanced AA in UTG unopened that times out shows Time's up, Wrong and Raise`

### SPEC-02: Basic Strong hand timed out
- Verifies: AC#2, DoD#1
- Behaviour: Given a Basic card whose hand's tier is Strong and its `buildAnswerRecord({ answer:null, spot:null, … })`
  record (grade wrong, major false), When `BasicCardView` renders with `pick=TIME_OUT_ANSWER`, Then the status reads
  exactly "Wrong", "Your pick" reads "Time's up", "Hand's tier" reads "Strong", the reason equals
  `basicReason(hand)` and the tier grid renders.
- Verification: acceptance `src/ui/time-out-feedback.acceptance.test.tsx::Basic Strong card that times out shows Time's up, Wrong and Strong`

### SPEC-03: Continue unchanged after a time-out
- Verifies: AC#1, AC#2
- Behaviour: Given a timed-out Basic or Advanced feedback, When Enter is pressed, Then `onContinue` is called once;
  and a click before `TAP_GUARD_MS` (fake timers, advanced 499 ms) does not continue, while a click after 500 ms does.
- Verification: unit `src/ui/time-out-feedback.acceptance.test.tsx::time-out feedback keeps the Continue rules`

### SPEC-04: Also-OK alternative shown on a time-out
- Verifies: AC#1
- Behaviour: Given a timed-out Advanced card whose cell has an alternative, When the feedback shows, Then "Chart"
  reads `chartAnswerText(spot, cell)` including "(… also OK)" and the grade is still "Wrong".
- Verification: unit `src/ui/time-out-feedback.acceptance.test.tsx::time-out shows the also-OK alternative`

### SPEC-05: Quality gates
- Verifies: DoD#2, DoD#3, DoD#6
- Behaviour: Lint, typecheck and Prettier pass with zero warnings; coverage thresholds hold; the privacy tests
  find no new origin.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-06: Sweep, axe and target size for the timed-out state
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Per Q-2 (recommended): no new control is added (Continue and answer buttons are the existing ones,
  already swept at "Basic drill graded" / Advanced graded states) and the timed-out feedback adds no line, so its
  height equals the graded state's; the timed-out sweep entry (Basic and Advanced, `drillCard: true`, ≤659 px) is
  registered by TASK-10.4. This story's check: the timed-out and graded feedbacks render the same element
  structure (same `dt` count, same buttons).
- Verification: unit `src/ui/time-out-feedback.acceptance.test.tsx::time-out feedback has the graded structure`

### SPEC-07: README
- Verifies: DoD#7
- Behaviour: README's feedback section states that a timed-out card shows "Time's up" as the answer, "Wrong"
  without "Major", and the chart answer or tier.
- Verification: command `grep -n "Time's up" README.md`

## 7. Edge cases
- Major on time-out: never; asserted in SPEC-01/02 (status text exactly "Wrong").
- Also-OK cell: SPEC-04. Limpers spot (no Fold/Call buttons): same branch, no special case.
- Retry card / level unlock notice on a time-out: unchanged code paths (notices come from stored answers) — N/A here.
- Interruption, concurrency, storage failure: N/A, no new I/O.

## 8. Security considerations
N/A: no input, storage, network, dependency or randomness change. Persisted format unchanged.

## 9. Non-functional
- Fit 375×667: recommended Q-1 adds no line (lines are full-width rows, `app.css:333-336`), so tallest Advanced
  stays 643/667 and Basic 626/667 locally; CI Linux fonts add 15–31 px — Advanced already near the 659 line, so
  Q-1 option B/C (an added line) would need its own sweep fit check and likely overflow.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — a time-out cannot be triggered in the app until TASK-10.4's countdown exists
- New tests: `src/ui/time-out-feedback.acceptance.test.tsx` → SPEC-01, 02, 03, 04, 06. Fake timers
  (`vi.useFakeTimers`) for the tap guard. No e2e. Judge: run `npx vitest run src/ui/time-out-feedback`.

## 11. Open questions
None — Q-1, Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-6.8/qa.md`.
