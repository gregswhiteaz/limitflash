# LimitFlash

A static web app (TypeScript, Vite, React) for drilling a limit hold'em preflop chart.

## Setup

Use the Node version in `.nvmrc` (22.18.0), then install the exact locked dependencies and the two
Playwright browsers:

```sh
npm ci
npx playwright install chromium webkit
```

## Install the app

Open https://gregswhiteaz.github.io/limitflash/ (keep the trailing slash), then:

- **Mac, Chrome:** click Install in the address bar, or choose ⋮ > Cast, save and share > Install
  page as app.
- **Mac, Safari:** choose File > Add to Dock.
- **iPhone, Safari:** tap Share > Add to Home Screen.

The app then opens in its own window and works offline after the first visit.

## Commands

Each check is one command that exits non-zero when it fails.

| Command                           | What it does                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`                     | Start the Vite dev server at `http://localhost:5173/limitflash/`.                     |
| `npm run build`                   | Build the app into `dist/`.                                                           |
| `npm run preview`                 | Serve the built app.                                                                  |
| `npm run lint`                    | ESLint with zero warnings allowed, then Prettier in check mode.                       |
| `npm run typecheck`               | TypeScript in strict mode (`tsc`, no output files).                                   |
| `npm run format`                  | Format every file with Prettier.                                                      |
| `npm test`                        | Unit tests (Vitest) with line coverage thresholds.                                    |
| `npm run e2e`                     | Build, serve and run the Playwright specs in Chromium and WebKit with an axe scan.    |
| `npm run test:slow`               | Only the slow unit tests (`*.slow.test.ts`).                                          |
| `npm run e2e:slow`                | Only the slow e2e specs (`*.slow.spec.ts`), at 375×667.                               |
| `npm run test:tooling`            | Only the tooling tests in `tests/tooling/`, which run the real commands in a sandbox. |
| `npm run chart:refresh -- <path>` | Copy TLH Trainer's chart into the app and update its manifest (Bundled chart).        |

## Test groups

- **Normal** (`npm test`, `npm run e2e`): every `*.test.ts(x)` under `src/` and `tests/`, and every
  `e2e/*.spec.ts`, except the slow and tooling groups.
- **Slow** (`npm run test:slow`, `npm run e2e:slow`): files named `*.slow.test.ts(x)` or
  `*.slow.spec.ts`, such as speed checks. They are opt-in and do not run in CI, except
  `e2e/card-speed.slow.spec.ts`, which CI runs on a push to main with a 500 ms p95 bound.
  `npm run e2e:slow` plays a 50-card Basic deck from the keyboard in Chromium and WebKit and reports the
  Continue-to-card and answer-to-feedback p95 (input event to first painted frame); each must be ≤ 100 ms.
- **Tooling** (`npm run test:tooling`): `tests/tooling/**`. They check the npm commands, configs and
  workflows. CI runs them only when a tooling file changes (`.github/`, `tools/`, `tests/tooling/`,
  the config files) and once a day.

E2E projects: `e2e/smoke.spec.ts` and `e2e/layout-sweep.spec.ts` run in Chromium and WebKit at
375×667, 390×844 and 1280×800. Every other spec runs in Chromium and WebKit at 375×667 only.

## Screens and the layout sweep

Home lists one entry per `ROUTES` entry in `src/ui/routes.ts` (fields `id`, `label`, `path`, `order`,
`Screen`), sorted by `order`. A screen opens at `#<path>` (for example `#/basic`) and shows a
"Back to Home" link above it; browser Back also returns to Home. Unknown hashes show Home. A new screen adds one
`ROUTES` line. The layout sweep opens Home and every `ROUTES` screen at 375 × 667 in Chromium and WebKit and checks
that axe reports zero violations and that every control is at least 44 × 44 CSS px, so a new `ROUTES` line is
covered without editing the sweep.

Home marks Learn "Start here" (announced as the Learn link's description) until any card is answered or any
lesson is completed. It is derived from the session's stored answers and lesson ticks, so nothing extra is
stored and a progress reset brings it back.

Under the title, Home shows "Current rank:" with the same readiness rank as Progress (`rankOf` over the session's
stored answers; Novice on a fresh install). It updates with every recorded answer, so it is current when you return
Home after a deck. Beside it, "Best:" shows the highest rank you have ever reached, e.g. "Current rank: Apprentice ·
Best: Regular"; the current rank can drop, the best never does (it reads Novice on a fresh install, and never less
than the current rank).

Each `ROUTES` entry must be one of the seven REQ-010.1 activities listed in `ACTIVITIES` (Learn, Basic drill,
Advanced drill, Focus drill, Chart, Progress, Settings), with the same label and `order` equal to its position
there; otherwise `routeTableErrors`, run by `src/ui/route-table.test.ts`, fails the build and names the entry.
The layout sweep also checks Home with all seven activities through test-only stub screens
(`src/ui/stub-routes.tsx`), which never ship.

Home's "Basic drill" entry opens `#/basic`, which plays a deck of the Settings deck size (20 by default) built by `buildBasicDeck` in
`src/core/deck/deck.ts` with the seeded random source: the cards due for review first, then new hand classes
from all 169, each shown as two hole cards (suited hands share a suit, offsuit hands and pairs use two
different suits). Under the "Basic drill" heading the screen shows the deck's progress, "<answered> / <total>":
"0 / 20" on the first card, and each answer counts once its feedback shows. After the 20th card's Continue no
card is dealt: the deck ends with "Deck complete" and "20 / 20", followed by the deck summary. It shows the
accuracy with its Acceptable count ("85.0% (2 Acceptable)"), the Correct, Acceptable, Wrong and Major counts and
the median answer time ("1.8 s"), then "Another deck" (a new deck in the same mode) and "Home", then the Wrong
cards in answer order, each with the hand, the learner's pick ("Your pick") and the hand's tier. A tap on the
summary's actions in its first half second is ignored, so a double tap on the last Continue never skips it. The
summary is built by `summarizeDeck` in `src/core/deck/deck-summary.ts` from the deck's answer records. Back to
Home is another way out. Above the actions the summary names each rank change caused by a stored answer of the
deck, in order, such as "Rank: Novice → Apprentice" (`rankChanges` and `rankChangeText` in
`src/core/rank/rank.ts`); retry and lesson answers never change the rank.

