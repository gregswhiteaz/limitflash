import { expect, it } from 'vitest';
import type { Answer } from '../answer/answer';
import { chartCell, type Chart, type ChartCell, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import type { HandClass } from '../chart/hand-class';
import { tierOf } from '../tier/tier';
import { gradeAdvanced } from './grade';

const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };
const MP_UNOPENED: SpotId = { seat: 'MP', situation: 'unopened' };
const SB_UNOPENED: SpotId = { seat: 'SB', situation: 'unopened' };
const UTG_UNOPENED: SpotId = { seat: 'UTG', situation: 'unopened' };

/** FULL_RING_CHART with the given cells replaced. */
function withCells(replacements: readonly (readonly [SpotId, HandClass, ChartCell])[]): Chart {
  return {
    spots: FULL_RING_CHART.spots.map((s) => {
      const mine = replacements.filter(([r]) => r.seat === s.seat && r.situation === s.situation);
      if (mine.length === 0) return s;
      const cells = new Map(s.cells);
      for (const [, hand, cell] of mine) cells.set(hand, cell);
      return { ...s, cells };
    }),
  };
}

/** A chart with one replaced cell, after asserting the cell and that 72o stays Trash. */
function chartWith72o(spot: SpotId, cell: ChartCell): Chart {
  const chart = withCells([[spot, '72o', cell]]);
  expect(chartCell(chart, spot.seat, spot.situation, '72o')).toEqual(cell);
  expect(tierOf('72o', chart)).toBe('trash');
  return chart;
}

it('illegal and unknown answers throw RangeError before any chart lookup', () => {
  expect(() => gradeAdvanced(UTG_UNOPENED, 'AA', 'check')).toThrow(
    new RangeError('Answer check is not legal in UTG unopened'),
  );
  expect(() => gradeAdvanced(BB_LIMPERS, 'AA', 'fold')).toThrow(
    new RangeError('Answer fold is not legal in BB limpers'),
  );
  expect(() => gradeAdvanced(BB_LIMPERS, '72o', 'call')).toThrow(
    new RangeError('Answer call is not legal in BB limpers'),
  );
  expect(() => gradeAdvanced(SB_UNOPENED, 'AA', 'Raise' as Answer)).toThrow(
    new RangeError('Answer Raise is not legal in SB unopened'),
  );
  expect(() => gradeAdvanced(SB_UNOPENED, 'AA', 'x'.repeat(25) as Answer)).toThrow(
    new RangeError(`Answer ${'x'.repeat(20)}... is not legal in SB unopened`),
  );
  expect(() => gradeAdvanced(UTG_UNOPENED, 'XYz', 'check')).toThrow(
    new RangeError('Answer check is not legal in UTG unopened'),
  );
  expect(() => gradeAdvanced(UTG_UNOPENED, 'XYz', 'raise')).toThrow(RangeError);
  expect(() => gradeAdvanced(UTG_UNOPENED, 'XYz', 'raise')).toThrow(/^Unknown hand class/);
  expect(gradeAdvanced({ seat: 'UTG', situation: 'raise' }, 'AA', 'raise')).toHaveProperty('grade');
});

it('synthetic cells: fold reads as Check in BB limpers, collapsed alternatives give no credit, and Major follows the fold and Trash rules', () => {
  const bbFold = chartWith72o(BB_LIMPERS, { action: 'fold', borderline: false, alternative: null });
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'check', bbFold)).toEqual({
    grade: 'correct',
    major: false,
  });

  const bbCallOrFold = chartWith72o(BB_LIMPERS, {
    action: 'call',
    borderline: true,
    alternative: 'fold',
  });
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'raise', bbCallOrFold)).toEqual({
    grade: 'wrong',
    major: true,
  });
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'check', bbCallOrFold)).toEqual({
    grade: 'correct',
    major: false,
  });

  const mpRaise = chartWith72o(MP_UNOPENED, {
    action: 'raise',
    borderline: false,
    alternative: null,
  });
  expect(gradeAdvanced(MP_UNOPENED, '72o', 'fold', mpRaise)).toEqual({
    grade: 'wrong',
    major: true,
  });

  const mpFoldOrCall = chartWith72o(MP_UNOPENED, {
    action: 'fold',
    borderline: true,
    alternative: 'call',
  });
  expect(gradeAdvanced(MP_UNOPENED, '72o', 'call', mpFoldOrCall)).toEqual({
    grade: 'acceptable',
    major: false,
  });
  expect(gradeAdvanced(MP_UNOPENED, '72o', 'raise', mpFoldOrCall)).toEqual({
    grade: 'wrong',
    major: true,
  });

  expect(gradeAdvanced({ seat: 'BTN', situation: 'unopened' }, '72o', 'fold')).toEqual({
    grade: 'correct',
    major: false,
  });
  expect(gradeAdvanced(UTG_UNOPENED, 'AA', 'call')).toEqual({ grade: 'wrong', major: false });
});
