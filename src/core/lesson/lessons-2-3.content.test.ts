import { expect, it } from 'vitest';
import { chartCell, SEATS, type Chart, type ChartAction } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { seatLabel } from '../seat/seat-group';
import { computeTiers, TIERS } from '../tier/tier';
import {
  chartExamples,
  freeTextProblems,
  lessonProblems,
  MAX_PAGE_WORDS,
  pageText,
  pageWordCount,
  type ActionExample,
  type Lesson,
} from './lesson';
import { LESSONS } from './lessons';

const P = (l: Lesson) => `${l.id} (${l.number} ${l.title})`;

const NEXT_ACTION: Readonly<Record<ChartAction, ChartAction>> = {
  fold: 'call',
  call: 'raise',
  raise: 'fold',
};

function chartWithAction(example: ActionExample, action: ChartAction): Chart {
  return {
    spots: FULL_RING_CHART.spots.map((s) => {
      if (s.seat !== example.seat || s.situation !== example.situation) return s;
      const cells = new Map(s.cells);
      const cell = chartCell(FULL_RING_CHART, s.seat, s.situation, example.hand);
      cells.set(example.hand, { ...cell, action });
      return { ...s, cells };
    }),
  };
}

function lessonById(id: string): Lesson {
  const lesson = LESSONS.find((l) => l.id === id);
  expect(lesson, id).toBeDefined();
  return lesson as Lesson;
}

it('lessons 2 and 3 have 3 to 6 pages of at most 120 words, a chart example, and only structured references that match the chart', () => {
  const lesson2 = lessonById('lesson-2');
  const lesson3 = lessonById('lesson-3');
  expect([lesson2.number, lesson2.title]).toEqual([2, 'Position and seat groups']);
  expect([lesson3.number, lesson3.title]).toEqual([3, 'Folded to you']);
  const tiers = computeTiers(FULL_RING_CHART);

  for (const lesson of [lesson2, lesson3]) {
    expect(lesson.pages.length, P(lesson)).toBeGreaterThanOrEqual(3);
    expect(lesson.pages.length, P(lesson)).toBeLessThanOrEqual(6);
    for (const page of lesson.pages) {
      expect(pageWordCount(page), P(lesson)).toBeLessThanOrEqual(MAX_PAGE_WORDS);
    }
    expect(chartExamples(lesson).length, P(lesson)).toBeGreaterThanOrEqual(1);

    for (const [p, page] of lesson.pages.entries()) {
      for (const part of page.flat()) {
        if (typeof part === 'string') continue;
        const where = `${P(lesson)} page ${p + 1} ${JSON.stringify(part)}`;
        switch (part.kind) {
          case 'tier':
            expect(HAND_CLASSES, where).toContain(part.hand);
            expect(TIERS, where).toContain(part.tier);
            break;
          case 'action':
            expect(
              chartCell(FULL_RING_CHART, part.seat, part.situation, part.hand).action,
              where,
            ).toBe(part.action);
            break;
          case 'definition':
            expect(TIERS, where).toContain(part.tier);
            break;
          case 'seat':
            expect(SEATS, where).toContain(part.seat);
            break;
          default:
            expect.unreachable(`unknown part on ${where}`);
        }
      }
    }
    expect(lessonProblems([lesson])).toEqual([]);
    expect(freeTextProblems(lesson)).toEqual([]);

    for (const { page, example } of chartExamples(lesson)) {
      if (example.kind !== 'action') continue;
      const changed = NEXT_ACTION[example.action];
      const { seat, situation, hand, action } = example;
      expect(
        lessonProblems([lesson], { chart: chartWithAction(example, changed), tiers }),
      ).toContain(
        `${P(lesson)} page ${page}: action example ${seat} ${situation} ${hand} ${action} does not match the chart action ${changed}`,
      );
    }
  }

  const text = lesson2.pages.map(pageText).join('\n');
  for (const seat of SEATS) expect(text).toContain(seatLabel(seat));
});
