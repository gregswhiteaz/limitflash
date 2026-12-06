import { expect, it } from 'vitest';
import { legalAnswers, type Answer } from '../answer/answer';
import { chartCell, type Chart, type ChartCell, type SpotId } from '../chart/chart';
import { FULL_RING_CHART, readCell } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { tierOf } from '../tier/tier';
import { gradeAdvanced, type GradeLevel } from './grade';

const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };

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

it('AA in UTG unopened answered Raise is Correct', () => {
  expect(readCell('UTG', 'unopened', 'AA')).toEqual({
    action: 'raise',
    borderline: false,
    alternative: null,
  });
  expect(gradeAdvanced({ seat: 'UTG', situation: 'unopened' }, 'AA', 'raise')).toEqual({
    grade: 'correct',
    major: false,
  });
});

it('JJ in UTG+1 raise answered Call and AJo in UTG unopened answered Fold are Acceptable and not Major', () => {
  expect(readCell('UTG+1', 'raise', 'JJ')).toEqual({
    action: 'raise',
    borderline: true,
    alternative: 'call',
  });
  expect(gradeAdvanced({ seat: 'UTG+1', situation: 'raise' }, 'JJ', 'call')).toEqual({
    grade: 'acceptable',
    major: false,
  });
  expect(readCell('UTG', 'unopened', 'AJo')).toEqual({
    action: 'raise',
    borderline: true,
    alternative: 'fold',
  });
  expect(gradeAdvanced({ seat: 'UTG', situation: 'unopened' }, 'AJo', 'fold')).toEqual({
    grade: 'acceptable',
    major: false,
  });
});

it('KQo in LJ unopened answered Call is Wrong and not Major', () => {
  expect(readCell('LJ', 'unopened', 'KQo')).toEqual({
    action: 'raise',
    borderline: false,
    alternative: null,
  });
  expect(tierOf('KQo')).toBe('playable');
  expect(gradeAdvanced({ seat: 'LJ', situation: 'unopened' }, 'KQo', 'call')).toEqual({
    grade: 'wrong',
    major: false,
  });
});

it('AA in UTG unopened answered Fold is Wrong and Major', () => {
  expect(readCell('UTG', 'unopened', 'AA').action).toBe('raise');
  expect(gradeAdvanced({ seat: 'UTG', situation: 'unopened' }, 'AA', 'fold')).toEqual({
    grade: 'wrong',
    major: true,
  });
});

it('72o in BTN unopened answered Raise or Call is Wrong and Major', () => {
  expect(readCell('BTN', 'unopened', '72o')).toEqual({
    action: 'fold',
    borderline: false,
    alternative: null,
  });
  expect(tierOf('72o')).toBe('trash');
  const btn: SpotId = { seat: 'BTN', situation: 'unopened' };
  expect(gradeAdvanced(btn, '72o', 'raise')).toEqual({ grade: 'wrong', major: true });
  expect(gradeAdvanced(btn, '72o', 'call')).toEqual({ grade: 'wrong', major: true });
});

it('BB limpers grades Check as the call answer, never Major, and Raise with 72o as Major', () => {
  expect(readCell('BB', 'limpers', '72o')).toEqual({
    action: 'call',
    borderline: false,
    alternative: null,
  });
  expect(tierOf('72o')).toBe('trash');
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'check')).toEqual({ grade: 'correct', major: false });
  expect(readCell('BB', 'limpers', 'AA')).toEqual({
    action: 'raise',
    borderline: false,
    alternative: null,
  });
  expect(gradeAdvanced(BB_LIMPERS, 'AA', 'check')).toEqual({ grade: 'wrong', major: false });
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'raise')).toEqual({ grade: 'wrong', major: true });
});

it('grading every legal answer in all 47 drillable spots for all 169 hands gives one Correct per cell, Acceptable only for a borderline alternative, and Major exactly by the two rules', () => {
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  const failures: string[] = [];
  const totals = { correct: 0, acceptable: 0, wrongMinor: 0, wrongMajor: 0 };
  let gradings = 0;
  for (const spot of DRILLABLE_SPOTS) {
    const legal = legalAnswers(spot);
    for (const hand of HAND_CLASSES) {
      const cell = readCell(spot.seat, spot.situation, hand);
      const tier = tierOf(hand);
      // Expected answers derived from the cell alone, independent of gradeAdvanced and chartAnswer.
      const bbLimpers = spot.seat === 'BB' && spot.situation === 'limpers';
      const shown = (a: Answer): Answer => (bbLimpers && a !== 'raise' ? 'check' : a);
      const expectedCorrect = shown(cell.action);
      const expectedAlt =
        cell.borderline && cell.alternative !== null && shown(cell.alternative) !== expectedCorrect
          ? shown(cell.alternative)
          : null;
      let corrects = 0;
      for (const answer of legal) {
        const where = `${spot.seat} ${spot.situation} ${hand} ${answer}`;
        const result: { grade: GradeLevel; major: boolean } = gradeAdvanced(spot, hand, answer);
        gradings += 1;
        const keys = Object.keys(result).sort();
        if (keys.join() !== 'grade,major') failures.push(`${where}: keys ${keys.join()}`);
        if ((result.grade === 'correct') !== (answer === expectedCorrect)) {
          failures.push(`${where}: graded ${result.grade}, chart answer is ${expectedCorrect}`);
        }
        if ((result.grade === 'acceptable') !== (answer === expectedAlt)) {
          failures.push(`${where}: graded ${result.grade}, alternative is ${String(expectedAlt)}`);
        }
        const expectMajor =
          result.grade === 'wrong' &&
          ((cell.action === 'raise' && answer === 'fold') ||
            (tier === 'trash' && (answer === 'call' || answer === 'raise')));
        if (result.major !== expectMajor) failures.push(`${where}: major ${result.major}`);
        if (answer === 'check' && result.major) failures.push(`${where}: Check is Major`);
        if (result.grade !== 'wrong' && result.major)
          failures.push(`${where}: ${result.grade} is Major`);
        if (result.grade === 'correct') {
          corrects += 1;
          totals.correct += 1;
        } else if (result.grade === 'acceptable') {
          totals.acceptable += 1;
          if (!cell.borderline) failures.push(`${where}: Acceptable on a non-borderline cell`);
        } else if (result.major) {
          totals.wrongMajor += 1;
        } else {
          totals.wrongMinor += 1;
        }
      }
      const where = `${spot.seat} ${spot.situation} ${hand}`;
      if (corrects !== 1) failures.push(`${where}: ${corrects} Correct answers`);
    }
  }
  expect(failures).toEqual([]);
  expect(gradings).toBe(23660);
  expect(totals).toEqual({ correct: 7943, acceptable: 91, wrongMinor: 6097, wrongMajor: 9529 });
});

it('with a synthetic chart where Trash 72o raises in BB limpers, Check is Wrong and not Major', () => {
  const raiseCell: ChartCell = { action: 'raise', borderline: false, alternative: null };
  const chart = withCells([[BB_LIMPERS, '72o', raiseCell]]);
  expect(chartCell(chart, 'BB', 'limpers', '72o')).toEqual(raiseCell);
  expect(tierOf('72o', chart)).toBe('trash');
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'check', chart)).toEqual({
    grade: 'wrong',
    major: false,
  });
  expect(gradeAdvanced(BB_LIMPERS, '72o', 'raise', chart)).toEqual({
    grade: 'correct',
    major: false,
  });
});