Every card and feedback screen of a Basic or Advanced deck has an "End deck" button, on the Back to Home row. It
ends the deck at once, with no confirmation, and shows the same summary over the cards answered so far: 6
answers read "6 / 20". Unanswered cards and pending retry cards are dropped; nothing is stored for them and their
schedules are unchanged. The deck record is stored `finished` with its end time, so the deck can't be resumed.
Pressed while an answer is being saved, it ends the deck once that answer is stored and counts it.

A card answered Wrong (a time-out included; Acceptable is not Wrong) comes back once as a retry card after 3
other cards, or at the end of the deck when fewer than 3 are left. A deck has at most 5 retry cards, and a retry
card answered Wrong is never retried. Each retry adds one to the total, so a missed second card reads "2 / 21".
A retry card is graded with its usual feedback and stored, but it is left out of every counted figure (the
summary's accuracy, counts and median, and level unlocks, through `countedAnswers` in
`src/core/record/counted-answers.ts`) and never moves the card's review box. Lesson practice answers are left out of every counted figure the same way (accuracy,
level unlocks, and the future mastery, rank and cards-answered total), but they still move the card's review
schedule, so a card missed in a lesson comes up as due in the next drill deck. The summary lists retries apart under
"Retry cards", each marked "Retry" with its grade. The placement rules are in `src/core/deck/retry.ts`.
`e2e/deck-retry.spec.ts` misses the second card of a Basic deck and checks that it comes back as card 6. Opening the drill again starts a new deck, built from the updated schedules. Under the cards are the five answers
Premium, Strong, Playable, Speculative and Trash, and a pick is graded as Correct, Acceptable, Wrong or
Wrong — Major.

The hole cards are TLH Trainer's code-drawn cards from `src/ui/cards/PlayingCard.tsx` (SVG drawn in
code, no image files): a big rank glyph in the top-left corner and the suit symbol in the bottom-right,
each card named for screen readers like "Ace of spades". `src/ui/cards/PlayingCard.test.tsx` checks all
52 cards and compares As Kh with the approved snapshot `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg`
(open it in a browser to see it). After a deliberate change to the card art, update it with
`npx vitest run src/ui/cards -u` and have the new image approved. `e2e/hole-cards.spec.ts` deals As Kh and
checks the cards are drawn with no image request and fit 375 × 667 with all five answers.

A pick replaces the answers with feedback from `src/ui/Feedback.tsx`: the grade, "Your pick" and
"Hand's tier", one reason sentence, and a Continue button. The reason is "<Tier>: <definition>." for the
hand's tier (never the pick), for example "Strong: opens from under the gun.". It is built by `basicReason` in
`src/core/reason/reason.ts` from `TIER_NAMES` and `TIER_DEFINITIONS` in `src/core/tier/tier.ts`, the same
strings lesson 1 shows. The next card of the deck is shown only when the
learner continues: Continue, a tap anywhere on the feedback, or Enter or Space. A tap in the first half second
after answering is ignored, so a quick double tap on an answer never skips the feedback; Enter and Space are
never delayed. Likewise, a tap on the answers in the first half second after Continue is ignored, so a quick
double tap on Continue never answers the next card. It never advances on a timer.
On a Basic card the keys pick the answer: 1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash, and each
answer button shows its key. Keys held with Ctrl, Cmd or Alt are left to the browser, so its shortcuts (such as
Cmd+Enter) never answer or continue.
On an Advanced card the keys F Fold, C Call, K Check, R Raise pick the answer, and each answer button shows its
key; only the card's answers respond (a BB limpers card takes K or R, never F or C).
Each grade shows its word with a colour and an icon (TLH Trainer's grade colours, white on the badge): Correct
blue with a tick, Acceptable amber with a tilde, Wrong red with a cross. For a Major mistake "Major" follows
"Wrong" ("Wrong — Major"). The icons are named "Tick", "Tilde" and "Cross" for screen readers, so the grade
never relies on colour alone.
When a card's answer timer runs out, its feedback shows "Time's up" as the answer ("Your pick" on a Basic
card, "Your answer" on an Advanced card) and the grade "Wrong", never "Major", then the hand's tier (Basic) or
the chart answer with any "also OK" alternative (Advanced), the reason and the grid as for any answer; the
Continue rules are unchanged. On an Advanced card no answer button is marked. A timed-out card is stored with the
answer "Time-out", Wrong, not Major and timed-out true, and no key or click answers it after.
Once answered, the hole cards are hidden and the compact tier grid shows under the feedback (`TierGrid` with
`compact` and `highlight`): each cell reads "<hand> <number>" on its tier colour (hand over number in 8 px text
below 560 px wide, one line from 560 px). The hand's cell is marked by dark bars above and below its text; it is
read as "<hand> <Tier>, your hand",
e.g. "AKo Premium, your hand". A tap on the grid does not continue. Lesson 1 practice shows the same grid.

