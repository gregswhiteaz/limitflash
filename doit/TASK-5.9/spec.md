# Spec: TASK-5.9 — Show the action before me on the table and as one line of text

Status: READY (approved 2026-12-06)
Task: TASK-5.9 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-016.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Advanced card gains the action before the learner. Every entry of the card's prior-action list
(`DealtAdvancedCard.prior`, TASK-5.8's `{seat, kind}` model) is drawn as a marker on its seat in the table diagram
(fold, limp, complete, call, raise, re-raise), and the same list is rendered as one line of text below the diagram,
e.g. "MP limps, HJ limps. You're on the CO." or "Folded to you. You're on the BTN.". The wording comes from a new pure
function `actionLine`, and both the markers and the line are drawn from the one `card.prior` list, so they can't
disagree. The ACs run on prior-action fixtures for all 8 situations; the app itself still deals only unopened cards
(TASK-5.2–5.5 add the others).

## 2. Scope
- In scope:
  - `src/core/prior-action/action-line.ts` (pure): `actionLine(prior, learner)` → the one line of text (section 5).
  - `src/ui/TableDiagram.tsx`: a required `prior` prop; one action marker per prior action on its seat.
  - `src/ui/AdvancedDrill.tsx`: `AdvancedCardView` passes `card.prior` to the diagram and renders the action line
    below it.
  - `src/ui/advanced-fixtures.ts` (test-only): `ACTION_FIXTURES`, nine fixture cards covering all 8 situations (A-1).
  - `src/ui/app.css`: `.seat-action` and `.action-line` rules.
  - Tests: unit tests for `actionLine`; acceptance DOM tests for AC#1–#7; one e2e journey (REQ-016's fit criterion:
    a limpers card whose markers and text agree, in Chromium and WebKit).
  - README: the Advanced drill paragraph mentions the markers and the line.
- Not doing:
  - Generating limpers, raise, raise-and-calls, re-raise, re-raise-not-mine or blind-defence prior actions in the
    deal (TASK-5.2–5.5). `priorActionFor`, `dealAdvancedCard`, `UNOPENED_SPOTS` and `ADVANCED_FIXTURES` stay as
    they are.
  - Answer buttons, grading, feedback, next card (TASK-5.10 and later).
  - Changes to `classifyPriorAction`, `PriorAction`, `SeatAction`, `ActionKind`, `toClassifierActions`, `seatSlot`,
    the seat geometry, the dealer button, the blind chips or the "Your seat" label.
  - Bet sizes, pot size, chips moved in front of seats, colours or a palette (TASK-2.15), animation.
  - Edits to any locked test: `src/ui/AdvancedDrill.test.tsx`, `e2e/advanced-card.spec.ts`, `src/ui/TableDiagram.test.ts`,
    `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts` stay byte-identical (A-3).
  - CI, Playwright config, npm scripts, new dependencies, slow tests.
