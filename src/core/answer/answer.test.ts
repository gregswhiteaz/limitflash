import { expect, it } from 'vitest';
import type { SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { ANSWER_NAMES, chartAnswer, legalAnswers, type Answer } from './answer';

const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };

function isBbLimpers(spot: SpotId): boolean {
  return spot.seat === 'BB' && spot.situation === 'limpers';
}

it('BB limpers offers exactly Check then Raise', () => {
  const answers = legalAnswers(BB_LIMPERS);
  expect(answers).toEqual(['check', 'raise']);
  expect(answers.map((a) => ANSWER_NAMES[a])).toEqual(['Check', 'Raise']);
});

it('every other drillable spot offers exactly Fold, Call, Raise', () => {
  const others = DRILLABLE_SPOTS.filter((spot) => !isBbLimpers(spot));
  expect(others).toHaveLength(46);
  expect(others).toContainEqual({ seat: 'SB', situation: 'unopened' });
  for (const spot of others) {
    const answers = legalAnswers(spot);
    expect(answers, `${spot.seat} ${spot.situation}`).toEqual(['fold', 'call', 'raise']);
    expect(answers.map((a) => ANSWER_NAMES[a])).toEqual(['Fold', 'Call', 'Raise']);
  }
});

it('BB limpers 72o, chart call, has chart answer Check', () => {
  const cell = readCell('BB', 'limpers', '72o');
  expect(cell).toEqual({ action: 'call', borderline: false, alternative: null });
  expect(chartAnswer(BB_LIMPERS, cell)).toEqual({ answer: 'check', alternative: null });
});

it('BB limpers QJs, chart R*/C, has chart answer Raise and alternative Check', () => {
  const cell = readCell('BB', 'limpers', 'QJs');
  expect(cell).toEqual({ action: 'raise', borderline: true, alternative: 'call' });
  expect(chartAnswer(BB_LIMPERS, cell)).toEqual({ answer: 'raise', alternative: 'check' });
});

it("every drillable cell's chart answer and alternative are among its spot's legal answers", () => {
  const answerTally: Record<Answer, number> = { fold: 0, check: 0, call: 0, raise: 0 };
  const alternativeTally: Record<Answer, number> = { fold: 0, check: 0, call: 0, raise: 0 };
  let cells = 0;
  for (const spot of DRILLABLE_SPOTS) {
    const legal = legalAnswers(spot);
    for (const hand of HAND_CLASSES) {
      const cell = readCell(spot.seat, spot.situation, hand);
      const { answer, alternative } = chartAnswer(spot, cell);
      const where = `${spot.seat} ${spot.situation} ${hand}`;
      cells += 1;
      expect(legal, where).toContain(answer);
      expect(alternative !== null, where).toBe(cell.borderline);
      if (alternative !== null) {
        expect(legal, where).toContain(alternative);
        expect(alternative, where).not.toBe(answer);
        alternativeTally[alternative] += 1;
      }
      if (!isBbLimpers(spot)) {
        expect(answer, where).toBe(cell.action);
        expect(alternative, where).toBe(cell.alternative);
      }
      answerTally[answer] += 1;
    }
  }
  expect(cells).toBe(7943);
  expect(answerTally).toEqual({ fold: 6445, check: 151, call: 698, raise: 649 });
  expect(alternativeTally).toEqual({ fold: 43, check: 2, call: 29, raise: 17 });
});