The Basic card set is `BASIC_CARD_SET` in `src/core/deal/basic-deal.ts`: the 169 hand classes, each
with a tier. `src/core/deal/basic-card-set.test.ts` checks the suit rule over 10,000 seeded deals, every
suit pair in every family, and that one seed always deals the same cards. `e2e/basic-drill-seed.spec.ts`
fixes the page clock with `page.clock.setFixedTime`, so each deck gets a known seed, and checks 30 cards
across two decks: it plays the first deck to its end ("Deck complete"), then goes Back to Home → Basic drill
and checks the remaining cards in the next deck, led by the cards due again (both decks include their retry cards). `e2e/deck-end.spec.ts` plays a
whole deck with the keyboard and checks the progress after each answer and the deck end.
`e2e/deck-summary.spec.ts` plays an Advanced deck with 3 Wrong answers, checks its summary and the finished deck
record, then starts the next deck with "Another deck".

Home's "Advanced drill" entry opens `#/advanced`, which plays a deck of the Settings deck size (20 by default) built by `buildAdvancedDeck` in
`src/core/deck/deck.ts` with the seeded random source: due cards first, then new cards, each a spot from the
drillable spots of the unlocked levels, a hand class and its two hole cards (Basic suit rules). New cards favour
hands near the spot's decision edge (hands the spot calls or raises, or of the weakest tier it plays or one tier
weaker, except a Trash hand the spot folds, `spotHands` in `src/core/deal/edge-hands.ts`): at most 20% of a deck's new cards (rounded down) are obvious
folds, and a new re-raise card holds only a hand the learner's first raise could hold. A level
unlocked during a deck applies from the next deck built; the current deck's cards never change. Like the Basic
drill, the screen shows the progress ("7 / 20" once 7 cards are answered) under the "Advanced drill" heading, and
after the 20th card's Continue the deck ends with "Deck complete" and the same deck summary, where each Wrong card
also shows its spot ("LJ (Middle) unopened") and reads "Your answer" and "Chart"; "Another deck" starts a new
Advanced deck. Opening the drill again also starts a new deck. A fresh install has only level 1 (unopened spots, UTG to BTN
and SB); the next level unlocks at 90% Correct or Acceptable over the last 50 cards of the newest level,
replayed from the answers stored on the device. When a stored answer unlocks the next level, its feedback shows
a line such as "Level 2 unlocked: limpers" (`levelUnlocks` and `levelUnlockedText` in `src/core/level/level.ts`),
and the deck summary names each level unlocked during the deck the same way; retry and lesson answers never
unlock a level. The screen shows the hole cards and a 9-seat table
diagram (`src/ui/TableDiagram.tsx`) with the learner's seat highlighted at the bottom, the dealer button
on the BTN, the SB and BB blinds posted, and the seat named as "<seat> (<group>)", e.g. "CO (Late)". The
prior action is an ordered list of `{seat, kind}` (`src/core/prior-action/seat-action.ts`); tests check
every dealt list against the prior-action classifier. Each prior action shows on its seat as a marker
word (Fold, Limp, Complete, Call, Raise, Re-raise), and the whole action reads as one line below the
table, built by `src/core/prior-action/action-line.ts`, e.g. "MP limps, HJ limps. You're on the CO." or
"Folded to you. You're on the BTN.". Raise and raise-and-calls cards (`dealAdvancedCard` with an explicit
spot list) get a generated story: one raiser, with limps or folds before it for raise and 1–2 callers
after it for raise-and-calls, e.g. "UTG raises, MP calls. You're on the CO.". Re-raise cards get my raise
first in and one later re-raise, e.g. "You raise, BTN re-raises. You're on the HJ." (for the BB: 1–3
limpers, my raise and a limper's re-raise), and re-raise-not-mine cards a raise and a later re-raise before
me, e.g. "UTG raises, MP re-raises. You're on the HJ.". Limpers cards get 1–3 limpers before me with the
rest folding (for the BB an SB completion counts as a limper), e.g. "MP limps, HJ limps. You're on the
CO.". Blind-defence-early and blind-defence cards get one raise into my blind with every other seat folding
(early: UTG to LJ; late: HJ, CO, BTN, or the SB when I am the BB), e.g. "BTN raises. You're on the BB."; the
drill deals each of these once its level is unlocked.

Below the action line the Advanced card shows only the legal answers, in one row and in this order: Check and
Raise for the BB facing limpers, otherwise Fold, Call and Raise (`legalAnswers` in `src/core/answer/answer.ts`).
A tap marks the picked button and locks the others, grades the answer (`gradeAdvanced`) and builds its answer
record (`buildAnswerRecord`), which `AdvancedDrill` hands to the feedback step through `onAnswered`. Once
answered, the marked answers stay on screen while the hole cards, action line and table diagram are hidden (so
the feedback and grid fit 375 × 667), and the feedback appears below the answers: the grade badge and
Continue in one row, then a "Your answer" line with the picked action and a "Chart" line with the chart's
action, built by `chartAnswerText` in `src/core/answer/answer.ts`; a borderline cell adds "<action> also OK"
whatever was picked, for example "Raise (Call also OK)", and the BB's call against limpers reads Check. Then one
reason sentence naming the situation, the seat with its group, the chart's
action and the hand in words, built by `advancedReason` in `src/core/reason/reason.ts`, for example
"Facing a raise in HJ (Middle), re-raise with ace-king suited.". The reason is about the chart, so it is the
same whatever was picked; the BB's call against limpers reads "check". Continue, a tap on the feedback, or Enter or Space shows the deck's next Advanced
card; it never advances on a timer, and the answer time of each card counts from when that card was shown (with
the answer timer on, time the app was hidden is left out).
Under the feedback the spot's compact chart grid shows (`ChartGrid` with `compact` and `highlight`): letters
only, 13 px rows, captioned with the spot, and the hand's cell outlined and read as "<hand> <action>, your
hand", e.g. "AKs Raise, your hand". A tap on the grid does not continue. Lesson practice shows the same grid.

Home's "Focus drill" entry, after Advanced drill, opens `#/focus` (`src/ui/FocusDrill.tsx`, choices in
`src/core/focus/focus-filter.ts`). It offers a "Seat group" choice (Any, Early, Middle, Late, Blinds) and a
"Level" choice (Any unlocked level, then Level 1 to Level 6) as radios that sit side by side and wrap. Every time
the chooser opens, Any and Any unlocked level are selected; the choice is not saved. "Start" starts a Focus deck
of the Settings deck size, played like an Advanced deck (progress, retries, End deck, the summary): due cards
first, then new cards, then the soonest-due fill, all limited to the chosen seat group and level among the
unlocked levels (`buildFocusDeck` in `src/core/deck/deck.ts`). If an unfinished deck is waiting, the "Discard the
unfinished deck?" question comes after Start, before any card is dealt. Each answer is stored as an answer record
with mode `focus`, and the deck record (deck id `deck-<startedAt>-<seed>`, as for other decks) has mode `focus`
and the filter, e.g. `filter: { group: 'late', level: 2 }`. "Another deck" on the summary starts a new Focus
deck with the same filter. A stored filter is checked when read back (`focusFilterFrom`): an unknown seat group
or level reads as Any. A locked level's radio is disabled, and the note "Locked levels unlock in order at 90%
accuracy." is shown under the Level choices. A seat group and level with no drillable spot is disabled with the
note "No spots", also when that level is locked (with chart v1: Early + 4 and 6, Middle + 6, Late + 6, Blinds + 3
and 4). Which pairs are empty is computed from the drillable-spot list (`focusLevelState` and
`emptyFocusCombinations` in `src/core/focus/focus-filter.ts`). If the chosen level becomes "No spots" after the
seat group changes, it stays checked and Start is disabled until the choice can deal a card.

