import { expect, it } from 'vitest';
import { makeCard } from '../cards/cards';
import { ANSWER_RECORD_KEYS, buildAnswerRecord, isAnswerRecord } from './answer-record';

const AT = 1765000000000;

const BUILT = [
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AKs',
    cards: [makeCard(12, 3), makeCard(11, 3)],
    spot: null,
    answer: 'premium',
    answerMs: 900,
    answeredAt: AT,
    deckId: 'D',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AKs',
    cards: [makeCard(12, 2), makeCard(11, 2)],
    spot: { seat: 'HJ', situation: 'raise' },
    answer: 'raise',
    answerMs: 1840.4,
    answeredAt: AT,
    deckId: 'D',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: null,
    answerMs: 3000,
    answeredAt: 0,
    deckId: 'D',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'focus',
    hand: 'KQo',
    cards: [makeCard(11, 2), makeCard(10, 0)],
    spot: { seat: 'HJ', situation: 'raise' },
    answer: 'fold',
    answerMs: 0,
    answeredAt: AT,
    deckId: 'F',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'lesson',
    hand: 'KQo',
    cards: [makeCard(11, 1), makeCard(10, 3)],
    spot: null,
    answer: 'strong',
    answerMs: 2300,
    answeredAt: AT,
    deckId: null,
    lessonId: 'L',
  }),
];

it('isAnswerRecord accepts built records and rejects every rule break', () => {
  expect(new Set(BUILT.map((r) => r.mode))).toStrictEqual(
    new Set(['basic', 'advanced', 'focus', 'lesson']),
  );
  expect(BUILT.some((r) => r.timedOut)).toBe(true);
  for (const record of BUILT) expect(isAnswerRecord(record), record.mode).toBe(true);
  expect([...ANSWER_RECORD_KEYS].sort()).toStrictEqual(Object.keys(BUILT[0] as object).sort());

  const r = BUILT[1] as unknown as Record<string, unknown>;
  const without = (key: string) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== key));
  const breaks: [rule: string, value: unknown][] = [
    ['1 null', null],
    ['1 array', []],
    ['1 number', 42],
    ['1 string', 'record'],
    ['2 missing key', without('lessonId')],
    ['2 extra key', { ...r, extra: 1 }],
    ['3 schemaVersion 1', { ...r, schemaVersion: 1 }],
    ['3 schemaVersion 3', { ...r, schemaVersion: 3 }],
    ['2 missing retry', without('retry')],
    ['11 retry string', { ...r, retry: 'yes' }],
    ['11 retry null', { ...r, retry: null }],
    ['4 answeredAt negative', { ...r, answeredAt: -1 }],
    ['4 answeredAt fraction', { ...r, answeredAt: 1.5 }],
    ['4 answeredAt string', { ...r, answeredAt: String(AT) }],
    ['4 answerMs NaN', { ...r, answerMs: NaN }],
    ['4 answerMs negative', { ...r, answerMs: -1 }],
    ['4 answerMs infinite', { ...r, answerMs: Infinity }],
    ['5 mode', { ...r, mode: 'speed' }],
    ['5 hand', { ...r, hand: 'AKx' }],
    ['6 cards length 1', { ...r, cards: ['A♠'] }],
    ['6 cards length 3', { ...r, cards: ['A♠', 'K♠', 'Q♠'] }],
    ['6 cards numbers', { ...r, cards: [1, 2] }],
    ['6 cards string', { ...r, cards: 'AK' }],
    ['7 spot seat', { ...r, spot: { seat: 'XX', situation: 'unopened' } }],
    ['7 spot situation', { ...r, spot: { seat: 'UTG', situation: 'limp' } }],
    ['7 spot extra key', { ...r, spot: { seat: 'UTG', situation: 'unopened', x: 1 } }],
    ['7 spot missing key', { ...r, spot: { seat: 'UTG' } }],
    ['7 spot string', { ...r, spot: 'UTG' }],
    ['8 answer', { ...r, answer: 'shove' }],
    ['8 answer null', { ...r, answer: null }],
    ['9 grade', { ...r, grade: 'great' }],
    ['9 major', { ...r, major: 1 }],
    ['9 timedOut', { ...r, timedOut: 'false' }],
    ['10 chartVersion 0', { ...r, chartVersion: 0 }],
    ['10 chartVersion fraction', { ...r, chartVersion: 1.5 }],
    ['10 deckId', { ...r, deckId: 7 }],
    ['10 lessonId', { ...r, lessonId: undefined }],
  ];
  for (const [rule, value] of breaks) expect(isAnswerRecord(value), rule).toBe(false);
});
