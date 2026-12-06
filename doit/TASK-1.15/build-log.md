## BUILD (revised spec, A-2 option 1)
- Added the comment after `const DRAWS = 10_000;` and changed the three 10,000-draw `it` closers (tests at lines 22, 61, 92) from `});` to `}, 30_000);`. UTG+1 test untouched.
- `npm run format`: no further changes. `npm run lint`: clean (eslint + prettier --check). `npm run typecheck`: clean.
- `npm test`: 61 files, 257 tests passed; raise tests 1381 ms / 1 ms / 827 ms / 102 ms.
- SPEC-01: `grep -c "}, 30_000);"` prints 3; `DRAWS = 10_000` at line 9. SPEC-03: diff shows 3 `-});` and 4 `+` lines (comment + 3 closers).
