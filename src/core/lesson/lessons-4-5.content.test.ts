import { expect, it } from 'vitest';
import { chartCell, SEATS, type Chart, type ChartAction, type Situation } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { computeTiers, TIERS } from '../tier/tier';
import {
  chartExamples,
  freeTextProblems,
  lessonProblems,
  MAX_PAGE_WORDS,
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

const actionExamples = (lesson: Lesson): ActionExample[] =>
  lesson.pages
    .flat(2)
    .filter((p): p is ActionExample => typeof p !== 'string' && p.kind === 'action');

it('lessons 4 and 5 have 3 to 6 pages of at most 120 words, chart examples from their own situations, and only structured references that match the chart', () => {
  const lesson4 = lessonById('lesson-4');
  const lesson5 = lessonById('lesson-5');
  expect([lesson4.number, lesson4.title]).toEqual([4, 'Behind limpers']);
  expect([lesson5.number, lesson5.title]).toEqual([5, 'Facing a raise']);
  const tiers = computeTiers(FULL_RING_CHART);

  const scopes: [Lesson, readonly Situation[]][] = [
    [lesson4, ['limpers']],
    [lesson5, ['raise', 'raise-and-calls']],
  ];
  for (const [lesson, situations] of scopes) {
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

    const examples = actionExamples(lesson);
    for (const example of examples) {
      expect(situations, JSON.stringify(example)).toContain(example.situation);
      expect(
        example.seat === 'BB' && example.situation === 'limpers' && example.action === 'call',
        JSON.stringify(example),
      ).toBe(false);
    }
    expect(new Set(examples.map((e) => e.situation))).toEqual(new Set(situations));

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
});
