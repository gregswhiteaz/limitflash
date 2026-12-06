import { expect, it } from 'vitest';
import type { ChartAction, SpotId } from '../chart/chart';
import { ANSWER_NAMES, ANSWERS, answerFor, chartAnswer, legalAnswers } from './answer';

const ACTIONS: readonly ChartAction[] = ['fold', 'call', 'raise'];
const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };
const SB_UNOPENED: SpotId = { seat: 'SB', situation: 'unopened' };

it('answerFor turns fold and call into check only in BB limpers', () => {
  expect(ACTIONS.map((action) => answerFor(BB_LIMPERS, action))).toEqual([
    'check',
    'check',
    'raise',
  ]);
  const owing: readonly SpotId[] = [
    { seat: 'SB', situation: 'limpers' },
    { seat: 'BB', situation: 'blind-defence' },
    { seat: 'BB', situation: 're-raise' },
    { seat: 'BB', situation: 're-raise-not-mine' },
    { seat: 'BB', situation: 'blind-defence-early' },
    SB_UNOPENED,
  ];
  for (const spot of owing) {
    expect(
      ACTIONS.map((action) => answerFor(spot, action)),
      `${spot.seat} ${spot.situation}`,
    ).toEqual(['fold', 'call', 'raise']);
  }
  expect(legalAnswers({ seat: 'UTG', situation: 'raise' })).toEqual(['fold', 'call', 'raise']);
});

it('chartAnswer drops an alternative that maps onto the answer', () => {
  expect(
    chartAnswer(BB_LIMPERS, { action: 'call', borderline: true, alternative: 'fold' }),
  ).toEqual({
    answer: 'check',
    alternative: null,
  });
  expect(chartAnswer(BB_LIMPERS, { action: 'fold', borderline: false, alternative: null })).toEqual(
    {
      answer: 'check',
      alternative: null,
    },
  );
  expect(
    chartAnswer(SB_UNOPENED, { action: 'call', borderline: true, alternative: 'fold' }),
  ).toEqual({
    answer: 'call',
    alternative: 'fold',
  });
});

it('answers are ordered Fold, Check, Call, Raise with their names', () => {
  expect(ANSWERS).toEqual(['fold', 'check', 'call', 'raise']);
  expect(ANSWERS.map((a) => ANSWER_NAMES[a])).toEqual(['Fold', 'Check', 'Call', 'Raise']);
});
