import { expect, it } from 'vitest';
import { ACTION_KINDS, toClassifierActions, type SeatAction } from './seat-action';

it('toClassifierActions keeps order and maps limp, complete and call to call and raise and re-raise to raise', () => {
  const actions: SeatAction[] = [
    { seat: 'UTG', kind: 'limp' },
    { seat: 'UTG+1', kind: 'fold' },
    { seat: 'MP', kind: 'call' },
    { seat: 'LJ', kind: 'raise' },
    { seat: 'HJ', kind: 're-raise' },
    { seat: 'SB', kind: 'complete' },
  ];
  const before = structuredClone(actions);

  expect(toClassifierActions(actions)).toEqual([
    { seat: 'UTG', type: 'call' },
    { seat: 'UTG+1', type: 'fold' },
    { seat: 'MP', type: 'call' },
    { seat: 'LJ', type: 'raise' },
    { seat: 'HJ', type: 'raise' },
    { seat: 'SB', type: 'call' },
  ]);
  expect(actions).toEqual(before);
  expect(toClassifierActions([])).toEqual([]);
  expect(ACTION_KINDS).toEqual(['fold', 'limp', 'complete', 'call', 'raise', 're-raise']);
});
