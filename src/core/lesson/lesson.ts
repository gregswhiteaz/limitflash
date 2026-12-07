import { chartCell, type Chart, type ChartAction, type Seat, type Situation } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { seatLabel } from '../seat/seat-group';
import { computeTiers, TIER_DEFINITIONS, TIER_NAMES, type Tier } from '../tier/tier';

export interface TierExample {
  readonly kind: 'tier';
  readonly hand: HandClass;
  readonly tier: Tier;
}

export interface ActionExample {
  readonly kind: 'action';
  readonly seat: Seat;
  readonly situation: Situation;
  readonly hand: HandClass;
  readonly action: ChartAction;
}

/** Renders the REQ-004.8 definition; not a chart example. */
export interface TierDefinition {
  readonly kind: 'definition';
  readonly tier: Tier;
}

/** Names a seat as "<seat> (<group>)" (REQ-003.2); not a chart example. */
export interface SeatReference {
  readonly kind: 'seat';
  readonly seat: Seat;
}

export type ChartExample = TierExample | ActionExample;
/** Text runs join verbatim, so authors write their own spaces and punctuation. */
export type LessonPart = string | ChartExample | TierDefinition | SeatReference;
export type LessonParagraph = readonly LessonPart[];
export type LessonPage = readonly LessonParagraph[];

export interface Lesson {
  /** 'lesson-<number>'. */
  readonly id: string;
  /** 1..7. */
  readonly number: number;
  /** The REQ-012.1 title for that number. */
  readonly title: string;
  readonly pages: readonly LessonPage[];
}

export interface ChartSource {
  readonly chart: Chart;
  readonly tiers: ReadonlyMap<HandClass, Tier>;
}

/** REQ-012.1 titles; index + 1 = lesson number. */
export const LESSON_TITLES: readonly string[] = [
  'Hand tiers',
  'Position and seat groups',
  'Folded to you',
  'Behind limpers',
  'Facing a raise',
  'Re-raises',
  'Playing the blinds',
];

export const MIN_PAGES = 3;
export const MAX_PAGES = 6;
export const MAX_PAGE_WORDS = 120;

const ACTION_NAMES: Readonly<Record<ChartAction, string>> = {
  fold: 'Fold',
  call: 'Call',
  raise: 'Raise',
};

export function partText(part: LessonPart): string {
  if (typeof part === 'string') return part;
  switch (part.kind) {
    case 'tier':
      return `${part.hand} is ${TIER_NAMES[part.tier]}`;
    case 'action':
      return `${part.hand} at ${part.seat}, ${part.situation}: ${ACTION_NAMES[part.action]}`;
    case 'definition':
      return `${TIER_NAMES[part.tier]}: ${TIER_DEFINITIONS[part.tier]}`;
    case 'seat':
      return seatLabel(part.seat);
  }
}

export function paragraphText(paragraph: LessonParagraph): string {
  return paragraph.map(partText).join('');
}

export function pageText(page: LessonPage): string {
  return page.map(paragraphText).join('\n');
}

