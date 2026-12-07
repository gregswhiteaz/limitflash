import { expect, it } from 'vitest';
import { accuracyOf } from '../accuracy/accuracy';
import { makeCard } from '../cards/cards';
import { buildAnswerRecord, TIME_OUT_ANSWER, type AnsweredCard } from './answer-record';

const AT = 1765000000000;

const KQO_BASIC: AnsweredCard = {
  mode: 'basic',
  hand: 'KQo',
  cards: [makeCard(11, 0), makeCard(10, 1)],
  spot: null,
  answer: 'playable',
  answerMs: 1500,
  answeredAt: AT,
  deckId: 'D',
  lessonId: null,
};

it('an Advanced answer records time, mode, hand, cards, spot, answer, grade, Major, answer time, time-out, chart version and deck id', () => {
  const record = buildAnswerRecord({
    mode: 'advanced',
    hand: 'AKs',
    cards: [makeCard(12, 2), makeCard(11, 2)],
    spot: { seat: 'HJ', situation: 'raise' },
    answer: 'raise',
    answerMs: 1840,
    answeredAt: AT,
    deckId: 'D',
    lessonId: null,
  });
  expect(record).toStrictEqual({
    schemaVersion: 2,
    answeredAt: AT,
    mode: 'advanced',
    hand: 'AKs',
    cards: ['Ah', 'Kh'],
    spot: { seat: 'HJ', situation: 'raise' },
    answer: 'raise',
    grade: 'correct',
    major: false,
    answerMs: 1840,
    timedOut: false,
    chartVersion: 1,
    deckId: 'D',
    lessonId: null,
    retry: false,
  });
});

it('a Basic answer has no spot and records the picked tier', () => {
  const record = buildAnswerRecord(KQO_BASIC);
  expect(record.mode).toBe('basic');
  expect(record.spot).toBeNull();
  expect(record.answer).toBe('playable');
  expect(record.grade).toBe('correct');
  expect(record.major).toBe(false);
  expect(record.cards).toStrictEqual(['Kc', 'Qd']);
  expect(record.deckId).toBe('D');
  expect(record.lessonId).toBeNull();

  const aa = buildAnswerRecord({
    ...KQO_BASIC,
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 3)],
    answer: 'strong',
  });
  expect(aa.answer).toBe('strong');
  expect(aa.grade).toBe('wrong');
  expect(aa.major).toBe(false);
});

it('a Focus answer records its spot and the Focus deck id', () => {
  const record = buildAnswerRecord({
    mode: 'focus',
    hand: 'KQo',
    cards: [makeCard(11, 2), makeCard(10, 0)],
    spot: { seat: 'HJ', situation: 'raise' },
    answer: 'fold',
    answerMs: 900,
    answeredAt: AT,
    deckId: 'F',
    lessonId: null,
  });
  expect(record.mode).toBe('focus');
  expect(record.spot).toStrictEqual({ seat: 'HJ', situation: 'raise' });
  expect(record.grade).toBe('correct');
  expect(record.deckId).toBe('F');
  expect(record.lessonId).toBeNull();
});

it('a lesson practice answer records mode Lesson, its spot and the lesson id', () => {
  const record = buildAnswerRecord({
    mode: 'lesson',
    hand: 'KQo',
    cards: [makeCard(11, 1), makeCard(10, 3)],
    spot: { seat: 'CO', situation: 'unopened' },
    answer: 'raise',
    answerMs: 2300,
    answeredAt: AT,
    deckId: null,
    lessonId: 'L',
  });
  expect(record).toStrictEqual({
    schemaVersion: 2,
    answeredAt: AT,
    mode: 'lesson',
    hand: 'KQo',
    cards: ['Kd', 'Qs'],
    spot: { seat: 'CO', situation: 'unopened' },
    answer: 'raise',
    grade: 'correct',
    major: false,
    answerMs: 2300,
    timedOut: false,
    chartVersion: 1,
    deckId: null,
    lessonId: 'L',
    retry: false,
  });

  const basicPractice = buildAnswerRecord({
    ...KQO_BASIC,
    mode: 'lesson',
    deckId: null,
    lessonId: 'L',
  });
  expect(basicPractice.spot).toBeNull();
  expect(basicPractice.grade).toBe('correct');
});

it('a timed-out Advanced card is recorded Wrong, not Major, with answer Time-out', () => {
  expect(TIME_OUT_ANSWER).toBe('Time-out');
  const record = buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: null,
    answerMs: 3000,
    answeredAt: AT,
    deckId: 'D',
    lessonId: null,
  });
  expect(record).toStrictEqual({
    schemaVersion: 2,
    answeredAt: AT,
    mode: 'advanced',
    hand: 'AA',
    cards: ['Ac', 'Ad'],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: 'Time-out',
    grade: 'wrong',
    major: false,
    answerMs: 3000,
    timedOut: true,
    chartVersion: 1,
    deckId: 'D',
    lessonId: null,
    retry: false,
  });
});

it('a timed-out Basic card is recorded Wrong, not Major, with answer Time-out', () => {
  const record = buildAnswerRecord({
    ...KQO_BASIC,
    hand: 'AKo',
    cards: [makeCard(12, 3), makeCard(11, 1)],
    answer: null,
    answerMs: 3000,
  });
  expect(record.answer).toBe('Time-out');
  expect(record.grade).toBe('wrong');
  expect(record.major).toBe(false);
  expect(record.timedOut).toBe(true);
  expect(record.spot).toBeNull();

  const accuracy = accuracyOf([record, buildAnswerRecord(KQO_BASIC)]);
  expect(accuracy.answered).toBe(2);
  expect(accuracy.correct).toBe(1);
  expect(accuracy.wrong).toBe(1);
});
