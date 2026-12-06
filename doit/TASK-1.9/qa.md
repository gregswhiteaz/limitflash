# Q&A: TASK-1.9 (autopilot)

Every ask item below is part of the stored data format. Autopilot took the Recommended option for each one; the user did not answer them. They are listed for review in the final autopilot report.

## Q-1: Field names and the null rule (D-1, D-7)
**Answer: auto-accepted (recommended).**
- Fields: `schemaVersion, answeredAt, mode, hand, cards, spot, answer, grade, major, answerMs, timedOut, chartVersion, deckId, lessonId`.
- Every key is always present; a missing value is `null`.
- Modes are `basic|advanced|focus|lesson`.
- `spot` is `{seat, situation}` or `null`.

## Q-2: Time encoding
**Answer: auto-accepted (recommended).** `answeredAt` is an integer of epoch milliseconds.

## Q-3: Answer encoding, including "Time-out"
**Answer: auto-accepted (recommended).** Answers are lower-case ids (`'playable'`, `'raise'`), plus the literal `'Time-out'` (`TIME_OUT_ANSWER`).

## Q-4: Card encoding
**Answer: auto-accepted (recommended).** Cards are stored as `['Ah','Kh']` strings from `formatCard`.

## Q-5: Schema version
**Answer: auto-accepted (recommended).** Every record carries `schemaVersion: 1` (`ANSWER_RECORD_VERSION`).

## Q-6: Deck or lesson id
**Answer: auto-accepted (recommended).** `deckId` and `lessonId` are two nullable strings, and exactly one is set: Lesson records use `lessonId`, all other modes use `deckId`.

## Detective notes (orchestrator)
- A-1..A-11 are accepted.
- Retry flag: Q-1 says every key is always present. TASK-7.5's retry flag would break that rule if it were optional. A note has been added to TASK-7.5: add `retry` as an always-present boolean, and either bump `schemaVersion` with a migration (default false), or have readers treat a missing value as false.
