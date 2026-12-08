import { expect, it } from 'vitest';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import {
  basedOnText,
  MASTERY_MIN_CARDS,
  MASTERY_WINDOW,
  masteryByCategory,
  type MasteryAnswer,
  type MasteryCategoryId,
} from './mastery';

const IDS: readonly MasteryCategoryId[] = [
  'basic',
  'advanced',
  'early',
  'middle',
  'late',
  'blinds',
  'level-1',
  'level-2',
  'level-3',
  'level-4',
  'level-5',
  'level-6',
];

const LABELS = [
  'Basic',
  'Advanced overall',
  'Early',
  'Middle',
  'Late',
  'Blinds',
  'Level 1',
  'Level 2',
  'Level 3',
  'Level 4',
  'Level 5',
  'Level 6',
];

const basic = (
  grade: GradeLevel = 'correct',
  extra: Partial<MasteryAnswer> = {},
): MasteryAnswer => ({
  mode: 'basic',
  spot: null,
  grade,
  ...extra,
});

const advanced = (
  seat: Seat,
  situation: Situation,
  grade: GradeLevel = 'correct',
): MasteryAnswer => ({
  mode: 'advanced',
  spot: { seat, situation },
  grade,
});

/** For each category: one member answer, and every category that answer counts in. */
const MEMBER: Record<MasteryCategoryId, [MasteryAnswer, MasteryCategoryId[]]> = {
  basic: [basic(), ['basic']],
  advanced: [advanced('MP', 'raise'), ['advanced', 'middle', 'level-3']],
  early: [advanced('UTG', 'unopened'), ['advanced', 'early', 'level-1']],
  middle: [advanced('MP', 'raise'), ['advanced', 'middle', 'level-3']],
  late: [advanced('BTN', 'limpers'), ['advanced', 'late', 'level-2']],
  blinds: [advanced('BB', 'blind-defence-early'), ['advanced', 'blinds', 'level-6']],
  'level-1': [advanced('UTG', 'unopened'), ['advanced', 'early', 'level-1']],
  'level-2': [advanced('BTN', 'limpers'), ['advanced', 'late', 'level-2']],
  'level-3': [advanced('MP', 'raise'), ['advanced', 'middle', 'level-3']],
  'level-4': [advanced('BTN', 'raise-and-calls'), ['advanced', 'late', 'level-4']],
  'level-5': [advanced('CO', 're-raise'), ['advanced', 'late', 'level-5']],
  'level-6': [advanced('SB', 'blind-defence'), ['advanced', 'blinds', 'level-6']],
};

const byId = (history: MasteryAnswer[]) =>
  new Map(masteryByCategory(history).map((m) => [m.id, m]));

it('masteryByCategory counts each category over its last 50 counted answers with a 10-card minimum', () => {
  expect(MASTERY_WINDOW).toBe(50);
  expect(MASTERY_MIN_CARDS).toBe(10);

  const empty = masteryByCategory([]);
  expect(empty.map((m) => m.id)).toStrictEqual(IDS);
  expect(empty.map((m) => m.label)).toStrictEqual(LABELS);
  for (const m of empty) {
    expect(m.enough).toBe(false);
    expect(m.accuracy.answered).toBe(0);
  }

  for (const id of IDS) {
    const [answer, members] = MEMBER[id];
    expect(members).toContain(id);
    for (const [n, enough] of [
      [9, false],
      [10, true],
    ] as const) {
      const result = byId(Array.from({ length: n }, () => answer));
      for (const other of IDS) {
        const m = result.get(other);
        if (members.includes(other)) {
          expect(m?.accuracy.answered).toBe(n);
          expect(m?.accuracy.correct).toBe(n);
          expect(m?.enough).toBe(enough);
        } else {
          expect(m?.accuracy.answered).toBe(0);
          expect(m?.enough).toBe(false);
        }
      }
    }
    const window = byId([
      { ...answer, grade: 'wrong' },
      ...Array.from({ length: 50 }, () => answer),
    ]).get(id);
    expect(window?.accuracy).toStrictEqual({
      answered: 50,
      correct: 50,
      acceptable: 0,
      wrong: 0,
      ratio: 1,
    });
  }
}, 30_000);

it('a time-out counts as Wrong, whatever its grade', () => {
  const history = [
    ...Array.from({ length: 9 }, () => basic('acceptable')),
    basic('correct', { timedOut: true }),
  ];
  const m = byId(history).get('basic');
  expect(m?.accuracy).toMatchObject({ answered: 10, acceptable: 9, wrong: 1, correct: 0 });
});

it('retry (Focus included), lesson and null-spot advanced records count in no category', () => {
  const history: MasteryAnswer[] = [
    ...Array.from({ length: 10 }, () => basic('correct')),
    basic('wrong', { retry: true }),
    { mode: 'lesson', spot: null, grade: 'wrong' },
    { mode: 'lesson', spot: { seat: 'UTG', situation: 'unopened' }, grade: 'wrong' },
    { mode: 'focus', spot: { seat: 'UTG', situation: 'unopened' }, grade: 'wrong', retry: true },
    { mode: 'advanced', spot: null, grade: 'wrong' },
    { ...advanced('UTG', 'unopened', 'wrong'), retry: true },
  ];
  const result = byId(history);
  expect(result.get('basic')?.accuracy).toMatchObject({ answered: 10, correct: 10 });
  for (const id of IDS.filter((i) => i !== 'basic')) {
    expect(result.get(id)?.accuracy.answered).toBe(0);
  }
});

it('a Focus answer counts in Advanced overall, its seat group and its level', () => {
  const result = byId([
    { mode: 'focus', spot: { seat: 'UTG', situation: 'unopened' }, grade: 'wrong' },
  ]);
  for (const id of ['advanced', 'early', 'level-1'] as const) {
    expect(result.get(id)?.accuracy).toMatchObject({ answered: 1, correct: 0, wrong: 1 });
  }
  for (const id of IDS.filter((i) => !['advanced', 'early', 'level-1'].includes(i))) {
    expect(result.get(id)?.accuracy.answered).toBe(0);
  }
});

it('the window is taken after the filters, so other categories never take a slot', () => {
  const history = [
    ...Array.from({ length: 50 }, () => basic('correct')),
    ...Array.from({ length: 30 }, () => basic('wrong', { retry: true })),
    ...Array.from({ length: 30 }, () => advanced('UTG', 'unopened', 'wrong')),
  ];
  expect(byId(history).get('basic')?.accuracy).toMatchObject({ answered: 50, correct: 50 });
});

it('leaves its input unchanged', () => {
  const history = [basic(), advanced('MP', 'raise'), basic('wrong', { retry: true })];
  const copy = structuredClone(history);
  masteryByCategory(history);
  expect(history).toStrictEqual(copy);
});

it('basedOnText names the number of cards', () => {
  expect(basedOnText(1)).toBe('1 card');
  expect(basedOnText(10)).toBe('10 cards');
  expect(basedOnText(50)).toBe('50 cards');
});