Home's "Chart" entry opens `#/chart`, which shows the 13 × 13 chart grid for one spot (`src/ui/Chart.tsx`,
`src/ui/ChartGrid.tsx`, model in `src/core/chart/chart-grid.ts`). A "Seat" picker lists the 9 seats and a
"Situation" picker lists only that seat's drillable situations in level order, so only the 47 drillable spots
can be picked. It opens at UTG unopened every visit. Switching seat keeps the situation when the new seat has it,
otherwise it falls back to the new seat's first situation (unopened for UTG to SB, limpers for the BB). Rows and
columns run A to 2: pairs on the diagonal, suited hands above it, offsuit below. Each cell shows its hand class
and an action letter, R raise, C call, F fold, or K for the chart's call in the BB limpers spot, and a `*` after
the letter when another action is also OK (the feedback's "also OK" rule). Screen readers hear the action in
words, e.g. "K9s Fold (Call also OK)", so the action never relies on colour. Cells use the colour tokens
`--action-raise`, `--action-call` (K too) and `--action-fold` in `:root` of `src/ui/app.css`. `ChartGrid` is
shared with the Advanced feedback, which shows it compact with the learner's hand outlined; that compact grid is
not interactive.

Tapping a Chart cell, or pressing Enter or Space on it, selects it: the cell gets a dark inset ring and the "Cell
details" panel above the grid shows four lines, Hand, Action (Raise, Call, Fold, or Check in BB limpers), Also OK
(the borderline alternative, or None) and Tier (the hand's Basic tier), e.g. CO limpers 22: Call, None,
Speculative. The values come from `cellDetails` in `src/core/chart/chart-grid.ts`, the same rules as the grid
letters, the feedback and the tiers. Before any selection it reads "Tap a cell to see its details."; it reserves
four lines, so the grid does not move. The grid is one Tab stop (AA at first, then the last selected cell): the
arrow keys move one cell and stop at the edges, Home and End go to the start and end of the row, Ctrl+Home to AA
and Ctrl+End to 22. Moving focus never selects. Keys held with Alt, Cmd or Ctrl are left to the browser (so
Alt+Left and Cmd+Left still go back) and neither move nor select, except Ctrl+Home and Ctrl+End. Changing seat or situation keeps the selected hand and shows its
details for the new spot. The cells are as large as a 13-column grid with row labels allows (about 20 px wide at
320 px), so they are the one named exception to the 44 × 44 px touch-target check (`CHART_CELL_EXEMPTION` in
`e2e/support/layout.ts`).

Under the grid, a "Why this range" heading shows the spot's justification from the bundled chart (the spot's
`justification` in `full-ring.json`, read by `spotJustification` in `src/core/chart/chart.ts`); it changes with the
seat or situation and not with the selected cell.

The "Tiers" button after the pickers opens the Tiers view (`src/ui/TierGrid.tsx`, model `tierGrid` in
`src/core/tier/tier.ts`): the 13 × 13 grid of all 169 hands, each cell coloured by its Basic tier and showing the
tier number under the hand, 1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash (the Basic shortcuts).
Screen readers hear the tier name, e.g. "72o Trash", so the tier never relies on colour. A legend above the grid
pairs each number, name and colour swatch with the tier's one-line definition, e.g. "5 Trash: folds outside the big blind".
The colours are the `--tier-*` tokens in `:root` of `src/ui/app.css`. The tier cells are not selectable, and the
action legend, cell details and justification are hidden. Pressing "Tiers" again, or picking a seat or
situation, returns to the spot grid with the same spot and selection. `TierGrid` is shared with the Basic
feedback, which shows it compact with the learner's hand marked by bars.

Home's "Progress" entry opens `#/progress` (`src/ui/Progress.tsx`, figures in `src/core/mastery/mastery.ts`). It
states "Progress is stored on this device only." and "Safari can clear this data when the app goes unopened for
weeks.", then "Current rank:" with the readiness rank and, beside it, "Best:" with the highest rank ever reached (as on
Home). The readiness rank is Novice, Apprentice, Regular, Solid or Casino-ready
(`src/core/rank/rank.ts`), recomputed from the counted answers after every answer: Apprentice needs at least 100 Basic
cards with at least 85.0% of the last 100 Correct or Acceptable; Regular needs Apprentice, levels 1 to 3 unlocked and
at least 85.0% of the last 100 Advanced cards; Solid needs Regular, all 6 levels unlocked and at least 90.0% of the
last 200 Advanced cards; Casino-ready needs Solid, at least 95.0% of the last 200 Advanced cards, all 8 situations
among those 200 cards and no Major error in the last 100 Advanced cards. Each percentage is compared on the unrounded
ratio, and a time-out counts as Wrong but never as a Major error. Below them, "Next rank:" names the rank above the
current rank (never the best) and lists each condition of its rule with the current value, the threshold and a ✓ or ✗
mark read out as "Met:" or "Not met:", e.g. "Basic cards answered: 0 (needs 100)" or "Levels 1 to 3 unlocked: no (2 of
3)" (`src/core/rank/next-rank.ts`); at Casino-ready it reads "Top rank reached" instead. It then shows
mastery for 12 categories: Basic, Advanced overall, Early, Middle, Late, Blinds and Level 1 to
Level 6. Seat-group and level rows hold Advanced cards only. Mastery is the accuracy, with its Acceptable count,
over the category's last 50 counted answers, beside the number of cards it is based on; below 10 cards it reads
"Not enough cards yet". Focus answers count as Advanced cards in Advanced overall, seat-group and level mastery and
in the rank; retry-flagged answers and lesson practice answers are left out everywhere. A "Missed-card recall" section (`src/core/recall/recall.ts`) follows: the accuracy,
with its Acceptable count, on the first review of each card after a Wrong answer (a card is a Basic hand, or a hand
in one Advanced spot). The review is the card's next answer outside a lesson; retry answers are left out, lesson
Wrongs count as misses, and each answer reviews at most one miss. Beside it is the number of reviews it is based on,
e.g. "2 reviews", and the line "Target: 80%." with "Target met" when the unrounded ratio is at least 80% or "Below
target" otherwise. With 0 reviews it reads "— (0 Acceptable)" and "Target: 80%" with no mark. A "Levels" list then shows each level's situations and whether it is unlocked or
locked. A "Decks" section (`src/core/deck/deck-history.ts`, `src/ui/DeckChart.tsx`) ends the screen. "Cards
answered" counts every counted answer: retry and lesson answers are left out, and answers of discarded and unfinished
decks count. "Decks finished" counts the finished decks, ended early or not. A line chart then shows the accuracy of
each of the last 30 finished decks by start time, oldest to newest, computed like the deck summary (retry answers
left out). A finished deck with 0 answers keeps its place but plots no point. With no point the chart reads "Finish a
deck to see its accuracy here." The chart is hidden from screen readers, which get a visually hidden table of the same
points ("Deck 1", "Deck 2", … with each percentage). Invalid stored deck records are skipped, and a deck finished in
the session counts at once.

