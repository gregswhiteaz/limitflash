# Changes — TASK-1.9

- `src/core/record/answer-record.ts` — created: `RecordMode`, `RECORD_MODES`, `TIME_OUT_ANSWER`, `RecordedAnswer`, `ANSWER_RECORD_VERSION`, `AnsweredCard`, `AnswerRecord`, `buildAnswerRecord` (grades via `gradeBasic`/`gradeAdvanced`, time-out → Wrong/not Major, input checks with `RangeError`).
- `src/core/chart/full-ring.ts` — modified: exports `FULL_RING_CHART_VERSION` read from `full-ring.manifest.json`.
- `src/core/record/answer-record.test.ts` — created: acceptance tests SPEC-01..06 (6 tests).
- `src/core/record/answer-record-rules.test.ts` — created: unit tests SPEC-07..09 (3 tests).

No new dependencies.
- CI run 47643295346 on c0147b6
