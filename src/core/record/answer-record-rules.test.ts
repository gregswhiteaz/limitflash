import { expect, it } from 'vitest';
import { legalAnswers } from '../answer/answer';
import { makeCard } from '../cards/cards';
import { FULL_RING_CHART_VERSION } from '../chart/full-ring';
import manifest from '../chart/full-ring.manifest.json';
import { HAND_CLASSES } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { dealBasicCard } from '../deal/basic-deal';
import { gradeAdvanced, gradeBasic } from '../grade/grade';
import { createRandom } from '../random/random';
import { TIERS } from '../tier/tier';
import {
  ANSWER_RECORD_VERSION,
  buildAnswerRecord,
  RECORD_MODES,
  type AnswerRecord,
  type AnsweredCard,
  type RecordMode,
} from './answer-record';

const AT = 1765000000000;

const ADVANCED: AnsweredCard = {
  mode: 'advanced',
  hand: 'AKs',
  cards: [makeCard(12, 2), makeCard(11, 2)],
  spot: { seat: 'HJ', situation: 'raise' },
  answer: 'raise',
  answerMs: 1840,
  answeredAt: AT,
  deckId: 'D',
  lessonId: null,
};

const BASIC: AnsweredCard = {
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

const LESSON: AnsweredCard = {
  mode: 'lesson',
  hand: 'KQo',
  cards: [makeCard(11, 1), makeCard(10, 3)],
  spot: { seat: 'CO', situation: 'unopened' },
  answer: 'raise',
  answerMs: 2300,
  answeredAt: AT,
  deckId: null,
  lessonId: 'L',
};

const TIMED_OUT: AnsweredCard = {
  mode: 'advanced',
  hand: 'AA',
  cards: [makeCard(12, 0), makeCard(12, 1)],
  spot: { seat: 'UTG', situation: 'unopened' },
  answer: null,
  answerMs: 3000,
  answeredAt: AT,
  deckId: 'D',
  lessonId: null,
};

const CARD_TEXT = /^[2-9TJQKA][cdhs]$/;

function expectInvariants(record: AnswerRecord): void {
  expect(record.schemaVersion).toBe(2);
  expect(record.cards).toHaveLength(2);
  for (const c of record.cards) expect(c).toMatch(CARD_TEXT);
  const id = record.mode === 'lesson' ? record.lessonId : record.deckId;
  const other = record.mode === 'lesson' ? record.deckId : record.lessonId;
  expect(typeof id === 'string' && id !== '').toBe(true);
  expect(other).toBeNull();
}

function idsFor(mode: RecordMode): Pick<AnsweredCard, 'deckId' | 'lessonId'> {
  return mode === 'lesson' ? { deckId: null, lessonId: 'L' } : { deckId: 'D', lessonId: null };
}

// 30_000 ms: timed out at the 5,000 ms default under coverage on CI (run 47742207036).
it('grades every Basic and Advanced answer exactly as gradeBasic and gradeAdvanced', () => {
  let basicCases = 0;
  let advancedCases = 0;
  for (const hand of HAND_CLASSES) {
    const { cards } = dealBasicCard(createRandom(1), hand);
    for (const tier of TIERS) {
      const record = buildAnswerRecord({ ...BASIC, hand, cards, answer: tier });
      expect({ grade: record.grade, major: record.major }).toStrictEqual(gradeBasic(hand, tier));
      expect(record.answer).toBe(tier);
      expect(record.timedOut).toBe(false);
      expectInvariants(record);
      basicCases++;
    }
  }
  for (const spot of DRILLABLE_SPOTS) {
    HAND_CLASSES.forEach((hand, i) => {
      const { cards } = dealBasicCard(createRandom(1), hand);
      const modes: readonly RecordMode[] = i === 0 ? ['advanced', 'focus', 'lesson'] : ['advanced'];
      for (const answer of legalAnswers(spot)) {
        const expected = gradeAdvanced(spot, hand, answer);
        for (const mode of modes) {
          const record = buildAnswerRecord({
            ...ADVANCED,
            mode,
            ...idsFor(mode),
            hand,
            cards,
            spot,
            answer,
          });
          expect({ grade: record.grade, major: record.major }).toStrictEqual(expected);
          expect(record.answer).toBe(answer);
          expect(record.timedOut).toBe(false);
          expect(record.mode).toBe(mode);
          expectInvariants(record);
          if (mode === 'advanced') advancedCases++;
        }
      }
    });
  }
  expect(basicCases).toBe(845);
  expect(advancedCases).toBe(23660);
}, 30_000);

it('the record is a fixed, versioned, plain-data shape', () => {
  const answered = buildAnswerRecord(ADVANCED);
  const timedOut = buildAnswerRecord(TIMED_OUT);
  for (const record of [answered, timedOut]) {
    expect(Object.keys(record)).toStrictEqual([
      'schemaVersion',
      'answeredAt',
      'mode',
      'hand',
      'cards',
      'spot',
      'answer',
      'grade',
      'major',
      'answerMs',
      'timedOut',
      'chartVersion',
      'deckId',
      'lessonId',
      'retry',
    ]);
    expect(JSON.parse(JSON.stringify(record))).toStrictEqual(record);
    expect(structuredClone(record)).toStrictEqual(record);
    expect(record.chartVersion).toBe(FULL_RING_CHART_VERSION);
    expect((record.deckId === null) !== (record.lessonId === null)).toBe(true);
    expect(typeof record.cards[0]).toBe('string');
    expect(typeof record.cards[1]).toBe('string');
  }
  expect(ANSWER_RECORD_VERSION).toBe(2);
  expect(FULL_RING_CHART_VERSION).toBe(manifest.version);
  expect(FULL_RING_CHART_VERSION).toBe(1);
  expect(answered.spot).not.toBe(ADVANCED.spot);
  expect(answered.spot).toStrictEqual(ADVANCED.spot);
  expect(answered.cards).toStrictEqual(['Ah', 'Kh']);
  expect(timedOut.answer).toBe('Time-out');
  expect(RECORD_MODES).toStrictEqual(['basic', 'advanced', 'focus', 'lesson']);

  expect(buildAnswerRecord({ ...ADVANCED, answerMs: 1840.4 }).answerMs).toBe(1840);
  expect(buildAnswerRecord({ ...ADVANCED, answerMs: 1840.5 }).answerMs).toBe(1841);
  expect(buildAnswerRecord({ ...ADVANCED, answerMs: 0 }).answerMs).toBe(0);
  expect(buildAnswerRecord(ADVANCED)).toStrictEqual(answered);
  expect(buildAnswerRecord(TIMED_OUT)).toStrictEqual(timedOut);
});

it('rejects inconsistent or invalid cards with a RangeError', () => {
  const rejects = (card: AnsweredCard, message: string) =>
    expect(() => buildAnswerRecord(card)).toThrow(new RangeError(message));

  rejects({ ...BASIC, deckId: null }, 'basic record needs a deck id and no lesson id');
  rejects({ ...ADVANCED, lessonId: 'L' }, 'advanced record needs a deck id and no lesson id');
  rejects({ ...BASIC, deckId: '' }, 'basic record needs a deck id and no lesson id');
  rejects({ ...LESSON, deckId: 'D' }, 'lesson record needs a lesson id and no deck id');
  rejects({ ...BASIC, spot: { seat: 'HJ', situation: 'raise' } }, 'basic record has no spot');
  rejects({ ...ADVANCED, mode: 'focus', spot: null }, 'focus record needs a spot');
  rejects({ ...ADVANCED, answeredAt: -1 }, 'Invalid answeredAt -1');
  rejects({ ...ADVANCED, answeredAt: 1.5 }, 'Invalid answeredAt 1.5');
  rejects({ ...ADVANCED, answeredAt: NaN }, 'Invalid answeredAt NaN');
  rejects({ ...ADVANCED, answerMs: -1 }, 'Invalid answerMs -1');
  rejects({ ...ADVANCED, answerMs: Infinity }, 'Invalid answerMs Infinity');
  rejects({ ...ADVANCED, hand: 'AKx' }, 'Unknown hand class AKx');
  rejects({ ...ADVANCED, cards: [52, 46] }, 'Invalid card: 52');
  rejects({ ...ADVANCED, cards: [makeCard(12, 2), makeCard(11, 1)] }, 'Cards Ah Kd are not AKs');
  rejects({ ...TIMED_OUT, cards: [makeCard(12, 2), makeCard(12, 2)] }, 'Cards Ah Ah are not AA');
  expect(
    buildAnswerRecord({ ...ADVANCED, cards: [makeCard(11, 2), makeCard(12, 2)] }).cards,
  ).toStrictEqual(['Kh', 'Ah']);
  rejects({ ...BASIC, answer: 'raise' }, 'Unknown tier raise');
  rejects({ ...ADVANCED, answer: 'check' }, 'Answer check is not legal in HJ raise');
  rejects(
    { ...TIMED_OUT, spot: { seat: 'BB', situation: 'unopened' } },
    'Chart has no spot BB unopened',
  );
  rejects({ ...LESSON, retry: true }, 'lesson record cannot be a retry');
  expect(buildAnswerRecord({ ...LESSON, retry: false }).retry).toBe(false);
  expect(buildAnswerRecord({ ...BASIC, retry: true }).retry).toBe(true);
  expect(buildAnswerRecord(ADVANCED).retry).toBe(false);
});
