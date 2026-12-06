import { describe, expect, it } from 'vitest';
import type { Chart, ChartSpot } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { computeTiers } from '../tier/tier';
import {
  chartExamples,
  freeTextProblems,
  lessonProblems,
  lessonsInOrder,
  pageText,
  pageWordCount,
  paragraphText,
  partText,
  type ActionExample,
  type Lesson,
  type LessonPage,
  type TierExample,
} from './lesson';

const filler = (n: number): string => 'word '.repeat(n);
const T_AA: TierExample = { kind: 'tier', hand: 'AA', tier: 'premium' };
const T_AKs: TierExample = { kind: 'tier', hand: 'AKs', tier: 'premium' };
const A_AQs: ActionExample = {
  kind: 'action',
  seat: 'UTG',
  situation: 'unopened',
  hand: 'AQs',
  action: 'raise',
};
const validPage: LessonPage = [[filler(117), T_AA]];
const plainPage: LessonPage = [[filler(120)]];

function lesson(pages: readonly LessonPage[], over: Partial<Lesson> = {}): Lesson {
  return { id: 'lesson-1', number: 1, title: 'Hand tiers', pages, ...over };
}

const pages = (k: number): LessonPage[] => Array.from({ length: k }, () => validPage);

function withCell(chart: Chart, spot: Pick<ChartSpot, 'seat' | 'situation'>, hand: string): Chart {
  return {
    spots: chart.spots.map((s) => {
      if (s.seat !== spot.seat || s.situation !== spot.situation) return s;
      const cells = new Map(s.cells);
      cells.set(hand, { action: 'fold', borderline: false, alternative: null });
      return { ...s, cells };
    }),
  };
}

describe('rendering', () => {
  it('partText renders tier, action and definition references', () => {
    expect(partText(T_AKs)).toBe('AKs is Premium');
    expect(partText(A_AQs)).toBe('AQs at UTG, unopened: Raise');
    expect(partText({ ...A_AQs, action: 'fold' })).toBe('AQs at UTG, unopened: Fold');
    expect(partText({ ...A_AQs, action: 'call' })).toBe('AQs at UTG, unopened: Call');
    expect(partText({ kind: 'definition', tier: 'speculative' })).toBe(
      'Speculative: plays only from late seats or behind limpers',
    );
    expect(partText('plain text ')).toBe('plain text ');
    expect(paragraphText(['For example, ', T_AKs, '.'])).toBe('For example, AKs is Premium.');
    expect(pageText([['one'], ['two', T_AA]])).toBe('one\ntwoAA is Premium');
  });

  it('pageWordCount counts rendered words including examples', () => {
    expect(pageWordCount([['For example, ', T_AKs, '.']])).toBe(5);
    expect(pageWordCount([[{ kind: 'definition', tier: 'premium' }]])).toBe(6);
    expect(pageWordCount([[' — : ']])).toBe(0);
    expect(pageWordCount([[filler(117), T_AA]])).toBe(120);
    expect(pageWordCount([['one'], ['two']])).toBe(2);
  });
});

it('lessonsInOrder sorts by number without mutating', () => {
  const three = lesson(pages(3), { id: 'lesson-3', number: 3, title: 'Folded to you' });
  const oneA = lesson(pages(3));
  const oneB = lesson(pages(3), { id: 'lesson-1b' });
  const input = [three, oneA, oneB];
  expect(lessonsInOrder(input)).toEqual([oneA, oneB, three]);
  expect(lessonsInOrder(input)[0]).toBe(oneA);
  expect(input).toEqual([three, oneA, oneB]);
});

it('chartExamples lists tier and action examples in reading order, skipping definitions', () => {
  const l = lesson([[[{ kind: 'definition', tier: 'trash' }]], [['x ', T_AKs], [A_AQs]], [[T_AA]]]);
  expect(chartExamples(l)).toEqual([
    { page: 2, example: T_AKs },
    { page: 2, example: A_AQs },
    { page: 3, example: T_AA },
  ]);
});

it('lessonProblems enforces 3 to 6 pages, at most 120 words a page and at least one chart example', () => {
  expect(lessonProblems([lesson(pages(2))])).toEqual([
    'lesson-1 (1 Hand tiers) has 2 pages; a lesson needs 3 to 6',
  ]);
  expect(lessonProblems([lesson(pages(7))])).toEqual([
    'lesson-1 (1 Hand tiers) has 7 pages; a lesson needs 3 to 6',
  ]);
  expect(lessonProblems([lesson([validPage, [[filler(118), T_AA]], validPage])])).toEqual([
    'lesson-1 (1 Hand tiers) page 2 has 121 words; a page allows at most 120',
  ]);
  expect(lessonProblems([lesson([plainPage, plainPage, plainPage])])).toEqual([
    'lesson-1 (1 Hand tiers) has no chart example',
  ]);

  expect(lessonProblems([lesson(pages(3))])).toEqual([]);
  expect(lessonProblems([lesson(pages(6))])).toEqual([]);
  expect(lessonProblems([lesson([validPage, plainPage, plainPage])])).toEqual([]);
  expect(
    lessonProblems([lesson([validPage, plainPage, plainPage, plainPage, plainPage, plainPage])]),
  ).toEqual([]);
});