Home's "Settings" entry, the last one, opens `#/settings` (`src/ui/Settings.tsx`). Its "Deck size" choice offers 10,
20, 30 or 50 cards, 20 by default. A pick is saved at once on this device, with no Save step, and survives a relaunch.
Drills read it through `useSettings()` (`src/ui/stored-settings.tsx`), and it applies from the next deck; a deck in progress or
resumed keeps its size. Under it, "Answer timer" offers Off, 3 s, 5 s or 10 s, Off by default, also saved at once and
kept across a relaunch. With a 3, 5 or 10 s timer, each Basic, Advanced and Focus deck card shows a countdown ("3 s
left", whole seconds rounded up) at the right end of its progress line (`role="timer"`, never announced each second,
no animation). The countdown starts when the card is shown and stops once it is answered. The countdown
pauses while the app is hidden (app switched away, tab in the background, phone locked) and resumes with the same
time left when the app is shown again, so a card never times out while hidden; with the timer on, the stored answer
time leaves out the hidden time (a time-out stores the timer length). At zero the card times out
with the "Time's up" feedback and counts as Wrong, so it gets a retry card like any Wrong answer. The timer is read
when a deck starts, and a deck keeps its timer to the end, also when it is resumed (the unfinished-deck slot stores
it); a change applies from the next deck. Lesson practice is never timed.
The countdown (`src/ui/countdown.ts`, arithmetic in `src/core/timer/countdown.ts`) reads an injectable clock, so
tests drive it with a fake one; the clock also reports page visibility (`visibilitychange`).

At the bottom of Settings, "Reset progress" asks for confirmation first ("Reset progress?"), naming what is deleted.
Cancel deletes nothing. Reset deletes your answers, schedules, levels, ranks (the best rank included), lesson ticks,
deck history and any unfinished deck on this device in one transaction (`AppStorage.resetProgress()`), keeps the deck
size and answer timer, and returns to Home at rank Novice with Learn marked "Start here". If the delete fails, nothing
is deleted and the confirmation says "Progress couldn't be reset. Nothing was deleted." Another open window of the app
is not told about the reset.

Each screen or state also adds one `SWEEP_STATES` entry in `e2e/layout-sweep.spec.ts`. For every entry
the sweep runs axe, checks there is no horizontal scroll at 320, 375, 390, 768, 1024, 1280 and 1440 px,
checks every visible control is at least 44 × 44 CSS px, checks every request goes to the app's own
origin, and (for `drillCard` states) checks the page fits without vertical scrolling at 375 × 667 and at
the project viewport. The helpers live in `e2e/support/layout.ts`.

