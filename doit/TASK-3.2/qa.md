# Q&A — TASK-3.2 (autopilot)

## Q-1 — Practice count (description "<answered> / 5" vs AC#1 "1 / 5")
Recommended: position of the card being answered, "1 / 5" … "5 / 5", kept while its feedback shows (matches AC#1 and the lesson page "1 / 4"). Alternatives: answered-so-far "0 / 5"; "Card 1 of 5".
**Answer: auto-accepted (recommended)** — position "1 / 5" … "5 / 5".

## Q-2 — Practice text
Recommended: last-page button "Start practice"; practice h1 "Hand tiers practice" (`<lesson title> practice`, reused by lessons 2–7). Alternatives: "Practise"/"Continue"; "Practice"/"Hand tiers".
**Answer: auto-accepted (recommended)** — "Start practice" and "Hand tiers practice".

## Unlock — e2e/layout-sweep.spec.ts
Additive only (2 new states + one `expect` line in "Hand tiers last page" for the Start practice button). Unlocked under its 11 owners.
**Answer: auto-accepted (recommended)**
