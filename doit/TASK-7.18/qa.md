# Q&A — TASK-7.18 (spike: Advanced edge-hand rule)

Chart facts (computed 2026-12-08 over the 47 drillable spots with spotHands' logic):
- As written (REQ-026.1), every candidate hand is an edge hand in 25 of 47 spots (all spots whose weakest played tier is Speculative or Trash: CO/BTN/SB unopened, all limper spots, HJ–BTN raise-and-calls, BB blind-defence-early, plus re-raise and BB spots where nearly every hand plays).
- "One tier weaker, but never Trash": tight spots unchanged (e.g. UTG unopened 41 edge hands); Speculative-weakest spots go from 169 to 73 edge hands; all-edge spots 25 -> 11 (re-raise spots, BB limpers, BB blind-defence, where nearly all candidates play).
- "Drop one tier weaker": also 11 all-edge spots, but UTG unopened shrinks to the 20 hands it plays (no close folds as edge).

## Q-1 — Edge-hand definition
User, 2026-12-08: **"One tier weaker, but never Trash"** — an edge hand is one whose action is call or raise, or whose tier is the weakest tier the spot plays or one tier weaker, except that a Trash hand that folds is never an edge hand.
