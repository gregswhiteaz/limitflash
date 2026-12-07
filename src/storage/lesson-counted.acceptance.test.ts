import { expect, it } from 'vitest';
import { accuracyOf, formatPercent } from '../core/accuracy/accuracy';
import { makeCard } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard } from '../core/deal/basic-deal';
import { buildBasicDeck } from '../core/deck/deck';
import { unlockedLevels } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { countedAnswers } from '../core/record/counted-answers';
import { schedulesFrom } from '../core/schedule/schedule';
import type { Tier } from '../core/tier/tier';
import { createMemoryProgressStore } from './memory-store';
import { storeAnswer } from './store-answer';

// TASK-3.12 (REQ-014.3, REQ-014.2): lesson practice records count for scheduling only.

const T = Date.parse('2026-01-10T12:00:00Z');

function basic(
  hand: HandClass,
  answer: Tier,
  i: number,
  from: { lessonId: string } | { deckId: string; retry?: boolean },
): AnswerRecord {
  const lesson = 'lessonId' in from;
  return buildAnswerRecord({
    mode: lesson ? 'lesson' : 'basic',
    hand,
    cards: dealBasicCard(createRandom(1), hand).cards,
    spot: null,
    answer,
    answerMs: 1200,
    answeredAt: T + i,
    deckId: lesson ? null : from.deckId,
    lessonId: lesson ? from.lessonId : null,
    retry: lesson ? false : (from.retry ?? false),
  });
}

/** UTG unopened AA answered Raise (Correct): a level-1 card, as a drill or a lesson-2 practice record. */
function advanced(i: number, lessonId: string | null): AnswerRecord {
  return buildAnswerRecord({
    mode: lessonId === null ? 'advanced' : 'lesson',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: 'raise',
    answerMs: 1000,
    answeredAt: T + i,
    deckId: lessonId === null ? 'deck-1' : null,
    lessonId,
  });
}

it('lesson practice records are left out of counted answers, accuracy and the total', async () => {
  const store = createMemoryProgressStore();
  const drill: AnswerRecord[] = [];
  for (let i = 0; i < 10; i++) {
    const record = basic('AA', i < 8 ? 'premium' : 'trash', i, { deckId: 'deck-1' });
    drill.push(record);
    await storeAnswer(store, record);
    if (i % 2 === 0) {
      const lesson = basic('AKs', 'premium', 100 + i, { lessonId: 'lesson-1' });
      expect(lesson.grade).toBe('correct');
      await storeAnswer(store, lesson);
    }
  }
  expect(drill.map((r) => r.grade)).toStrictEqual([...Array(8).fill('correct'), 'wrong', 'wrong']);

  const history = await store.readAnswers();
  expect(history).toHaveLength(15);
  expect(history.filter((r) => r.mode === 'lesson')).toHaveLength(5);
  const counted = countedAnswers(history);
  expect(counted).toStrictEqual(drill);
  const acc = accuracyOf(counted);
  expect(acc).toMatchObject({ answered: 10, correct: 8, wrong: 2 });
  expect(formatPercent(acc)).toBe('80.0%');
  expect(counted.length).toBe(10);
  // Control: the full history still holds the lesson records.
  expect(accuracyOf(history).answered).toBe(15);
});

it('lesson practice cards do not unlock level 2', () => {
  const drills = Array.from({ length: 49 }, (_, i) => advanced(i, null));
  const lessons = Array.from({ length: 5 }, (_, i) => advanced(49 + i, 'lesson-2'));
  expect(lessons.every((r) => r.grade === 'correct' && r.mode === 'lesson')).toBe(true);
  expect(unlockedLevels([...drills, ...lessons])).toStrictEqual([1]);
  // Control: one more counted Advanced Correct answer fills the window.
  expect(unlockedLevels([...drills, advanced(49, null)])).toStrictEqual([1, 2]);
});

it('only lesson and retry records count as nothing', () => {
  const history = [
    ...Array.from({ length: 3 }, (_, i) => basic('AA', 'premium', i, { lessonId: 'lesson-1' })),
    ...Array.from({ length: 2 }, (_, i) =>
      basic('KK', 'premium', 3 + i, { deckId: 'deck-1', retry: true }),
    ),
  ];
  expect(history.filter((r) => r.retry)).toHaveLength(2);
  const counted = countedAnswers(history);
  expect(counted).toStrictEqual([]);
  const acc = accuracyOf(counted);
  expect(acc).toMatchObject({ answered: 0, ratio: null });
  expect(formatPercent(acc)).toBe('—');
  expect(unlockedLevels(counted)).toStrictEqual([1]);
  expect(unlockedLevels(history)).toStrictEqual([1]);
  expect(counted.length).toBe(0);
});

it('a lesson Wrong card stays in the history and is dealt due next deck', async () => {
  const store = createMemoryProgressStore();
  const record = basic('72o', 'premium', 0, { lessonId: 'lesson-1' });
  await storeAnswer(store, record);

  const history = await store.readAnswers();
  expect(history).toStrictEqual([record]);
  expect(history[0]).toMatchObject({ mode: 'lesson', grade: 'wrong', retry: false });
  expect(countedAnswers(history)).toStrictEqual([]);

  const deck = buildBasicDeck({
    size: 10,
    schedules: schedulesFrom(await store.readEntries('schedules')),
    now: T,
    seed: 1,
  });
  const dealt = deck.filter((card) => card.hand === '72o');
  expect(dealt).toHaveLength(1);
  expect(dealt[0]).toMatchObject({ hand: '72o', key: 'basic:72o', origin: 'due' });
  expect(deck.indexOf(dealt[0] as (typeof deck)[number])).toBe(0);
});