DOM component tests opt in to happy-dom with `// @vitest-environment happy-dom` as the first line of the
file and render with `react-dom/client` and `act`.

## Look and feel

Colours follow TLH Trainer's dark palette (page `#0e0f12`, text `#f2f3f5`) and the `system-ui, sans-serif` font
stack. No web fonts are loaded or bundled. All colours are tokens in the single `:root` block at the top of
`src/ui/app.css`; every other rule (and `src/ui/DeckChart.tsx`) uses them only through `var(--…)`, which
`src/ui/palette.acceptance.test.tsx` enforces along with WCAG AA contrast for the text, badge and chart pairs.

Motion is kept short: a dealt card's hole cards and the answer feedback fade in for 150 ms (at most 200 ms, the
`--motion-duration` token in `src/ui/app.css`), and nothing else animates. With reduced motion turned on in the
system settings, both appear instantly. The shared layout sweep fails on any other motion.

`src/ui/__snapshots__/home.html` is the approved Home snapshot: first-run Home with the app.css rules that apply to
it. After a deliberate change to Home or those rules, update it with `npx vitest run src/ui/palette -u`, then open
the file at 375 × 667 and 1280 × 800 and re-approve it before merging. CI never writes snapshots, so a stale file
fails `npm test`.

## Lessons

Home's first entry, Learn (`#/learn`), lists the lessons in number order: "1 Hand tiers",
"2 Position and seat groups", "3 Folded to you", "4 Behind limpers", "5 Facing a raise", "6 Re-raises" and
"7 Playing the blinds". Picking one opens it at page 1 with its position
("1 / 4"); Previous and Next move between pages, and All lessons returns to the list.

Lesson 1's last page has "Start practice". It deals 5 Basic cards with no hand class repeated
(`src/core/lesson/practice.ts`) and shows the count ("1 / 5"). Each card uses the Basic drill's card view, tier
answers and feedback. Every answer is saved in the background as an answer record with mode `lesson` and the
lesson id (no deck id), and its `basic:<hand>` schedule is updated like a drill card's
(`src/storage/store-answer.ts`); a failed save is logged and the practice goes on. Each saved practice answer
also updates the session's answers and schedules, so the next drill deck sees it: a hand missed in practice is
due first, and a hand answered Correct is not dealt again as a new card. The 5th card's Continue
returns to the lesson list.

Lessons 2 and 3 end in 5 Advanced practice cards instead, whatever levels are unlocked. Each card is in a
drillable unopened spot with every seat before the learner folding, and no card (`adv:<seat>:unopened:<class>`)
repeats within the 5 (`dealAdvancedPractice`; the situations per lesson are `LESSON_PRACTICE_SITUATIONS`). The
cards use the Advanced drill's card view without its heading, its legal answers and its feedback. Each answer is
saved with mode `lesson`, the lesson id and the spot, and its `adv:<seat>:unopened:<class>` schedule is updated
like an Advanced drill card's. Lesson practice answers never count towards level unlocks.

Lesson 4 ends in 5 Advanced cards in drillable limpers spots, each with its prior action (1 to 3 limpers, the
SB completing); in the BB the answers are Check and Raise. Lesson 5 ends in 5 cards in drillable raise and
raise-and-calls spots, each with its prior action (an opener, with limpers before it or callers after it), and
the spot is picked uniformly from both situations' spots. Like lessons 2 and 3, these cards are dealt whatever
levels are unlocked, recorded with mode `lesson`, and scheduled under `adv:<seat>:<situation>:<class>`.

Lesson 6 ends in 5 Advanced cards in drillable re-raise and re-raise-not-mine spots (never UTG or UTG+1
re-raise-not-mine), and lesson 7 in drillable blind-defence-early and blind-defence spots with the learner in the
SB or BB. Both carry their prior action (your raise and a later re-raise; a raise and a re-raise before you; one
raise into the blinds), are dealt whatever levels are unlocked, recorded with mode `lesson`, and scheduled under
`adv:<seat>:<situation>:<class>`. In re-raise spots the Raise answer is the cap, the fourth bet. A re-raise card holds
only a hand the learner would have raised first (`reRaiseHands`: the seat's unopened raises; for the BB, its raises
behind limpers).

Answering the 5th practice card completes the lesson, whatever the grades; leaving before then does not.
Learn then shows a tick with the text "Completed" next to the lesson, and right after the 5th Continue a
"<title> completed" line ("Hand tiers completed") above the list. The tick is stored as
`{ lessonId, completedAt }` (epoch ms) under the lesson id in the `lessonTicks` store
(`src/storage/store-lesson-tick.ts`). A replay keeps the first completion time. Ticks survive restarts and
are cleared only by a progress reset; an invalid stored tick is ignored until the lesson is completed again.

Any lesson can be reopened and replayed at any time, completed or not, and it always starts at page 1. Each
Start practice deals 5 cards from a new seed (`nextAppSeed` in `src/core/random/random.ts`, which never repeats
the previous seed). A replay's answers are recorded and scheduled like any practice, and the first tick is kept.

Lessons are data in `src/core/lesson/lessons.ts`, typed by `src/core/lesson/lesson.ts`. Each page is
paragraphs of text and structured references: a tier example (hand class and tier), an action example
(seat, situation, hand class and action), a tier definition, or a seat reference, which names a seat with its
group ("UTG+1 (Early)") and is not a chart example. The text shows each reference, so tier
names, chart actions and hand classes are never typed as free text. The content tests
`src/core/lesson/lessons.content.test.ts`, `lessons-2-3.content.test.ts`, `lessons-4-5.content.test.ts` and `lessons-6-7.content.test.ts` fail when an example disagrees
with the bundled chart or tiers, when a lesson has fewer than 3 or more than 6 pages, when a page has more
than 120 words, or when a lesson has no chart example.

