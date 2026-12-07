# Fix brief — TASK-7.6 (recorded deviation from locked spec, autopilot)

## DEV-1 (resolves blocked.json SPEC-07 / A-6 / R1.4)
A-6 required a stored prior to be ≤ 9 entries in strictly ascending seat order. The app's own BB re-raise cards
(bbReRaiseStory, src/core/deal/advanced-card.ts:75-84; dealable at level 5) store 10–12 entries with seats repeating
after BB, so such decks could never be resumed — contradicting AC#1/AC#2.
Decision (builder's option a, auto-accepted): a stored prior is valid when it is an array of at most 12 objects with
exactly the keys {seat, kind}, seat in SEATS and kind in ACTION_KINDS; no ordering rule. A Basic card's prior must be [].
SPEC-07's single-violation cases use an unknown seat, an unknown kind, an extra key, or 13 entries instead of
"seat out of order". Add one SPEC-07 case proving a real BB re-raise prior (from bbReRaiseStory) validates.
Reviewers and judge: judge this deviation on substance.
