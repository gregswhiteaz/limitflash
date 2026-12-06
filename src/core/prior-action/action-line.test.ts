import { expect, it } from 'vitest';
import { SEATS, type Seat } from '../chart/chart';
import { actionLine } from './action-line';
import type { ActionKind, SeatAction } from './seat-action';

const a = (seat: Seat, kind: ActionKind): SeatAction => ({ seat, kind });
const folds = (from: Seat, to: Seat): SeatAction[] =>
  SEATS.slice(SEATS.indexOf(from), SEATS.indexOf(to)).map((seat) => a(seat, 'fold'));

it("actionLine names non-fold actions in acting order, the learner as You, and ends with the learner's seat", () => {
  const rows: readonly (readonly [readonly SeatAction[], Seat, string])[] = [
    [
      [...folds('UTG', 'MP'), a('MP', 'limp'), a('LJ', 'fold'), a('HJ', 'limp')],
      'CO',
      "MP limps, HJ limps. You're on the CO.",
    ],
    [
      [a('UTG', 'raise'), a('UTG+1', 'fold'), a('MP', 'call'), ...folds('LJ', 'CO')],
      'CO',
      "UTG raises, MP calls. You're on the CO.",
    ],
    [
      [
        ...folds('UTG', 'HJ'),
        a('HJ', 'raise'),
        a('CO', 'fold'),
        a('BTN', 're-raise'),
        a('SB', 'fold'),
        a('BB', 'fold'),
      ],
      'HJ',
      "You raise, BTN re-raises. You're on the HJ.",
    ],
    [
      [a('UTG', 'raise'), a('UTG+1', 'fold'), a('MP', 're-raise'), a('LJ', 'fold')],
      'HJ',
      "UTG raises, MP re-raises. You're on the HJ.",
    ],
    [folds('UTG', 'BTN'), 'BTN', "Folded to you. You're on the BTN."],
    [[...folds('UTG', 'SB'), a('SB', 'complete')], 'BB', "SB completes. You're on the BB."],
    [
      [...folds('UTG', 'MP'), a('MP', 'raise'), a('LJ', 'fold')],
      'HJ',
      "MP raises. You're on the HJ.",
    ],
    [
      [...folds('UTG', 'BTN'), a('BTN', 'raise'), a('SB', 'fold')],
      'BB',
      "BTN raises. You're on the BB.",
    ],
    [[a('UTG', 'raise'), ...folds('UTG+1', 'SB')], 'SB', "UTG raises. You're on the SB."],
  ];
  for (const [prior, seat, line] of rows) {
    expect(actionLine(prior, seat)).toBe(line);
    expect(line.replace('Folded to you. ', '')).not.toMatch(/fold/i);
  }

  expect(actionLine([a('UTG', 'limp')], 'CO')).toBe("UTG limps. You're on the CO.");
  expect(actionLine([a('UTG', 'complete')], 'CO')).toBe("UTG completes. You're on the CO.");
  expect(actionLine([a('UTG', 'call')], 'CO')).toBe("UTG calls. You're on the CO.");
  expect(actionLine([a('UTG', 'raise')], 'CO')).toBe("UTG raises. You're on the CO.");
  expect(actionLine([a('UTG', 're-raise')], 'CO')).toBe("UTG re-raises. You're on the CO.");
  expect(actionLine([a('HJ', 'raise')], 'HJ')).toBe("You raise. You're on the HJ.");
});

it('actionLine handles no prior action, folds only, the learner not first and a seat acting twice', () => {
  expect(actionLine([], 'UTG')).toBe("You're first to act. You're on the UTG.");
  const sevenFolds = folds('UTG', 'SB');
  expect(sevenFolds).toHaveLength(7);
  expect(actionLine(sevenFolds, 'SB')).toBe("Folded to you. You're on the SB.");

  const twice = Object.freeze([
    a('UTG', 'limp'),
    ...folds('UTG+1', 'HJ'),
    a('HJ', 'raise'),
    ...folds('CO', 'BB'),
    a('BB', 'fold'),
    a('UTG', 're-raise'),
  ]);
  const copy = structuredClone([...twice]);
  expect(actionLine(twice, 'HJ')).toBe("UTG limps, you raise, UTG re-raises. You're on the HJ.");
  expect([...twice]).toEqual(copy);
});