## Pure modules

Pure logic (chart reading, tiers, grading, scheduling and the like) lives in `src/core/`. A lint rule
stops these files from importing React, UI or storage code and from using DOM APIs such as
`document`, `window`, `navigator` or `localStorage`, so they run and test in plain Node.

## Storage

Progress is stored only on this device, in the browser's IndexedDB database `limitflash`, and is never
sent anywhere. On first launch the app asks the browser once to keep its storage
(`navigator.storage.persist`), records the answer and never asks again; it works whether or not the
browser agrees.

Each drill deck stores a deck record in the `decks` store when it starts (id `deck-<start ms>-<seed>`, mode,
size 20, start time, no end time, status in-progress). Each answer record carries the deck id and is saved
before its feedback is shown; the card's schedule and the unfinished-deck slot (the deck's card list, the
count answered in played order and the deck's `retries` entries, each a retry card with its index in the
played order, in `progress/unfinishedDeck`) are then written in the background. Each answer record carries
`retry` (true for a retry card), and a retry answer writes no schedule. If an answer can't be
saved the error is logged and the feedback still shows. When the last card is continued the deck record is
set to `finished` with its end time; the unfinished-deck slot is left as written. Deck records are kept until a
progress reset. `e2e/deck-storage.spec.ts` answers 3 cards, closes the page and reads the records back.

While the unfinished-deck slot holds a valid deck whose record is in-progress, with at least one answer and at
least one card left, Home shows a "Resume deck" link above the activities, described by the deck's mode and the
cards left ("Advanced · 15 cards left" or "Focus · 17 cards left", retry cards added so far included). A Focus
deck resumes with its filter. It opens `#/resume`, which continues
the same deck from the stored card list, retries and position (nothing is re-dealt) with the next unanswered
card; the progress count and the summary include the answers given before closing. Home updates as you play, so
it is right after Back to Home without a relaunch. The slot and its deck record are checked field by field on
launch (`resumableDeck` in `src/core/deck/resume.ts`); an invalid slot is ignored, logged once and left in place.
Opening Basic or Advanced drill, or pressing Start on the Focus drill chooser, while Home offers "Resume deck"
first asks "Discard the unfinished deck?" with
the deck's mode and cards left, before any card is dealt. "Yes, discard it" stores that deck's record as
`discarded` with its end time and no summary, keeps its answers (they still count toward levels and schedules) and
starts the new deck, which replaces the slot. "No, keep it" returns to Home, which still offers "Resume deck". A
deck with no answers is replaced without asking. `e2e/deck-resume.spec.ts` closes an Advanced
deck after 5 answers, resumes it from Home at "5 / 20" and finishes it.

The best rank is stored as its rank id (`novice` … `casino-ready`) in `progress/highestRank`. Each answer record
is written in the same IndexedDB transaction as the best rank, which keeps the higher of the stored best and the
best after that answer, so the two can't get out of step and the stored best never goes down. A learner whose
answers were stored before the slot existed starts with their current rank as their best; it is saved with the next
answer. An invalid slot is ignored, logged once and replaced by the next answer. A progress reset clears it.

The code lives in `src/storage/` behind the `ProgressStore` interface (`src/storage/progress-store.ts`),
which `src/core/` never imports. Unit tests run against fake-indexeddb, and
`e2e/storage-restart.spec.ts` saves progress, restarts the browser on the same profile and reads it back.

The database version is the schema version, now 2: its 1→2 step adds `retry: false` to every stored answer
record (record schema version 2). Each new version appends one migration step to
`APP_SCHEMA` in `src/storage/progress-store.ts`; earlier steps never change. When the app opens an older
store, every due step runs in order inside one upgrade transaction, so a step that fails leaves the data
and the version as they were. Each new step needs a fake-indexeddb fixture test like
`src/storage/migrations.acceptance.test.ts`, which migrates a version 1 store with 1,000 records.

On launch, `StorageGate` (`src/ui/StorageGate.tsx`) loads the stored progress before Home appears, and
every answer record read back must pass `isAnswerRecord`. If IndexedDB is missing or the database cannot
be opened (including a newer schema version or a failed migration), the app shows "Progress won't be
saved on this device" above every screen and runs on an in-memory store with the same `ProgressStore`
interface, so drills still work; answers saved there last only until the app closes. If the database opens
but progress cannot be read or a record is invalid, the app shows "Your progress couldn't be loaded" with
Retry, which loads again, and Reset, which first asks for confirmation naming what will be deleted. Reset
keeps settings that can be read; otherwise they return to the defaults (deck size 20, timer Off). Settings
that can't be read while progress can are replaced by the defaults without a message, and nothing is
deleted. `e2e/support/storage-faults.ts` puts a browser into either state for the e2e tests.

## Randomness

Every random choice goes through the seeded random source in `src/core/random/random.ts`:
`createRandom(seed)` gives a reproducible stream (`nextUint32`, `int(n)`, `pick(items)`), and the app
seeds it with `clockSeed()`. Tests pass a fixed seed. Lint fails on `Math.random` or any
`getRandomValues` call in every other file. The same seed always gives the same values, and a test
pins the first values for a few seeds, so changing the generator is a deliberate change.

## Bundled chart

`src/core/chart/full-ring.json` is a byte-for-byte copy of TLH Trainer's full-ring preflop chart.
Do not edit it by hand, and Prettier skips it. `src/core/chart/full-ring.manifest.json` records its
source path, format, version and SHA-256 checksum. `npm test` fails when the file's SHA-256 differs
from the manifest. `src/core/chart/full-ring.expected.tsv` holds every cell as TLH Trainer reads it,
and a test checks that the reader in `src/core/chart/` returns the same values.

