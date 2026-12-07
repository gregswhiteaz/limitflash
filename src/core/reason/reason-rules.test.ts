import { expect, it } from 'vitest';
import { CHART_SPOTS, type ChartAction, type ChartCell, type SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { advancedReason, basicReason, handWords } from './reason';

// TASK-6.3 unit rules: hand words (D-4, A-6) and action words (D-3, A-3).

const plain = (action: ChartAction): ChartCell => ({
  action,
  borderline: false,
  alternative: null,
});

it('hand words spell every hand class and an unknown hand class throws', () => {
  const words = HAND_CLASSES.map(handWords);
  expect(new Set(words).size).toBe(169);
  expect(handWords('AA')).toBe('a pair of aces');
  expect(handWords('77')).toBe('a pair of sevens');
  expect(handWords('22')).toBe('a pair of twos');
  expect(handWords('AKo')).toBe('ace-king offsuit');
  expect(handWords('T9s')).toBe('ten-nine suited');
  expect(handWords('72o')).toBe('seven-two offsuit');
  for (const hand of HAND_CLASSES) {
    expect(handWords(hand), hand).toMatch(
      hand.length === 2 ? /^a pair of [a-z]+s$/ : /^[a-z]+-[a-z]+ (suited|offsuit)$/,
    );
  }

  const long = 'Q'.repeat(30);
  const bad: [string, string][] = [
    ['AKx', 'Unknown hand class AKx'],
    ['', 'Unknown hand class '],
    [long, `Unknown hand class ${'Q'.repeat(20)}...`],
  ];
  const spot: SpotId = { seat: 'UTG', situation: 'unopened' };
  for (const [hand, message] of bad) {
    expect(() => handWords(hand)).toThrow(RangeError);
    expect(() => handWords(hand)).toThrow(message);
    expect(() => advancedReason(spot, hand, plain('raise'))).toThrow(RangeError);
    expect(() => advancedReason(spot, hand, plain('raise'))).toThrow(message);
  }
});

it('the action word fits the situation for every spot and action', () => {
  expect(CHART_SPOTS).toHaveLength(52);
  for (const spot of CHART_SPOTS) {
    const { seat, situation } = spot;
    const bbLimpers = seat === 'BB' && situation === 'limpers';
    const sbComplete = seat === 'SB' && (situation === 'unopened' || situation === 'limpers');
    const raiseWord =
      situation === 'unopened' || situation === 'limpers'
        ? 'raise with'
        : situation === 're-raise' || situation === 're-raise-not-mine'
          ? 'cap with'
          : 're-raise with';
    const expected: Record<ChartAction, string> = {
      fold: bbLimpers ? 'check with ace-king offsuit' : 'fold ace-king offsuit',
      call: bbLimpers
        ? 'check with ace-king offsuit'
        : `${sbComplete ? 'complete' : 'call'} with ace-king offsuit`,
      raise: `${raiseWord} ace-king offsuit`,
    };
    for (const action of ['fold', 'call', 'raise'] as const) {
      const reason = advancedReason(spot, 'AKo', plain(action));
      const clause = reason.slice(reason.lastIndexOf(', ') + 2, -1);
      expect(clause, `${seat} ${situation} ${action}`).toBe(expected[action]);
    }
    expect(
      advancedReason(spot, 'AKo', { action: 'call', borderline: true, alternative: 'raise' }),
      `${seat} ${situation} borderline`,
    ).toBe(advancedReason(spot, 'AKo', plain('call')));
  }

  expect(
    advancedReason({ seat: 'SB', situation: 'unopened' }, 'K9o', readCell('SB', 'unopened', 'K9o')),
  ).toBe('Unopened pot in SB (Blinds), complete with king-nine offsuit.');
  expect(
    advancedReason({ seat: 'CO', situation: 'limpers' }, '55', readCell('CO', 'limpers', '55')),
  ).toBe('Facing limpers in CO (Late), call with a pair of fives.');
});

it('basicReason throws for an unknown hand class', () => {
  const long = 'Q'.repeat(30);
  const bad: [string, string][] = [
    ['AKx', 'Unknown hand class AKx'],
    ['', 'Unknown hand class '],
    [long, `Unknown hand class ${'Q'.repeat(20)}...`],
  ];
  for (const [hand, message] of bad) {
    expect(() => basicReason(hand)).toThrow(RangeError);
    expect(() => basicReason(hand)).toThrow(message);
  }
});
