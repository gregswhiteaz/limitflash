import { expect, it } from 'vitest';
import type { Seat, Situation } from '../chart/chart';
import {
  classifyPriorAction,
  EARLY_RAISERS,
  type PriorAction,
  type PriorActionType,
} from './prior-action';

/** 'UTG:raise UTG+1:fold' → [{ seat: 'UTG', type: 'raise' }, { seat: 'UTG+1', type: 'fold' }]; '' → []. */
const actionsOf = (tokens: string): PriorAction[] =>
  tokens === ''
    ? []
    : tokens.split(' ').map((token) => {
        const [seat, type] = token.split(':');
        return { seat: seat as Seat, type: type as PriorActionType };
      });

const cases = (list: readonly [Seat, string, Situation][]) => {
  for (const [learner, tokens, expected] of list) {
    expect(classifyPriorAction(actionsOf(tokens), learner), `${learner} ${tokens}`).toBe(expected);
  }
};

it('only a call by another seat makes limpers and folds may be left out', () => {
  cases([
    ['UTG', '', 'unopened'],
    ['MP', 'UTG:fold UTG+1:fold MP:call', 'unopened'],
    ['MP', 'UTG:call', 'limpers'],
    ['CO', 'MP:raise', 'raise'],
    ['CO', 'UTG:fold UTG+1:fold MP:raise LJ:fold HJ:fold', 'raise'],
  ]);
});

it('a blind facing one raise reads by the raiser whatever limps or calls surround it', () => {
  cases([
    ['BB', 'UTG:raise UTG+1:call', 'blind-defence-early'],
    ['SB', 'UTG:call BTN:raise', 'blind-defence'],
    ['BB', 'MP:call CO:raise BTN:call', 'blind-defence'],
  ]);
});

it('limps before the raise are not callers and calls after it are', () => {
  cases([
    ['CO', 'UTG:call UTG+1:call MP:raise', 'raise'],
    ['CO', 'UTG:call MP:raise LJ:call', 'raise-and-calls'],
    ['CO', 'UTG:raise UTG+1:call MP:call', 'raise-and-calls'],
  ]);
});

it("three raises split on the learner's raise and a learner's limp is not a raise", () => {
  cases([
    ['HJ', 'UTG:raise MP:raise LJ:raise', 're-raise-not-mine'],
    ['HJ', 'HJ:raise CO:raise BTN:raise', 're-raise'],
    ['UTG', 'UTG:call MP:raise CO:raise', 're-raise-not-mine'],
    ['BB', 'UTG:call BB:raise UTG:raise', 're-raise'],
  ]);
});

it('EARLY_RAISERS matches TLH full-ring and the actions are not mutated', () => {
  expect(EARLY_RAISERS).toEqual(['UTG', 'UTG+1', 'MP', 'LJ']);
  const actions = Object.freeze(
    actionsOf('UTG:call MP:raise LJ:call').map((a) => Object.freeze(a)),
  );
  const copy = structuredClone(actions);
  expect(classifyPriorAction(actions, 'CO')).toBe('raise-and-calls');
  expect(actions).toEqual(copy);
});