`npm run chart:refresh`, run as `npm run chart:refresh -- <path to TLH Trainer>` (a relative path is
taken from your shell's directory), copies `<path>/src/advice/charts/full-ring.json` byte for byte into
`src/core/chart/full-ring.json` and writes its version and SHA-256 to the manifest. It refuses any chart that is not format
`tlh-preflop-chart` version 1, or that the app's chart reader rejects, and then leaves both files
unchanged. When the copied chart differs from the old one, `npm test` fails on purpose until you
review the change: update the pinned SHA-256 in `src/core/chart/full-ring.manifest.test.ts` and
regenerate `src/core/chart/full-ring.expected.tsv` from TLH Trainer.

`classifyPriorAction` in `src/core/prior-action/prior-action.ts` gives the situation of the actions
before the learner by TLH Trainer's `situationOf` rules. `src/core/prior-action/situation-parity.tsv`
holds prior actions labelled by TLH Trainer itself, and a test checks the classifier against every
row. Every Advanced prior-action generator is checked against the classifier.

## Coverage

`npm test` fails when line coverage is below **90%** in `src/core/` or below **70%** overall.

## CI

GitHub Actions runs lint and typecheck, unit tests with coverage, and e2e as parallel jobs on every
push and pull request. Any failing job fails the run. On a push to `main`, three more jobs follow once
all three pass: `pages-build`, `deploy` and `deployed-smoke` (see Deployment).

## Deployment

The app is published to GitHub Pages at https://gregswhiteaz.github.io/limitflash/. It deploys
only from a push to main whose checks pass: the `pages-build` job needs the lint and typecheck, unit
and e2e jobs, builds the app and uploads `dist/` as the `github-pages` artifact. It has no Pages or
OIDC permission. The `deploy` job then publishes that artifact and is the only job that can write to
Pages. Then the `deployed-smoke` job opens the live site and checks that Home shows "LimitFlash".
Runs for pull requests and other branches never deploy, and a failing check leaves the published site
unchanged.

If `deploy` fails after `pages-build` succeeded, for example with a Pages service error, use
**Re-run failed jobs** on that run. It deploys the artifact that is already uploaded. Do not use
**Re-run all jobs**: it uploads a second `github-pages` artifact and the deploy then fails. The
artifact expires after one day; after that, push a new commit to `main` instead.

Vite's `base` is `/limitflash/`, so `npm run dev` serves at `http://localhost:5173/limitflash/` and
`npm run preview` at `http://localhost:4173/limitflash/`; opening `/` redirects there.
`e2e/pages-base-path.spec.ts` checks that every asset loads under `/limitflash/` and walks the
Home → Basic drill → Continue → Home journey there.

Install as an app: `npm run build` emits `manifest.webmanifest` and the 180, 192, 512 and maskable
512 px icons, all made from the logo `src/assets/limitflash-logo.jpg` by `tools/pwa/install-plugin.ts`,
and links them from `index.html`. The logo is a variant of TLH Trainer's; `node tools/pwa/make-logo.ts`
remakes it from `../limitholdem/src/assets/tlh-logo.jpg` and is run by hand, not by the build. On macOS,
install the deployed site with Chrome's Install (address bar, or ⋮ > Cast, save and share > Install
page as app) or with Safari's File > Add to Dock; on iOS, use Safari's Share > Add to Home Screen.
The app then opens in its own window without browser controls. `npm run dev` has no manifest; try
installs on `npm run preview` or the live site.

Privacy: the app requests only its own origin: no analytics, tracking, fonts or scripts from other
sites. `npm run build` adds a meta Content-Security-Policy to `index.html` from
`tools/privacy/csp-plugin.ts` that allows scripts, styles, images, connections, workers and the
manifest only from the app's own origin (GitHub Pages cannot send headers); `npm run dev` has no CSP.
`e2e/privacy.spec.ts` checks that the browser blocks and reports a fetch, script or image from
another origin and that Home and every screen request only the app's origin;
`tests/privacy/privacy-build.acceptance.test.ts` checks the policy and scans the build for
third-party URLs. Playwright sets `bypassCSP: true` for every other spec, because some inject inline
styles or scripts; `e2e/privacy.spec.ts` and the CSP check in `e2e/deployed.spec.ts` turn it off.

Offline: the production build includes a service worker, `sw.js`, written by
`tools/pwa/precache-plugin.ts`. On the first visit it caches every built file (HTML, scripts with the
bundled chart, styles, manifest and icons), so the app opens and runs with no network afterwards. It
is scoped to `/limitflash/`, so open the URL with the trailing slash. When a new deploy has
downloaded, Home shows "Update available" with a Reload button. Reload switches only that window to
the new version; other windows, and a deck in progress, are never reloaded. Otherwise the new version
starts at the next launch once every LimitFlash window has closed, and it then replaces the old cache.
A deck in progress keeps running on its version to the last card, even when another window reloads
into the new one, and Home offers the update after the deck; `e2e/update.spec.ts` checks this.
Stored progress is kept, and migrated when the new version's data format is newer. `npm run dev` registers no worker; try offline on `npm run preview` (visit,
switch DevTools to Offline, reload). `npm run e2e` plays a Basic deck, an Advanced deck, lesson 1,
the Chart and Progress with the network off, and `e2e/update.spec.ts` serves one build and then a
newer one from test-only `vite preview` servers on ports 4175 (Chromium) and 4176 (WebKit), built into
the git-ignored `dist-update/`. `npm run e2e:slow` checks that Home is interactive within 2 s
of an offline launch.
