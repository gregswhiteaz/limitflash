import { expect, it } from 'vitest';
import { chartCell, type ChartAction, type Chart } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { computeTiers, tierOf, TIERS } from '../tier/tier';
import {
  chartExamples,
  freeTextProblems,
  lessonProblems,
  pageText,
  pageWordCount,
  type ActionExample,
  type Lesson,
} from './lesson';
import { LESSONS } from './lessons';

const P = (l: Lesson) => `${l.id} (${l.number} ${l.title})`;

function lessonOne(): Lesson {
  const lesson = LESSONS.find((l) => l.id === 'lesson-1');
  expect(lesson).toBeDefined();
  return lesson as Lesson;
}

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

it('lesson 1 states chart actions and tiers only through structured references', () => {
  const lesson = lessonOne();
  for (const [p, page] of lesson.pages.entries()) {
    for (const part of page.flat()) {
      if (typeof part === 'string') continue;
      const where = `page ${p + 1} ${JSON.stringify(part)}`;
      switch (part.kind) {
        case 'tier':
          expect(HAND_CLASSES, where).toContain(part.hand);
          expect(TIERS, where).toContain(part.tier);
          break;
        case 'action':
          expect(HAND_CLASSES, where).toContain(part.hand);
          expect([part.seat, part.situation, part.action].every(Boolean), where).toBe(true);
          break;
        case 'definition':
          expect(TIERS, where).toContain(part.tier);
          break;
        default:
          expect.unreachable(`unknown part on ${where}`);
      }
    }
  }
  expect(freeTextProblems(lesson)).toEqual([]);
  const kinds = new Set(chartExamples(lesson).map(({ example }) => example.kind));
  expect(kinds).toEqual(new Set(['tier', 'action']));
});

it("every lesson's chart examples match the bundled chart and tiers", () => {
  expect(lessonProblems(LESSONS)).toEqual([]);
  for (const lesson of LESSONS) {
    for (const { page, example } of chartExamples(lesson)) {
      const where = `${P(lesson)} page ${page}: ${JSON.stringify(example)}`;
      if (example.kind === 'tier') {
        expect(tierOf(example.hand), where).toBe(example.tier);
      } else {
        const cell = chartCell(FULL_RING_CHART, example.seat, example.situation, example.hand);
        expect(cell.action, where).toBe(example.action);
      }
    }
  }
});

it('changing one referenced cell or tier makes the content check fail and name the lesson, page and reference', () => {
  const tiers = computeTiers(FULL_RING_CHART);
  let actionCount = 0;
  let tierCount = 0;
  for (const lesson of LESSONS) {
    for (const { page, example } of chartExamples(lesson)) {
      if (example.kind === 'action') {
        actionCount++;
        const changed = NEXT_ACTION[example.action];
        const chart = chartWithAction(example, changed);
        const { seat, situation, hand, action } = example;
        expect(lessonProblems(LESSONS, { chart, tiers })).toContain(
          `${P(lesson)} page ${page}: action example ${seat} ${situation} ${hand} ${action} does not match the chart action ${changed}`,
        );
      } else {
        tierCount++;
        const changed = TIERS[(TIERS.indexOf(example.tier) + 1) % TIERS.length];
        expect(changed).toBeDefined();
        const testTiers = new Map(tiers);
        testTiers.set(example.hand, changed ?? example.tier);
        expect(lessonProblems(LESSONS, { chart: FULL_RING_CHART, tiers: testTiers })).toContain(
          `${P(lesson)} page ${page}: tier example ${example.hand} ${example.tier} does not match the chart tier ${changed}`,
        );
      }
    }
  }
  expect(actionCount).toBeGreaterThan(0);
  expect(tierCount).toBeGreaterThan(0);
  expect(lessonProblems(LESSONS)).toEqual([]);
});

it('lesson 1 Hand tiers has 3 to 6 pages of at most 120 words and at least one chart example', () => {
  const lesson = lessonOne();
  expect(lesson.number).toBe(1);
  expect(lesson.title).toBe('Hand tiers');
  expect(lesson.pages.length).toBeGreaterThanOrEqual(3);
  expect(lesson.pages.length).toBeLessThanOrEqual(6);
  for (const [i, page] of lesson.pages.entries()) {
    const words = pageWordCount(page);
    expect(words, `page ${i + 1} has ${words} words`).toBeLessThanOrEqual(120);
  }
  expect(chartExamples(lesson).length).toBeGreaterThanOrEqual(1);
});

it('lesson 1 pages show all five tier definitions word for word', () => {
  const text = lessonOne().pages.map(pageText).join('\n');
  for (const definition of [
    'Premium: re-raises even an early raise',
    'Strong: opens from under the gun',
    'Playable: opens from the middle seats',
    'Speculative: plays only from late seats or behind limpers',
    'Trash: folds outside the big blind',
  ]) {
    expect(text).toContain(definition);
  }
});