it('lessonProblems names the lesson, page and reference of a mismatched example', () => {
  const fixture = lesson([plainPage, [['For example, ', T_AKs, '. ', A_AQs]], plainPage]);
  const bundledTiers = computeTiers(FULL_RING_CHART);
  const tiers = new Map(bundledTiers);
  tiers.set('AKs', 'strong');
  const chart = withCell(FULL_RING_CHART, { seat: 'UTG', situation: 'unopened' }, 'AQs');

  expect(lessonProblems([fixture], { chart, tiers })).toEqual([
    'lesson-1 (1 Hand tiers) page 2: tier example AKs premium does not match the chart tier strong',
    'lesson-1 (1 Hand tiers) page 2: action example UTG unopened AQs raise does not match the chart action fold',
  ]);
  expect(lessonProblems([fixture])).toEqual([]);
  expect(lessonProblems([fixture], { chart: FULL_RING_CHART, tiers: bundledTiers })).toEqual([]);
});

it('lessonProblems reports unresolvable references, duplicate lessons and wrong titles', () => {
  const unknownHand = lesson([[[filler(10), { ...T_AA, hand: 'AKx' }]], validPage, validPage]);
  expect(lessonProblems([unknownHand])).toEqual([
    'lesson-1 (1 Hand tiers) page 1: tier example AKx premium does not resolve: Unknown hand class AKx',
  ]);

  const noSpot = lesson([
    [[{ kind: 'action', seat: 'UTG', situation: 'blind-defence', hand: 'AA', action: 'raise' }]],
    validPage,
    validPage,
  ]);
  expect(lessonProblems([noSpot])).toEqual([
    'lesson-1 (1 Hand tiers) page 1: action example UTG blind-defence AA raise does not resolve: Chart has no spot UTG blind-defence',
  ]);

  const first = lesson(pages(3));
  const sameId = lesson(pages(3), { number: 2, title: 'Position and seat groups' });
  expect(lessonProblems([first, sameId])).toEqual([
    'lesson-1 (2 Position and seat groups) has the same id as an earlier lesson',
  ]);

  const sameNumber = lesson(pages(3), { id: 'lesson-1b' });
  expect(lessonProblems([first, sameNumber])).toEqual([
    'lesson-1b (1 Hand tiers) has the same number as an earlier lesson',
  ]);

  const eight = lesson(pages(3), { id: 'lesson-8', number: 8, title: 'Extra' });
  expect(lessonProblems([eight])).toEqual([
    'lesson-8 (8 Extra) has number 8; lessons are numbered 1 to 7',
  ]);
  expect(lessonProblems([lesson(pages(3), { number: 1.5 })])).toEqual([
    'lesson-1 (1.5 Hand tiers) has number 1.5; lessons are numbered 1 to 7',
  ]);
  expect(lessonProblems([lesson(pages(3), { number: 0 })])).toEqual([
    'lesson-1 (0 Hand tiers) has number 0; lessons are numbered 1 to 7',
  ]);

  const wrongTitle = lesson(pages(3), { title: 'Tiers' });
  expect(lessonProblems([wrongTitle])).toEqual([
    'lesson-1 (1 Tiers) should be titled "Hand tiers" (REQ-012.1)',
  ]);

  const input = [unknownHand, noSpot, first, sameId, sameNumber, eight, wrongTitle];
  const snapshot = structuredClone(input);
  lessonProblems(input);
  expect(input).toEqual(snapshot);
});

it('lessonProblems rethrows an error that is not a RangeError', () => {
  const chart = {
    spots: FULL_RING_CHART.spots.map((s) => ({
      ...s,
      cells: {
        get: () => {
          throw new TypeError('broken');
        },
      } as unknown as ChartSpot['cells'],
    })),
  };
  const l = lesson([[[A_AQs]], validPage, validPage]);
  expect(() => lessonProblems([l], { chart, tiers: computeTiers() })).toThrow(TypeError);
});

it('freeTextProblems flags tier names, chart actions and hand classes typed as text', () => {
  const typed = lesson([
    [['Strong hands ', 're-raise ', 'with AKs', 'folds.']],
    validPage,
    validPage,
  ]);
  expect(freeTextProblems(typed)).toEqual([
    'lesson-1 (1 Hand tiers) page 1: "Strong" is typed as free text; use a reference',
    'lesson-1 (1 Hand tiers) page 1: "raise" is typed as free text; use a reference',
    'lesson-1 (1 Hand tiers) page 1: "AKs" is typed as free text; use a reference',
    'lesson-1 (1 Hand tiers) page 1: "folds" is typed as free text; use a reference',
  ]);

  const oneRun = lesson([validPage, [['AKs, then TRASH or calling; 72o.']], validPage]);
  expect(freeTextProblems(oneRun)).toEqual([
    'lesson-1 (1 Hand tiers) page 2: "AKs" is typed as free text; use a reference',
    'lesson-1 (1 Hand tiers) page 2: "TRASH" is typed as free text; use a reference',
    'lesson-1 (1 Hand tiers) page 2: "calling" is typed as free text; use a reference',
    'lesson-1 (1 Hand tiers) page 2: "72o" is typed as free text; use a reference',
  ]);

  const referenced = lesson([
    [
      [{ kind: 'definition', tier: 'strong' }, ' ', { kind: 'definition', tier: 'premium' }],
      [T_AKs, ' ', { kind: 'definition', tier: 'trash' }, ' ', A_AQs],
    ],
    [['Strongest, aks, recalls and raiser are not banned words.']],
    validPage,
  ]);
  expect(freeTextProblems(referenced)).toEqual([]);
});
