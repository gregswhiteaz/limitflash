import { expect, it } from 'vitest';
import raw from '../chart/full-ring.json';
import { HAND_CLASSES } from '../chart/hand-class';
import { TIERS, tierOf } from '../tier/tier';
import { boundaryHands, gradeBasic, isBoundaryHand } from './grade';

/** Derived independently from full-ring.expected.tsv (spec §5 awk), HAND_CLASSES order. */
// prettier-ignore
const GOLDEN_BOUNDARY = [
  'KTs', 'K9s', 'AQo', 'KQo', 'AJo', 'KJo', 'JJ', 'ATo', 'KTo', 'JTo',
  'K9o', 'T9o', '98s', 'K8o', '88', '77', '76s', '66', '54s', '22',
];

it('chart v1 has exactly the 20 golden boundary hands, including JJ, 88 and K8o but not AA or 72o', () => {
  expect(raw.version).toBe(1);
  expect(GOLDEN_BOUNDARY).toHaveLength(20);
  expect(boundaryHands()).toEqual(GOLDEN_BOUNDARY);
  for (const hand of ['JJ', '88', 'KQo', 'K8o']) expect(isBoundaryHand(hand)).toBe(true);
  for (const hand of ['AA', '72o']) expect(isBoundaryHand(hand)).toBe(false);
  for (const hand of HAND_CLASSES) {
    expect(isBoundaryHand(hand), hand).toBe(GOLDEN_BOUNDARY.includes(hand));
  }
});

it('AA picked Premium is Correct and not Major', () => {
  expect(tierOf('AA')).toBe('premium');
  expect(gradeBasic('AA', 'premium')).toEqual({ grade: 'correct', major: false });
});

it('JJ, a Premium boundary hand, picked Strong is Acceptable', () => {
  expect(tierOf('JJ')).toBe('premium');
  expect(isBoundaryHand('JJ')).toBe(true);
  expect(gradeBasic('JJ', 'strong')).toEqual({ grade: 'acceptable', major: false });
});

it('K8o, a Trash boundary hand, picked Speculative is Acceptable', () => {
  expect(tierOf('K8o')).toBe('trash');
  expect(isBoundaryHand('K8o')).toBe(true);
  expect(gradeBasic('K8o', 'speculative')).toEqual({ grade: 'acceptable', major: false });
});

it('AA, not a boundary hand, picked Strong is Wrong and not Major', () => {
  expect(isBoundaryHand('AA')).toBe(false);
  expect(gradeBasic('AA', 'strong')).toEqual({ grade: 'wrong', major: false });
});

it('AA and boundary hand JJ picked Playable are both Wrong and Major', () => {
  expect(tierOf('JJ')).toBe('premium');
  expect(isBoundaryHand('JJ')).toBe(true);
  expect(gradeBasic('AA', 'playable')).toEqual({ grade: 'wrong', major: true });
  expect(gradeBasic('JJ', 'playable')).toEqual({ grade: 'wrong', major: true });
});

it('grading every pick for all 169 hands gives one Correct per hand, Acceptable only one step away on boundary hands, and Major exactly two or more steps away', () => {
  const totals = { correct: 0, acceptable: 0, wrongMinor: 0, wrongMajor: 0 };
  for (const hand of HAND_CLASSES) {
    const tier = tierOf(hand);
    const boundary = GOLDEN_BOUNDARY.includes(hand);
    const correctPicks: string[] = [];
    for (const pick of TIERS) {
      const where = `${hand} ${pick}`;
      const distance = Math.abs(TIERS.indexOf(pick) - TIERS.indexOf(tier));
      const result = gradeBasic(hand, pick);
      expect(Object.keys(result).sort(), where).toEqual(['grade', 'major']);
      if (result.grade === 'correct') correctPicks.push(pick);
      expect(result.grade === 'acceptable', where).toBe(distance === 1 && boundary);
      expect(result.major, where).toBe(distance >= 2);
      if (result.major) expect(result.grade, where).toBe('wrong');
      if (result.grade === 'correct') totals.correct++;
      else if (result.grade === 'acceptable') totals.acceptable++;
      else if (result.major) totals.wrongMajor++;
      else totals.wrongMinor++;
    }
    expect(correctPicks, hand).toEqual([tier]);
  }
  expect(totals).toEqual({ correct: 169, acceptable: 38, wrongMinor: 198, wrongMajor: 440 });
});
