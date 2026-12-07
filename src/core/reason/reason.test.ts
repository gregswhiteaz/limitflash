import { expect, it } from 'vitest';
import type { Seat, Situation, SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { seatLabel } from '../seat/seat-group';
import { advancedReason } from './reason';

// TASK-6.3 (REQ-021.3, REQ-022.1, REQ-022.3, REQ-003.2, REQ-005.3): the Advanced reason sentence.

const ONE_SENTENCE = /^[A-Z][^.!?]*\.$/;

function reasonFor(seat: Seat, situation: Situation, hand: HandClass): string {
  return advancedReason({ seat, situation }, hand, readCell(seat, situation, hand));
}

it('AKs in HJ facing a raise is "Facing a raise in HJ (Middle), re-raise with ace-king suited."', () => {
  const cell = readCell('HJ', 'raise', 'AKs');
  expect(cell.action).toBe('raise');
  expect(advancedReason({ seat: 'HJ', situation: 'raise' }, 'AKs', cell)).toBe(
    'Facing a raise in HJ (Middle), re-raise with ace-king suited.',
  );
});

it("each situation's reason names its situation, the seat with its group, the chart action and the hand in words", () => {
  const markers = [
    'Unopened pot',
    'Facing limpers',
    'Facing a raise in',
    'Facing a raise and callers',
    'Facing a re-raise of your raise',
    'Facing a raise and a re-raise',
    'against a raise from UTG to LJ',
    'against a raise from HJ or later',
  ];
  const cases: [Seat, Situation, HandClass, string, string, string, string][] = [
    [
      'UTG+1',
      'unopened',
      'AKo',
      'UTG+1 (Early)',
      'ace-king offsuit',
      'raise',
      'Unopened pot in UTG+1 (Early), raise with ace-king offsuit.',
    ],
    [
      'BB',
      'limpers',
      '72o',
      'BB (Blinds)',
      'seven-two offsuit',
      'check',
      'Facing limpers in BB (Blinds), check with seven-two offsuit.',
    ],
    [
      'HJ',
      'raise',
      'AKs',
      'HJ (Middle)',
      'ace-king suited',
      're-raise',
      'Facing a raise in HJ (Middle), re-raise with ace-king suited.',
    ],
    [
      'CO',
      'raise-and-calls',
      '77',
      'CO (Late)',
      'a pair of sevens',
      'call',
      'Facing a raise and callers in CO (Late), call with a pair of sevens.',
    ],
    [
      'BTN',
      're-raise',
      'KK',
      'BTN (Late)',
      'a pair of kings',
      'cap',
      'Facing a re-raise of your raise in BTN (Late), cap with a pair of kings.',
    ],
    [
      'MP',
      're-raise-not-mine',
      'JJ',
      'MP (Middle)',
      'a pair of jacks',
      'call',
      'Facing a raise and a re-raise in MP (Middle), call with a pair of jacks.',
    ],
    [
      'BB',
      'blind-defence-early',
      '72o',
      'BB (Blinds)',
      'seven-two offsuit',
      'fold',
      'Defending BB (Blinds) against a raise from UTG to LJ, fold seven-two offsuit.',
    ],
    [
      'SB',
      'blind-defence',
      'KJo',
      'SB (Blinds)',
      'king-jack offsuit',
      'fold',
      'Defending SB (Blinds) against a raise from HJ or later, fold king-jack offsuit.',
    ],
  ];
  const used = new Set<string>();
  for (const [seat, situation, hand, label, words, action, expected] of cases) {
    const name = `${seat} ${situation} ${hand}`;
    const reason = reasonFor(seat, situation, hand);
    expect(reason, name).toBe(expected);
    expect(reason, name).toMatch(ONE_SENTENCE);
    expect(reason, name).toContain(label);
    expect(reason, name).toContain(words);
    expect(reason, name).toContain(`, ${action} `);
    const found = markers.filter((m) => reason.includes(m));
    expect(found, name).toHaveLength(1);
    used.add(found[0] as string);
  }
  expect(used.size).toBe(8);
});

it("72o in BB limpers names the chart's call as check, not call", () => {
  const cell = readCell('BB', 'limpers', '72o');
  expect(cell.action).toBe('call');
  const reason = advancedReason({ seat: 'BB', situation: 'limpers' }, '72o', cell);
  expect(reason).toBe('Facing limpers in BB (Blinds), check with seven-two offsuit.');
  expect(reason).not.toMatch(/\bcall/i);

  const bbLimpers: SpotId = { seat: 'BB', situation: 'limpers' };
  const calls = HAND_CLASSES.filter((hand) => readCell('BB', 'limpers', hand).action === 'call');
  expect(calls.length).toBeGreaterThan(0);
  for (const hand of calls) {
    const text = advancedReason(bbLimpers, hand, readCell('BB', 'limpers', hand));
    expect(text, hand).toContain(', check with ');
    expect(text, hand).not.toMatch(/call/i);
  }
});

it('all 47 x 169 Advanced reasons are one sentence of 1-200 characters with no empty or unfilled slot', () => {
  const forbidden = ['undefined', 'null', 'NaN', '{', '}', '<', '>', '  ', ' ,', ' .', ', ,', '()'];
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  expect(HAND_CLASSES).toHaveLength(169);
  let count = 0;
  for (const spot of DRILLABLE_SPOTS) {
    const label = seatLabel(spot.seat);
    for (const hand of HAND_CLASSES) {
      const reason = advancedReason(spot, hand, readCell(spot.seat, spot.situation, hand));
      const name = `${spot.seat} ${spot.situation} ${hand}`;
      count++;
      expect(reason.length, name).toBeGreaterThanOrEqual(1);
      expect(reason.length, name).toBeLessThanOrEqual(200);
      expect(reason, name).toMatch(ONE_SENTENCE);
      expect(reason, name).toContain(label);
      expect(reason, name).toBe(reason.trim());
      for (const bad of forbidden) expect(reason.includes(bad), `${name}: "${bad}"`).toBe(false);
    }
  }
  expect(count).toBe(7943);
}, 30_000);
