import { expect, it } from 'vitest';
import type { SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { ANSWER_NAMES, chartAnswer, chartAnswerText } from './answer';

// TASK-6.5 (REQ-021.2, REQ-005.3): the Chart line text with its also-OK alternative.

const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };

it('chartAnswerText names the chart answer and its also-OK alternative for every drillable cell', () => {
  let alsoOk = 0;
  const bbRaiseAlsoCall: string[] = [];
  for (const spot of DRILLABLE_SPOTS) {
    const name = `${spot.seat} ${spot.situation}`;
    const bbLimpers = spot.seat === 'BB' && spot.situation === 'limpers';
    for (const hand of HAND_CLASSES) {
      const cell = readCell(spot.seat, spot.situation, hand);
      const text = chartAnswerText(spot, cell);
      const { answer, alternative } = chartAnswer(spot, cell);
      const expected =
        alternative === null
          ? ANSWER_NAMES[answer]
          : `${ANSWER_NAMES[answer]} (${ANSWER_NAMES[alternative]} also OK)`;
      expect(text, `${name} ${hand}`).toBe(expected);
      expect(text.includes('also OK'), `${name} ${hand}`).toBe(cell.borderline);
      if (text.includes('also OK')) alsoOk++;
      if (bbLimpers) {
        expect(text, `${name} ${hand}`).not.toMatch(/Call|Fold/);
        if (cell.action === 'raise' && cell.alternative === 'call') {
          bbRaiseAlsoCall.push(text);
        }
      }
    }
  }
  expect(alsoOk).toBe(91);

  const examples: readonly [SpotId, string, string][] = [
    [{ seat: 'LJ', situation: 'unopened' }, 'KQo', 'Raise'],
    [{ seat: 'UTG+1', situation: 'raise' }, 'JJ', 'Raise (Call also OK)'],
    [{ seat: 'UTG', situation: 'unopened' }, 'AJo', 'Raise (Fold also OK)'],
    [BB_LIMPERS, '72o', 'Check'],
  ];
  for (const [spot, hand, text] of examples) {
    const cell = readCell(spot.seat, spot.situation, hand);
    expect(chartAnswerText(spot, cell), `${spot.seat} ${spot.situation} ${hand}`).toBe(text);
  }
  expect(bbRaiseAlsoCall).toEqual(['Raise (Check also OK)', 'Raise (Check also OK)']);
}, 30_000);
