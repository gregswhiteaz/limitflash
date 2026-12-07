import { describe, expect, it } from 'vitest';
import { formatAccuracy } from '../accuracy/accuracy';
import { chartAnswerText } from '../answer/answer';
import type { SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { dealBasicCard } from '../deal/basic-deal';
import { createRandom } from '../random/random';
import { buildAnswerRecord, type AnswerRecord } from '../record/answer-record';
import type { Tier } from '../tier/tier';
import type { Answer } from '../answer/answer';
import { formatSeconds, medianOf, spotText, summarizeDeck, wrongRow } from './deck-summary';

// TASK-7.4 SPEC-10: the summary's figures, median, seconds and Wrong rows.

const DECK = 'deck-1-1';

function basic(hand: HandClass, answer: Tier, answerMs = 1000): AnswerRecord {
  return buildAnswerRecord({
    mode: 'basic',
    hand,
    cards: dealBasicCard(createRandom(1), hand).cards,
    spot: null,
    answer,
    answerMs,
    answeredAt: 1,
    deckId: DECK,
    lessonId: null,
  });
}

function advanced(spot: SpotId, hand: HandClass, answer: Answer | null): AnswerRecord {
  return buildAnswerRecord({
    mode: 'advanced',
    hand,
    cards: dealBasicCard(createRandom(1), hand).cards,
    spot,
    answer,
    answerMs: 1000,
    answeredAt: 1,
    deckId: DECK,
    lessonId: null,
  });
}

describe('medianOf', () => {
  it('is null when empty, the middle value of an odd count and the mean of the middle two of an even count', () => {
    expect(medianOf([])).toBeNull();
    expect(medianOf([5])).toBe(5);
    expect(medianOf([3, 1, 2])).toBe(2);
    const values = [4, 1, 3, 2];
    expect(medianOf(values)).toBe(2.5);
    expect(values).toEqual([4, 1, 3, 2]);
  });

  it('gives 1800 for the AC#2 times', () => {
    expect(medianOf([4000, 1000, 2900, 1200, 2200, 1400, 3100, 1500, 2000, 1600])).toBe(1800);
  });
});

describe('formatSeconds', () => {
  it('reads seconds to one decimal, half up, and "—" for null', () => {
    expect(formatSeconds(1800)).toBe('1.8 s');
    expect(formatSeconds(medianOf([1849, 1850]))).toBe('1.8 s');
    expect(formatSeconds(1850)).toBe('1.9 s');
    expect(formatSeconds(40)).toBe('0.0 s');
    expect(formatSeconds(50)).toBe('0.1 s');
    expect(formatSeconds(12345)).toBe('12.3 s');
    expect(formatSeconds(0)).toBe('0.0 s');
    expect(formatSeconds(null)).toBe('—');
  });
});

describe('spotText', () => {
  it('names the seat with its group, then the situation', () => {
    expect(spotText({ seat: 'UTG+1', situation: 'raise' })).toBe('UTG+1 (Early) raise');
    expect(spotText({ seat: 'LJ', situation: 'unopened' })).toBe('LJ (Middle) unopened');
  });
});

describe('wrongRow', () => {
  it('lists an Advanced card with its spot, answer and chart answer', () => {
    expect(wrongRow(advanced({ seat: 'LJ', situation: 'unopened' }, 'KQo', 'call'))).toEqual({
      hand: 'KQo',
      spot: 'LJ (Middle) unopened',
      answer: 'Call',
      chart: 'Raise',
    });
  });

  it('lists a Basic card with its tier names and no spot', () => {
    expect(wrongRow(basic('AA', 'playable'))).toEqual({
      hand: 'AA',
      spot: null,
      answer: 'Playable',
      chart: 'Premium',
    });
  });

  it('lists a BB limpers time-out whose chart calls as Time-out and Check', () => {
    const spot: SpotId = { seat: 'BB', situation: 'limpers' };
    const hand = HAND_CLASSES.find((h) => readCell('BB', 'limpers', h).action === 'call');
    expect(hand).toBeDefined();
    const row = wrongRow(advanced(spot, hand as HandClass, null));
    expect(row.answer).toBe('Time-out');
    expect(row.chart).toBe('Check');
    expect(row.spot).toBe('BB (Blinds) limpers');
  });

  it('shows a borderline cell with its alternative', () => {
    let found: { spot: SpotId; hand: HandClass } | undefined;
    for (const spot of DRILLABLE_SPOTS) {
      const hand = HAND_CLASSES.find((h) =>
        chartAnswerText(spot, readCell(spot.seat, spot.situation, h)).includes('also OK'),
      );
      if (hand !== undefined) {
        found = { spot, hand };
        break;
      }
    }
    expect(found).toBeDefined();
    const { spot, hand } = found as { spot: SpotId; hand: HandClass };
    const row = wrongRow(advanced(spot, hand, 'fold'));
    expect(row.chart).toMatch(/^\w+ \(\w+ also OK\)$/);
    expect(row.chart).toBe(chartAnswerText(spot, readCell(spot.seat, spot.situation, hand)));
  });
});

describe('summarizeDeck', () => {
  it('reads nothing for no records', () => {
    const summary = summarizeDeck([]);
    expect(summary.accuracy.answered).toBe(0);
    expect(summary.major).toBe(0);
    expect(summary.medianMs).toBeNull();
    expect(summary.wrong).toEqual([]);
    expect(formatAccuracy(summary.accuracy)).toBe('— (0 Acceptable)');
  });

  it('counts the grades and Major answers and lists the Wrong cards in record order', () => {
    const lj: SpotId = { seat: 'LJ', situation: 'unopened' };
    const records = [
      basic('AA', 'premium', 3000),
      advanced(lj, 'KQo', 'fold'), // Wrong, Major: folds where the chart raises
      basic('72o', 'trash', 1000),
      basic('AA', 'strong', 2000), // Wrong, not Major: one tier off
      advanced(lj, 'KQo', 'raise'),
    ];
    expect(records[1]?.major).toBe(true);
    expect(records[3]?.major).toBe(false);
    const frozen = [...records];
    const summary = summarizeDeck(records);
    expect(records).toEqual(frozen);
    expect(summary.accuracy).toMatchObject({ answered: 5, correct: 3, acceptable: 0, wrong: 2 });
    expect(summary.major).toBe(1);
    expect(summary.medianMs).toBe(1000);
    expect(summary.wrong.map((r) => [r.hand, r.answer])).toEqual([
      ['KQo', 'Fold'],
      ['AA', 'Strong'],
    ]);
  });

  it('lists a time-out as Wrong even with a credited grade, and counts Major only when set', () => {
    const correct = basic('AA', 'premium');
    const timedOut: AnswerRecord = { ...correct, timedOut: true, answer: 'Time-out' };
    const summary = summarizeDeck([timedOut, correct]);
    expect(summary.accuracy.wrong).toBe(1);
    expect(summary.major).toBe(0);
    expect(summary.wrong).toEqual([
      { hand: 'AA', spot: null, answer: 'Time-out', chart: 'Premium' },
    ]);
  });
});
