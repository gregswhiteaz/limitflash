import { expect, it } from 'vitest';
import { makeCard } from '../cards/cards';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { buildAnswerRecord, type AnswerRecord, type RecordMode } from '../record/answer-record';
import { levelOf, newestUnlockedLevel, unlockedLevels, type LevelAnswer } from './level';

const SEAT_OF: Record<Situation, Seat> = {
  unopened: 'CO',
  limpers: 'BTN',
  raise: 'CO',
  'raise-and-calls': 'BTN',
  're-raise': 'CO',
  're-raise-not-mine': 'BB',
  'blind-defence-early': 'BB',
  'blind-defence': 'SB',
};

function answers(
  n: number,
  situation: Situation,
  grade: GradeLevel,
  opts: { mode?: RecordMode } = {},
): LevelAnswer[] {
  return Array.from({ length: n }, () => ({
    mode: opts.mode ?? 'advanced',
    spot: { seat: SEAT_OF[situation], situation },
    grade,
    timedOut: false,
  }));
}

const level1 = (n: number) => answers(n, 'unopened', 'correct');
const level2 = (n: number) => answers(n, 'limpers', 'correct');
const wrong1 = (n: number) => answers(n, 'unopened', 'wrong');

it('the window is the last 50 cards and Acceptable counts as credited', () => {
  const at88 = [...wrong1(6), ...level1(44)];
  expect(newestUnlockedLevel(at88)).toBe(1);
  expect(newestUnlockedLevel([...at88, ...level1(1)])).toBe(2);

  const withAcceptable = [...level1(40), ...answers(5, 'unopened', 'acceptable'), ...wrong1(5)];
  expect(newestUnlockedLevel(withAcceptable)).toBe(2);
  const short = [...level1(39), ...answers(5, 'unopened', 'acceptable'), ...wrong1(6)];
  expect(newestUnlockedLevel(short)).toBe(1);

  const unlockedFirst = [...level1(45), ...wrong1(5)];
  expect(newestUnlockedLevel(unlockedFirst)).toBe(2);
  expect(newestUnlockedLevel([...unlockedFirst, ...wrong1(1)])).toBe(2);
});

it('only Advanced and Focus records with a spot count', () => {
  const focus = [
    ...answers(45, 'unopened', 'correct', { mode: 'focus' }),
    ...answers(5, 'unopened', 'wrong', { mode: 'focus' }),
  ];
  expect(newestUnlockedLevel(focus)).toBe(2);

  const mixed = [...level1(25), ...answers(25, 'unopened', 'correct', { mode: 'focus' })];
  expect(newestUnlockedLevel(mixed)).toBe(2);

  const ignored: LevelAnswer[] = [
    ...Array.from({ length: 5 }, (): LevelAnswer => ({
      mode: 'basic',
      spot: null,
      grade: 'correct',
    })),
    ...answers(5, 'unopened', 'correct', { mode: 'lesson' }),
    ...Array.from({ length: 5 }, (): LevelAnswer => ({
      mode: 'advanced',
      spot: null,
      grade: 'correct',
    })),
  ];
  const history = [...level1(49), ...ignored];
  expect(newestUnlockedLevel(history)).toBe(1);
  expect(newestUnlockedLevel([...history, ...level1(1)])).toBe(2);
});

it('replays in order and re-checks the new level at once', () => {
  const unlockThenDrop = [...level1(50), ...wrong1(50)];
  const copy = structuredClone(unlockThenDrop);
  expect(newestUnlockedLevel(unlockThenDrop)).toBe(2);
  expect(unlockThenDrop).toStrictEqual(copy);

  expect(newestUnlockedLevel([...wrong1(50), ...level1(50)])).toBe(2);
  expect(newestUnlockedLevel([...wrong1(50), ...level1(44)])).toBe(1);

  const handBuilt = [...level2(50), ...level1(50)];
  expect(newestUnlockedLevel(handBuilt.slice(0, 99))).toBe(1);
  expect(newestUnlockedLevel(handBuilt)).toBe(3);
  expect(handBuilt).toStrictEqual([...level2(50), ...level1(50)]);
});

it('rejects unknown situations and accepts answer records', () => {
  expect(() => levelOf('bogus' as Situation)).toThrow(new RangeError('Unknown situation bogus'));
  expect(() => levelOf('x'.repeat(25) as Situation)).toThrow(
    new RangeError(`Unknown situation ${'x'.repeat(20)}...`),
  );
  const bogus: LevelAnswer = {
    mode: 'advanced',
    spot: { seat: 'CO', situation: 'bogus' as Situation },
    grade: 'correct',
  };
  expect(() => newestUnlockedLevel([...level1(3), bogus])).toThrow(
    new RangeError('Unknown situation bogus'),
  );

  const records: AnswerRecord[] = Array.from({ length: 50 }, (_, i) =>
    buildAnswerRecord({
      mode: 'advanced',
      hand: 'AA',
      cards: [makeCard(12, 0), makeCard(12, 3)],
      spot: { seat: 'CO', situation: 'unopened' },
      answer: 'raise',
      answerMs: 1000,
      answeredAt: 1_700_000_000_000 + i,
      deckId: 'D',
      lessonId: null,
    }),
  );
  expect(records.every((r) => r.grade === 'correct')).toBe(true);
  expect(unlockedLevels(records)).toStrictEqual([1, 2]);
});
