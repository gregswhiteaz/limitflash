# TASK-5.1 changes

- `src/core/prior-action/prior-action.ts` — new pure module: `PriorAction`, `PriorActionType`, `EARLY_RAISERS`, `classifyPriorAction` (TLH `situationOf` rules at 9 seats).
- `src/core/prior-action/situation-parity.tsv` — new TLH-labelled parity fixture (header + 66 rows), byte-identical to TLH's `situationOf` output from the spec's generation script.
- `src/core/prior-action/prior-action.test.ts` — new acceptance tests SPEC-01 … SPEC-06.
- `src/core/prior-action/prior-action-rules.test.ts` — new unit tests SPEC-07 … SPEC-11.
- `README.md` — one paragraph at the end of "Bundled chart" naming the classifier and its fixture (SPEC-13).

No new dependencies. The fixture generator script stays in the scratchpad, uncommitted.
