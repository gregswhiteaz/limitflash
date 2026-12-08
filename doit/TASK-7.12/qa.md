# Q&A — TASK-7.12 (autopilot)

## Q-1 — Deck record format (persisted data)
Recommended: only Focus records get `filter: {group, level}` ('any' stored as 'any'); DECK_RECORD_VERSION stays 1; Basic/Advanced records and the slot unchanged; no IndexedDB schema change, no migration. **Answer: auto-accepted (recommended)**

## Q-2 — Focus deck id (persisted value)
Recommended: shared `deck-<startedAt>-<seed>`; TASK-10.1's old `focus-…` answers left untouched. **Answer: auto-accepted (recommended)**

## Q-3 — Resume deck / discard text (user-visible)
Recommended: "Focus · 17 cards left". **Answer: auto-accepted (recommended)**

## Q-4 — Summary (UX)
Recommended: unchanged "Deck complete" summary, no filter line. **Answer: auto-accepted (recommended)**

## Q-5 — Filter on the drill screen (UX, fit)
Recommended: not shown. **Answer: auto-accepted (recommended)**

## Q-6 — When the discard prompt shows (UX)
Recommended: after Start (chooser stays browsable; Yes starts the chosen deck). **Answer: auto-accepted (recommended)**

## Q-7 — Focus decks on Progress (user-visible)
Recommended: yes, they count in "Decks finished" and the chart (launch reader matches in-session recordDeck). **Answer: auto-accepted (recommended)**

## Q-8 — Re-pin TASK-10.1 locked test FocusDrill.drill.acceptance.test.tsx:89
Recommended: `/^focus-\d+-\d+$/` becomes `/^deck-\d+-\d+$/` plus a check that the answer's deckId equals the stored deck record's id; nothing dropped. **Answer: auto-accepted (recommended)**
