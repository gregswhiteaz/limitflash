import { expect, it } from 'vitest';
import { HAND_CLASSES } from '../chart/hand-class';
import { TIER_DEFINITIONS, TIER_NAMES, tierOf } from '../tier/tier';
import { basicReason } from './reason';

// TASK-6.6 (REQ-022.2, REQ-022.3, REQ-021.3, REQ-004.8): the Basic reason sentence.

const ONE_SENTENCE = /^[A-Z][^.!?]*\.$/;

it(`a Strong hand's reason is "Strong: opens from under the gun."`, () => {
  expect(tierOf('AQs')).toBe('strong');
  expect(basicReason('AQs')).toBe('Strong: opens from under the gun.');

  const strong = HAND_CLASSES.filter((hand) => tierOf(hand) === 'strong');
  expect(strong).toHaveLength(14);
  for (const hand of strong) {
    expect(basicReason(hand), hand).toBe('Strong: opens from under the gun.');
  }
});

it(`AA's reason is "Premium: re-raises even an early raise." and names no other tier`, () => {
  expect(tierOf('AA')).toBe('premium');
  const reason = basicReason('AA');
  expect(reason).toBe('Premium: re-raises even an early raise.');
  for (const other of ['Trash', 'Strong', 'Playable', 'Speculative']) {
    expect(reason, other).not.toContain(other);
  }
});

it('one hand of each tier reads its tier definition sentence', () => {
  const hands = ['AA', 'AQs', 'A9s', 'K8s', '72o'];
  expect(hands.map((hand) => tierOf(hand))).toEqual([
    'premium',
    'strong',
    'playable',
    'speculative',
    'trash',
  ]);
  expect(hands.map(basicReason)).toEqual([
    'Premium: re-raises even an early raise.',
    'Strong: opens from under the gun.',
    'Playable: opens from the middle seats.',
    'Speculative: plays only from late seats or behind limpers.',
    'Trash: folds outside the big blind.',
  ]);
});

it('all 169 Basic reasons are one sentence of 1-200 characters with no empty or unfilled slot', () => {
  expect(HAND_CLASSES).toHaveLength(169);
  const counts = new Map<string, number>();
  for (const hand of HAND_CLASSES) {
    const tier = tierOf(hand);
    const reason = basicReason(hand);
    expect(reason.length, hand).toBeGreaterThanOrEqual(1);
    expect(reason.length, hand).toBeLessThanOrEqual(200);
    expect(reason, hand).toMatch(ONE_SENTENCE);
    expect(reason.startsWith(`${TIER_NAMES[tier]}: `), hand).toBe(true);
    expect(reason, hand).toBe(`${TIER_NAMES[tier]}: ${TIER_DEFINITIONS[tier]}.`);
    for (const bad of ['undefined', 'null', 'NaN', '{', '}', '<', '>', '  ', ' .', ': .', '..']) {
      expect(reason, `${hand} ${JSON.stringify(bad)}`).not.toContain(bad);
    }
    expect(reason.trim(), hand).toBe(reason);
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  expect(Object.fromEntries(counts)).toEqual({
    'Premium: re-raises even an early raise.': 6,
    'Strong: opens from under the gun.': 14,
    'Playable: opens from the middle seats.': 21,
    'Speculative: plays only from late seats or behind limpers.': 32,
    'Trash: folds outside the big blind.': 96,
  });
});