export function pageWordCount(page: LessonPage): number {
  return pageText(page)
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

function isChartExample(part: LessonPart): part is ChartExample {
  return typeof part !== 'string' && (part.kind === 'tier' || part.kind === 'action');
}

/** Every chart example in reading order; page is 1-based. */
export function chartExamples(lesson: Lesson): { page: number; example: ChartExample }[] {
  return lesson.pages.flatMap((page, i) =>
    page
      .flat()
      .filter(isChartExample)
      .map((example) => ({ page: i + 1, example })),
  );
}

/** Sorted by number, ties kept in input order; the input is not mutated. */
export function lessonsInOrder(lessons: readonly Lesson[]): Lesson[] {
  return [...lessons].sort((a, b) => a.number - b.number);
}

const label = (lesson: Lesson): string => `${lesson.id} (${lesson.number} ${lesson.title})`;

function exampleProblem(example: ChartExample, source: ChartSource): string | undefined {
  if (example.kind === 'tier') {
    const ref = `tier example ${example.hand} ${example.tier}`;
    const actual = source.tiers.get(example.hand);
    if (actual === undefined) return `${ref} does not resolve: Unknown hand class ${example.hand}`;
    return actual === example.tier ? undefined : `${ref} does not match the chart tier ${actual}`;
  }
  const { seat, situation, hand, action } = example;
  const ref = `action example ${seat} ${situation} ${hand} ${action}`;
  let actual: ChartAction;
  try {
    actual = chartCell(source.chart, seat, situation, hand).action;
  } catch (error) {
    if (error instanceof RangeError) return `${ref} does not resolve: ${error.message}`;
    throw error;
  }
  return actual === action ? undefined : `${ref} does not match the chart action ${actual}`;
}

let defaultSource: ChartSource | undefined;

/** [] when every lesson is valid. Pure; input untouched. Default source: bundled chart + computeTiers(it). */
export function lessonProblems(lessons: readonly Lesson[], source?: ChartSource): string[] {
  const src = source ?? (defaultSource ??= { chart: FULL_RING_CHART, tiers: computeTiers() });
  const problems: string[] = [];
  lessons.forEach((lesson, i) => {
    const p = label(lesson);
    const earlier = lessons.slice(0, i);
    if (earlier.some((l) => l.id === lesson.id)) {
      problems.push(`${p} has the same id as an earlier lesson`);
    }
    if (earlier.some((l) => l.number === lesson.number)) {
      problems.push(`${p} has the same number as an earlier lesson`);
    }
    if (!Number.isInteger(lesson.number) || lesson.number < 1 || lesson.number > 7) {
      problems.push(`${p} has number ${lesson.number}; lessons are numbered 1 to 7`);
    } else {
      const expected = LESSON_TITLES[lesson.number - 1];
      if (lesson.title !== expected) {
        problems.push(`${p} should be titled "${expected}" (REQ-012.1)`);
      }
    }
    const pageCount = lesson.pages.length;
    if (pageCount < MIN_PAGES || pageCount > MAX_PAGES) {
      problems.push(`${p} has ${pageCount} pages; a lesson needs ${MIN_PAGES} to ${MAX_PAGES}`);
    }
    lesson.pages.forEach((page, j) => {
      const words = pageWordCount(page);
      if (words > MAX_PAGE_WORDS) {
        problems.push(
          `${p} page ${j + 1} has ${words} words; a page allows at most ${MAX_PAGE_WORDS}`,
        );
      }
    });
    const examples = chartExamples(lesson);
    for (const { page, example } of examples) {
      const problem = exampleProblem(example, src);
      if (problem !== undefined) problems.push(`${p} page ${page}: ${problem}`);
    }
    if (examples.length === 0) problems.push(`${p} has no chart example`);
  });
  return problems;
}

const BANNED_WORDS =
  /\b(premium|strong|playable|speculative|trash|fold|folds|folded|folding|call|calls|called|calling|raise|raises|raised|raising)\b/gi;
const HAND_CLASS_SET: ReadonlySet<string> = new Set(HAND_CLASSES);

/** D-4 rule; [] when no text run states a tier, chart action or hand class. */
export function freeTextProblems(lesson: Lesson): string[] {
  const p = label(lesson);
  const problems: string[] = [];
  lesson.pages.forEach((page, i) => {
    for (const part of page.flat()) {
      if (typeof part !== 'string') continue;
      const found = [
        ...part.matchAll(BANNED_WORDS),
        ...[...part.matchAll(/[A-Za-z0-9]+/g)].filter((m) => HAND_CLASS_SET.has(m[0])),
      ].sort((a, b) => a.index - b.index);
      for (const [match] of found) {
        problems.push(`${p} page ${i + 1}: "${match}" is typed as free text; use a reference`);
      }
    }
  });
  return problems;
}
