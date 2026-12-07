# Q&A — TASK-7.2 (autopilot)

## Q-1 — Public API shape
Recommended (a): buildBasicDeck({size, schedules, now, seed}) → BasicDeckCard[]; buildAdvancedDeck({size, schedules, unlocked, now, seed}) → AdvancedDeckCard[]; cards are BasicCard / DealtAdvancedCard + key + origin ('due'|'new'|'soonest'); also dueShare(size) and parseCardKey(key) in schedule.ts. Alternatives: single buildDeck union; compute unlocks inside; plan/deal split. No stored format changes.
**Answer: auto-accepted (recommended)**

## Q-2 — What "never answered" means
Recommended (a): no schedule under the card's key (answer history not read), so decks are always full. Alternative (b) also counts answer records, which would drop cards answered in today's non-deck drills (no schedules written) out of decks for good.
**Answer: auto-accepted (recommended)**