- Scope budget: files=9, lines=420   (action-line ~35 + test ~70; TableDiagram ~20; AdvancedDrill ~5; advanced-fixtures ~70; app.css ~15; AdvancedDrill.actions.test ~150; e2e/prior-action ~35; README ~8)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Fixtures: a new test-only export `ACTION_FIXTURES` in `src/ui/advanced-fixtures.ts` with nine named cards (section 5), all Ah Kd, each spot in `DRILLABLE_SPOTS` and each prior list classifying back to its situation. `ADVANCED_FIXTURES` is unchanged | yes | `ADVANCED_FIXTURES` is read by locked TASK-5.8 tests (`src/ui/AdvancedDrill.test.tsx:156-184`, `e2e/advanced-card.spec.ts:8-26`) which pin BB = limpers and UTG…SB = unopened; adding a separate export leaves them untouched. AC#1–#6 name six cards; raise, blind-defence and blind-defence-early fixtures complete the 8 situations for AC#7 | Change the BB fixture to "SB completes" (passes the locked tests but couples two stories); one fixture per situation only (AC#1 and AC#6 are both limpers) |
| A-2 | The HJ re-raise fixture continues past the BTN's re-raise until the action is back on the HJ: UTG, UTG+1, MP, LJ fold, HJ raises, CO folds, BTN re-raises, SB folds, BB folds. So CO, SB and BB show fold markers too | yes | The prior list is "every action before the learner acts", in acting order (`src/core/deal/advanced-card.ts:12-13`); at a real table the SB and BB act on the re-raise before it returns to the HJ. AC#3 names only the HJ and BTN markers, so the extra folds don't contradict it, and folds never enter the text | Stop the list at the BTN's re-raise |
| A-3 | No layout-sweep change. The existing "Advanced drill card" state (`e2e/layout-sweep.spec.ts:174-185`) opens the real screen, which after this story shows fold markers and the "Folded to you" line, so the changed screen is already swept (axe, origins, 44 px, horizontal scroll, 375 × 667 fit, every seat in view). Limpers/raise/re-raise cards are not reachable in the app until TASK-5.2–5.5, which add their own states | yes | DoD#5 asks for every new or changed screen state to be registered; the routed screen is the only state a user can reach. Avoids a locked-file edit | Append a fixture-page state to the sweep (locked file; an `ask` item) |
| A-4 | Test hooks: each marker is `<span class="seat-action" data-action="<kind>">` inside its seat's `li`, after the seat name (and after any dealer button or blind chip); the line is `<p class="action-line" data-part="action-line">`. Markers must not use `data-part` | yes | The locked CO test asserts that no seat other than BTN/SB/BB contains a `[data-part]` element and that each `li`'s first child is the seat name (`src/ui/AdvancedDrill.test.tsx:133-134,149-153`); the CO fixture's five folds would break both otherwise | `data-part="action"` on markers (fails the locked test) |
| A-5 | `TableDiagram` takes `prior: readonly SeatAction[]` as a required prop (its only caller is `AdvancedCardView`) and draws one marker per entry for that seat, in list order. A seat that acts twice shows two markers (e.g. "Limp" then "Re-raise") | yes | Keeps every action in the text matched by a marker and vice versa (AC#7, REQ-016 fit criterion) even for a limp-re-raise line TASK-5.3 may generate | Show only the seat's last action (then the text and diagram disagree for such lines) |
| A-6 | The story's one e2e journey is a new file `e2e/prior-action.spec.ts` rendering the CO limpers fixture through the existing `screenFixtureHtml` (`e2e/support/home-fixture.ts:10-18`) | yes | REQ-016's fit criterion asks for an e2e limpers card whose markers and text agree; `e2e/advanced-card.spec.ts` is locked under TASK-5.8; the fixture-page technique is TASK-5.8 A-9 | Append to `e2e/advanced-card.spec.ts` (locked) |

## 3. Current system
- Prior-action model: `ActionKind = 'fold' | 'limp' | 'complete' | 'call' | 'raise' | 're-raise'`, `ACTION_KINDS`,
  `SeatAction {seat, kind}`, `toClassifierActions` (`src/core/prior-action/seat-action.ts:5-33`). Classifier
  `classifyPriorAction(actions, learner)` (`src/core/prior-action/prior-action.ts:18-32`): no raise → limpers if a
  non-learner call, else unopened; two or more raises → re-raise if the learner is a raiser, else re-raise-not-mine;
  one raise and learner SB/BB → blind-defence-early if the raiser is in `EARLY_RAISERS` (UTG, UTG+1, MP, LJ,
  `prior-action.ts:12`) else blind-defence; otherwise raise-and-calls if a call follows the raise, else raise.
- Card: `DealtAdvancedCard {spot, hand, cards, prior}`; `prior` = "every action before the learner, in acting order,
  blind posts excluded" (`src/core/deal/advanced-card.ts:10-14`). The app deals unopened cards only
  (`src/core/deal/advanced-card.ts:22-41`), so production prior lists are all folds, and the UTG card's list is `[]`.
- Drillable spots: `CHART_SPOTS` (`src/core/chart/chart.ts:57-66`) minus five unreachable spots
  (`src/core/deal/advanced-deal.ts:11-26`). Every fixture spot in section 5 is drillable.
- Diagram: `TableDiagram({learner})` renders `ul[aria-label="Table"]` with nine `li.seat[data-seat]` in `SEATS`
  order, the seat name as first child, then the BTN's dealer button and the SB/BB blind chips
  (`src/ui/TableDiagram.tsx:18-56`). `.seat` is an absolutely placed flex column, `max-width: 64px`, 0.75rem,
  `white-space: nowrap`; `.blind-chip` is 0.6875rem (`src/ui/app.css:191-260`). Diagram height 184 px.
- Screen: `AdvancedCardView({card})` = h1, hole cards, `TableDiagram` (`src/ui/AdvancedDrill.tsx:7-21`).
- Fixtures: test-only `src/ui/advanced-fixtures.ts:1-29` (`AH_KD`, `ADVANCED_FIXTURES`).
- Locked tests touching this screen (must keep passing unchanged):
  - `src/ui/AdvancedDrill.test.tsx` (TASK-5.8): line 133 each seat `li`'s first element child text is the seat name;
    line 134 each `li`'s text starts with the seat name; lines 149-153 for the CO fixture no `li` other than BTN, SB,
    BB contains any `[data-part]`; lines 156-184 `ADVANCED_FIXTURES` situations (UTG…SB unopened, BB limpers).
    Design honours all of these (A-1, A-4).
  - `e2e/advanced-card.spec.ts` (TASK-5.8): `[data-part="your-seat"]` exact text and the single `aria-current` seat
    — unaffected.
  - `src/ui/TableDiagram.test.ts`: `seatSlot` geometry only — unaffected (geometry unchanged).
  - `e2e/layout-sweep.spec.ts` "Advanced drill card" state (lines 174-185) counts 9 `li` and checks seats in view —
    unaffected by extra content in each `li`; it now also sweeps the markers and line (A-3).
- Tests: Vitest; DOM tests opt in with `// @vitest-environment happy-dom` and mount with `react-dom/client` + `act`
  (`src/ui/AdvancedDrill.test.tsx:1-53`). Coverage 90% `src/core/**`, 70% overall (`vite.config.ts`). E2E specs
  other than smoke and the sweep run only in `chromium-375x667` and `webkit-375x667` (`playwright.config.ts:4,13-33`).
- TLH Trainer has no one-line action text to copy (no "Folded to you"/"You're on" strings in
  `limitholdem/src`); the wording is the story's own (task description, binding for AC strings).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/prior-action/seat-action.ts` → `SeatAction`, `ActionKind`, `ACTION_KINDS`, `toClassifierActions`.
  - `src/core/prior-action/prior-action.ts` → `classifyPriorAction` (fixture self-check).
  - `src/core/deal/advanced-card.ts` → `DealtAdvancedCard`, `priorActionFor` (BTN unopened fixture).
  - `src/core/deal/advanced-deal.ts` → `DRILLABLE_SPOTS` (fixture spots are drillable).
  - `src/ui/advanced-fixtures.ts` → `AH_KD` hole cards.
  - `src/ui/TableDiagram.tsx`, `src/ui/AdvancedDrill.tsx` → extended, not replaced.
  - `src/ui/AdvancedDrill.test.tsx:20-53` → mount/cleanup pattern (copy into the new test file; the locked file is not
    edited).
  - `e2e/support/home-fixture.ts` → `screenFixtureHtml` for the e2e fixture page.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Wording rule (section 5): list every non-fold action in acting order as "<SEAT> <verb>s", the learner's own as "You <verb>", joined by ", ", then ". You're on the <seat>."; with no non-fold action, "Folded to you. You're on the <seat>." | Name folds too ("UTG folds, …") | The task description fixes this wording and the AC strings are binding | no (fixed by the story) | n/a |
| D-2 | Marker look and line placement: the action word ("Fold", "Limp", "Complete", "Call", "Raise", "Re-raise") as a small text line (0.6875rem) inside the seat box under the seat name (after any D button or blind chip); no colour, no icon; the one line of text is a normal-size paragraph directly below the table diagram | Short codes on the seat (F, L, C, R, 3B); folded seats dimmed or dashed; coloured chips (palette TASK-2.15); the line above the diagram or in the felt centre | Words are readable without a legend and screen readers read them as is (REQ-046.2 asks for text/shape cues, not colour); "Complete" fits the 64 px seat box at 11 px; below the diagram, the line sits next to where TASK-5.10's answer buttons go: read the action, then answer | yes (user-visible look) | Approved by Q-1 |
| D-3 | Text edge cases the ACs don't name: (a) the UTG card has no action before it (the app deals it today): "You're first to act. You're on the UTG." rather than "Folded to you." (nobody folded); (b) when the learner's action is not first in the line: lowercase "you", e.g. "UTG limps, you raise, UTG re-raises. You're on the HJ." | (a) "Folded to you. You're on the UTG." (vacuously true); (b) always "You" | (a) "Folded to you" is wrong at the table when nobody acted; (b) normal sentence case. Both are user-visible text | yes (user-visible text) | Approved by Q-2 |

## 5. Design

### Files to create / modify
- `src/core/prior-action/action-line.ts` — create: `actionLine` (D-1, D-3).
- `src/core/prior-action/action-line.test.ts` — create: unit (SPEC-09, SPEC-10).
- `src/ui/TableDiagram.tsx` — modify: `prior` prop, `ACTION_LABELS`, markers (A-4, A-5, D-2).
- `src/ui/AdvancedDrill.tsx` — modify: pass `card.prior`; render the action line (D-2).
- `src/ui/advanced-fixtures.ts` — modify: add `ACTION_FIXTURES` (A-1, A-2).
- `src/ui/app.css` — modify: `.seat-action`, `.action-line`.
- `src/ui/AdvancedDrill.actions.test.tsx` — create: acceptance DOM tests (SPEC-01 … SPEC-08, SPEC-11).
- `e2e/prior-action.spec.ts` — create: the story's one e2e journey (SPEC-12).
- `README.md` — modify: Advanced drill paragraph (SPEC-13).

### Components, interfaces and data
`src/core/prior-action/action-line.ts` (pure; imports only types from `../chart/chart` and `./seat-action`):
```ts
/** The one line of text for `prior` (acting order, blind posts excluded) with `learner` to act. Never throws. */
export function actionLine(prior: readonly SeatAction[], learner: Seat): string;
```

`src/ui/TableDiagram.tsx`:
```ts
export const ACTION_LABELS: Readonly<Record<ActionKind, string>>;
// { fold: 'Fold', limp: 'Limp', complete: 'Complete', call: 'Call', raise: 'Raise', 're-raise': 'Re-raise' } (D-2)
export function TableDiagram({ learner, prior }: { readonly learner: Seat; readonly prior: readonly SeatAction[] }): JSX.Element;
```
Each seat's `li` children, in order: `<span>{seat}</span>`, the dealer button (BTN), the blind chip (SB, BB), then for
each `a` of `prior` with `a.seat === seat`, in list order:
`<span className="seat-action" data-action={a.kind}>{ACTION_LABELS[a.kind]}</span>`.
`seatSlot`, the `li` attributes and the felt/your-seat markup are unchanged.

`src/ui/AdvancedDrill.tsx` — `AdvancedCardView` renders, after the hole cards:
```tsx
<TableDiagram learner={card.spot.seat} prior={card.prior} />
<p className="action-line" data-part="action-line">{actionLine(card.prior, card.spot.seat)}</p>
```

`src/ui/app.css`: `.seat-action { font-size: 0.6875rem; }` (same as `.blind-chip`);
`.action-line { margin: 0 0 16px; }`. No colours (D-2).

`src/ui/advanced-fixtures.ts` adds (test-only, header comment unchanged):
```ts
/** Prior-action fixtures for all 8 situations (TASK-5.9). Keys name the learner's seat and situation. */
export const ACTION_FIXTURES: Readonly<Record<ActionFixtureId, DealtAdvancedCard>>;
```
All with `hand: 'AKo'`, `cards: AH_KD`. Prior lists (F = fold; seats not listed don't appear in `prior`):

| Key | Spot | `prior` in order | Expected line (D-1) |
|---|---|---|---|
| `CO limpers` | CO limpers | UTG F, UTG+1 F, MP limp, LJ F, HJ limp | MP limps, HJ limps. You're on the CO. |
| `CO raise-and-calls` | CO raise-and-calls | UTG raise, UTG+1 F, MP call, LJ F, HJ F | UTG raises, MP calls. You're on the CO. |
| `HJ re-raise` | HJ re-raise | UTG F, UTG+1 F, MP F, LJ F, HJ raise, CO F, BTN re-raise, SB F, BB F (A-2) | You raise, BTN re-raises. You're on the HJ. |
| `HJ re-raise-not-mine` | HJ re-raise-not-mine | UTG raise, UTG+1 F, MP re-raise, LJ F | UTG raises, MP re-raises. You're on the HJ. |
| `BTN unopened` | BTN unopened | `priorActionFor` = UTG … CO F | Folded to you. You're on the BTN. |
| `BB limpers` | BB limpers | UTG, UTG+1, MP, LJ, HJ, CO, BTN F, SB complete | SB completes. You're on the BB. |
| `HJ raise` | HJ raise | UTG F, UTG+1 F, MP raise, LJ F | MP raises. You're on the HJ. |
| `BB blind-defence` | BB blind-defence | UTG … CO F, BTN raise, SB F | BTN raises. You're on the BB. |
| `SB blind-defence-early` | SB blind-defence-early | UTG raise, UTG+1 … BTN F | UTG raises. You're on the SB. |

Classifier check (by `src/core/prior-action/prior-action.ts:18-32`): CO limpers → no raise, MP/HJ calls → limpers;
CO raise-and-calls → one raise, MP calls after it → raise-and-calls; HJ re-raise → raises HJ and BTN, learner among
them → re-raise; HJ re-raise-not-mine → raises UTG and MP → re-raise-not-mine; BB limpers → SB call → limpers;
HJ raise → one raise (MP), only a fold after → raise; BB blind-defence → BTN not early → blind-defence;
SB blind-defence-early → UTG early → blind-defence-early. All nine spots are in `DRILLABLE_SPOTS`.

### Rules and algorithms
`actionLine(prior, learner)`:
1. `shown = prior.filter(a => a.kind !== 'fold')`.
2. `tail = "You're on the " + learner + "."` (bare seat name, not the "(group)" label).
3. If `shown` is empty: when `prior` is empty (only the UTG learner) return the Q-2(a) wording
   "You're first to act. " + tail (D-3); otherwise return "Folded to you. " + tail.
4. Else each `a` in `shown` becomes a clause: if `a.seat === learner`, "You " + base verb (Q-2(b): "you" when it is not
   the first clause); otherwise `a.seat + " " + third-person verb`. Join with ", ", add ". " + tail.
- Verbs (base / third person): limp/limps, complete/completes, call/calls, raise/raises, re-raise/re-raises.
- Worked examples: see the fixture table; also `actionLine([], 'UTG')` → Q-2(a);
  `actionLine([{UTG limp}, {HJ raise}, {CO F}, {BTN F}, {SB F}, {BB F}, {UTG re-raise}], 'HJ')` →
  "UTG limps, you raise, UTG re-raises. You're on the HJ." (Q-2(b)).

### Error handling and configuration
- `actionLine` is total over its typed input; no errors. A fold by the learner is impossible in a valid list and would
  simply not appear in the text (folds never do).
- No settings, storage or network.

## 6. Behaviour specification

### SPEC-01: CO limpers card — limp and fold markers and the line
- Verifies: AC#1
- Behaviour: Given `ACTION_FIXTURES['CO limpers']`, When `AdvancedCardView` renders it, Then the MP and HJ `li` each
  contain exactly one `[data-action]`, `limp`, with text "Limp"; UTG, UTG+1 and LJ each exactly one, `fold`, text
  "Fold"; CO, BTN, SB, BB contain none; and `[data-part="action-line"]` text is exactly
  "MP limps, HJ limps. You're on the CO."
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::a CO limpers card shows MP and HJ limping, UTG, UTG+1 and LJ folding, and reads "MP limps, HJ limps. You're on the CO."`

### SPEC-02: CO raise-and-calls card
- Verifies: AC#2
- Behaviour: Given `ACTION_FIXTURES['CO raise-and-calls']`, When rendered, Then UTG has one marker `raise`
  ("Raise"), MP one `call` ("Call"), UTG+1, LJ and HJ one `fold` each, CO, BTN, SB, BB none; the line is exactly
  "UTG raises, MP calls. You're on the CO."
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::a CO raise-and-calls card shows UTG raising and MP calling and reads "UTG raises, MP calls. You're on the CO."`

### SPEC-03: HJ re-raise card shows the learner's own raise
- Verifies: AC#3
- Behaviour: Given `ACTION_FIXTURES['HJ re-raise']`, When rendered, Then the HJ `li` (the one with
  `aria-current="true"`) has one marker `raise` ("Raise"), the BTN one `re-raise` ("Re-raise"), UTG, UTG+1, MP, LJ,
  CO, SB, BB one `fold` each; the line is exactly "You raise, BTN re-raises. You're on the HJ."
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::an HJ re-raise card shows my raise on the HJ and the BTN's re-raise and reads "You raise, BTN re-raises. You're on the HJ."`

### SPEC-04: HJ re-raise-not-mine card
- Verifies: AC#4
- Behaviour: Given `ACTION_FIXTURES['HJ re-raise-not-mine']`, When rendered, Then UTG has one marker `raise`, MP one
  `re-raise`, UTG+1 and LJ one `fold` each, HJ, CO, BTN, SB, BB none; the line is exactly
  "UTG raises, MP re-raises. You're on the HJ."
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::an HJ re-raise-not-mine card shows UTG raising and MP re-raising and reads "UTG raises, MP re-raises. You're on the HJ."`

### SPEC-05: BTN unopened card — folded to you
- Verifies: AC#5
- Behaviour: Given `ACTION_FIXTURES['BTN unopened']`, When rendered, Then each of UTG, UTG+1, MP, LJ, HJ, CO has
  exactly one marker, `fold`; BTN, SB, BB have none; the line is exactly "Folded to you. You're on the BTN."
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::a BTN unopened card shows UTG to CO folding and reads "Folded to you. You're on the BTN."`

### SPEC-06: BB limpers card — SB completes
- Verifies: AC#6
- Behaviour: Given `ACTION_FIXTURES['BB limpers']`, When rendered, Then the SB `li` has one marker `complete`
  ("Complete") and still its "½ BB" blind chip; UTG … BTN one `fold` each; BB none; the line is exactly
  "SB completes. You're on the BB."
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::a BB limpers card shows the SB completing and reads "SB completes. You're on the BB."`

### SPEC-07: Markers and text agree for all 8 situations
- Verifies: AC#7
- Behaviour: Given the nine `ACTION_FIXTURES`, When each is rendered, Then (a) the set of fixture situations is all 8
  of `SITUATIONS`; (b) each fixture's spot is in `DRILLABLE_SPOTS` and `classifyPriorAction(toClassifierActions(prior),
  seat)` equals its situation; (c) reading the DOM only: the multiset of `(seat, kind)` from every non-fold
  `[data-action]` (seat = its `li`'s `data-seat`) equals the multiset parsed from the line — the part before
  ". You're on the " split on ", ", each clause "<WHO> <verb>" with WHO "You"/"you" mapped to the `aria-current`
  seat and the verb mapped back to its kind (limps|limp → limp, completes|complete → complete, calls|call → call,
  raises|raise → raise, re-raises|re-raise → re-raise); for a line starting "Folded to you." (or the Q-2(a) UTG
  wording) the parsed multiset is empty; (d) the line ends "You're on the <aria-current seat>."; (e) every
  `[data-action]` text equals `ACTION_LABELS` of its kind.
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::for a card in each of the 8 situations every non-fold marker is in the text and every action in the text has its marker`

### SPEC-08: The routed screen shows the dealt card's folds and line
- Verifies: AC#5, AC#7
- Behaviour: Given `AdvancedDrill` with `seed` s for s in 0..19, When it renders, Then each seat before the dealt
  learner seat has exactly one `fold` marker, no other seat has a marker, and the line equals
  `actionLine(card.prior, card.spot.seat)` for `card = dealAdvancedCard(createRandom(s))` — "Folded to you. You're on
  the <seat>." for every seat but UTG.
- Verification: acceptance `src/ui/AdvancedDrill.actions.test.tsx::the Advanced drill screen shows a fold on every seat before mine and the line for the card it dealt`

### SPEC-09: actionLine wording rules
- Verifies: AC#1, AC#2, AC#3, AC#4, AC#5, AC#6
- Behaviour: For each fixture row in section 5, `actionLine(prior, seat)` returns the "Expected line" exactly. Folds are
  never named. Each verb: `actionLine([{seat:'UTG',kind:K}], 'CO')` is "UTG limps. You're on the CO." /
  "UTG completes. …" / "UTG calls. …" / "UTG raises. …" / "UTG re-raises. …" for K = limp, complete, call, raise,
  re-raise. `actionLine([{seat:'HJ',kind:'raise'}], 'HJ')` is "You raise. You're on the HJ.".
- Verification: unit `src/core/prior-action/action-line.test.ts::actionLine names non-fold actions in acting order, the learner as You, and ends with the learner's seat`

### SPEC-10: actionLine edge cases
- Verifies: AC#5, AC#7
- Behaviour: `actionLine([], 'UTG')` returns the Q-2(a) wording "You're first to act. You're on
  the UTG." (D-3); a list of only folds for SB (7 folds) returns "Folded to you. You're on the SB."; the learner's
  action after another clause renders per Q-2(b) (lowercase "you", D-3), e.g.
  "UTG limps, you raise, UTG re-raises. You're on the HJ."; a seat acting twice appears twice in order; the input list
  is not mutated.
- Verification: unit `src/core/prior-action/action-line.test.ts::actionLine handles no prior action, folds only, the learner not first and a seat acting twice`

### SPEC-11: A seat that acts twice shows both markers in order
- Verifies: AC#7
- Behaviour: Given a card built in the test with HJ learner and prior UTG limp, UTG+1 … LJ fold, HJ raise, CO … BB
  fold, UTG re-raise, When rendered, Then the UTG `li`'s `[data-action]` values are `['limp','re-raise']` in that
  order and the SPEC-07 agreement check holds for it.
- Verification: unit `src/ui/AdvancedDrill.actions.test.tsx::a seat that acts twice shows both of its actions in order`

### SPEC-12: In the browser, a limpers card's markers and line agree
- Verifies: AC#1, AC#7, DoD#1
- Behaviour: Given a fixture page (`screenFixtureHtml(AdvancedCardView(ACTION_FIXTURES['CO limpers']))`), When it is
  shown in `chromium-375x667` and `webkit-375x667`, Then `[data-part="action-line"]` is visible with text exactly
  "MP limps, HJ limps. You're on the CO."; `li[data-seat="MP"] [data-action="limp"]` and
  `li[data-seat="HJ"] [data-action="limp"]` are visible with text "Limp"; UTG, UTG+1 and LJ each show a visible
  `[data-action="fold"]` "Fold"; the page has exactly five `[data-action]`.
- Verification: acceptance `e2e/prior-action.spec.ts::a CO limpers card shows limp and fold markers that match "MP limps, HJ limps. You're on the CO."`

### SPEC-13: README describes the markers and the line
- Verifies: DoD#7
- Behaviour: README's Advanced drill paragraph says each prior action shows on its seat as a marker (fold, limp,
  complete, call, raise, re-raise) and the whole action reads as one line below the table, built by
  `src/core/prior-action/action-line.ts`, with an example ("Folded to you. You're on the BTN.").
- Verification: command `grep -n "src/core/prior-action/action-line.ts" README.md && grep -n "Folded to you" README.md`

### SPEC-14: Checks, coverage, sweep and origins
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: `npm run lint` (ESLint `--max-warnings 0` + Prettier check), `npm run typecheck`, `npm test` (90%
  `src/core/**` / 70% overall) and `npm run e2e` exit 0. The existing locked sweep state "Advanced drill card" (A-3)
  passes in all six projects with the markers and line present: zero axe violations, same-origin requests only, no
  horizontal scroll at 320–1440 px, the card fits 375 × 667, every seat in view. No new controls are added (DoD#8:
  markers and line are not interactive). Locked files listed in section 2 "Not doing" are byte-identical to the base
  commit.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && git diff --exit-code b9df3b9 -- src/ui/AdvancedDrill.test.tsx e2e/advanced-card.spec.ts src/ui/TableDiagram.test.ts e2e/layout-sweep.spec.ts e2e/smoke.spec.ts`

## 7. Edge cases
- Empty prior (UTG learner, dealt today): SPEC-10, SPEC-08 (Q-2(a)).
- Only folds (unopened, every seat but UTG): SPEC-05, SPEC-08, SPEC-10.
- Learner's own action in the list (re-raise): SPEC-03; learner not first in the line: SPEC-10 (Q-2(b)).
- Seat acting twice (limp-re-raise, possible once TASK-5.3 generates re-raises): SPEC-10, SPEC-11.
- Actions after the learner's first action (CO, SB, BB folds in re-raise): SPEC-03 (A-2).
- Seat box with blind chip plus a marker (SB completes, SB folds in BB cards): SPEC-06; dealer button plus a marker
  (BTN re-raise): SPEC-03. The locked "every seat in view" sweep check covers the routed screen (A-3).
- Narrow width: the line may wrap to two lines at 320 px; the 375 × 667 fit is checked by the sweep (SPEC-14).
- Invalid input, duplicates, concurrency, interruption, dependency failure, permissions: N/A — pure rendering of a
  typed list; no I/O.

## 8. Security considerations
- Trust boundaries: none new; the text is built from typed seat names and kinds and rendered by React (no HTML
  injection). No user input, storage or URL parameters.
- Authn/authz, secrets, logging: N/A. New dependencies: none. Network: no new request (SPEC-14 origin check).
- Randomness: none new (the deal is unchanged).

## 9. Non-functional
- Fit: the routed Advanced card with markers and line fits 375 × 667 without vertical scroll (sweep, SPEC-14). The
  line adds about 24–48 px; TASK-5.8's design left about 185 px below the diagram.
- Accessibility: axe zero violations; markers are words, not colour or icons (REQ-046.2); the line is plain text read
  in order after the table.
- Coverage: `action-line.ts` 100% lines from its unit tests; overall ≥ 70%.
- Speed: no slow tests.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `http://localhost:5173/limitflash/`, pick "Advanced drill"
- New tests (path → SPEC ids):
  - `src/core/prior-action/action-line.test.ts` → SPEC-09, SPEC-10 (unit)
  - `src/ui/AdvancedDrill.actions.test.tsx` → SPEC-01 … SPEC-08 (acceptance), SPEC-11 (unit), happy-dom
  - `e2e/prior-action.spec.ts` → SPEC-12 (the story's one e2e journey)
- End-to-end scenario for the Judge: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/` at
  375 × 667, pick Advanced drill. Every seat before yours shows "Fold" under its name; seats after yours show nothing.
  Below the table one line reads "Folded to you. You're on the <your seat>." (or the Q-2(a) wording when you are UTG),
  and the seat matches the highlighted seat and "Your seat" label. Nothing scrolls. Reopen a few times to see different
  seats. Then run `npx playwright test e2e/prior-action.spec.ts` to see the CO limpers fixture: "Limp" on MP and HJ,
  "Fold" on UTG, UTG+1 and LJ, line "MP limps, HJ limps. You're on the CO."

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-5.9/qa.md`.
- Q-1 (2026-12-06, autopilot, recommended option accepted; flagged for user review as user-visible look): markers are
  the action word as a 0.6875rem line in the seat box under the seat name (after any D button or blind chip), no
  colour, no icon; the one line of text is a normal paragraph directly below the table diagram. Folded into D-2.
- Q-2 (2026-12-06, autopilot, recommended option accepted for both parts; flagged for user review as user-visible
  text): (a) UTG card with no prior action reads "You're first to act. You're on the UTG."; (b) the learner's action
  when not the first clause uses lowercase "you", e.g. "UTG limps, you raise, UTG re-raises. You're on the HJ.".
  Folded into D-3, section 4 rules, SPEC-10.
