import { expect, it } from 'vitest';
import { isLessonTick, lessonTicksFrom } from './tick';

it('isLessonTick accepts only { lessonId, completedAt } and lessonTicksFrom keeps valid ticks under their own id', () => {
  expect(isLessonTick({ lessonId: 'lesson-1', completedAt: 0 })).toBe(true);
  expect(isLessonTick({ lessonId: 'lesson-1', completedAt: 1765000000000 })).toBe(true);
  const invalid: unknown[] = [
    true,
    null,
    undefined,
    'lesson-1',
    1,
    [],
    { lessonId: '', completedAt: 1 },
    { lessonId: 'lesson-1', completedAt: -1 },
    { lessonId: 'lesson-1', completedAt: 1.5 },
    { lessonId: 'lesson-1', completedAt: Number.NaN },
    { lessonId: 'lesson-1', completedAt: '1' },
    { lessonId: 'lesson-1', completedAt: Number.MAX_SAFE_INTEGER + 1 },
    { lessonId: 1, completedAt: 1 },
    { lessonId: 'lesson-1' },
    { completedAt: 1 },
    { lessonId: 'lesson-1', completedAt: 1, extra: true },
    { lessonId: 'lesson-1', other: 1 },
  ];
  for (const value of invalid) expect(isLessonTick(value), JSON.stringify(value)).toBe(false);

  const valid1 = { lessonId: 'lesson-1', completedAt: 1765000000000 };
  const input = new Map<string, unknown>([
    ['lesson-1', valid1],
    ['lesson-2', true],
    ['lesson-3', { lessonId: 'lesson-4', completedAt: 1 }],
  ]);
  const before = structuredClone(input);
  const ticks = lessonTicksFrom(input);
  expect(ticks).toStrictEqual(new Map([['lesson-1', valid1]]));
  expect(input).toStrictEqual(before);
  expect(lessonTicksFrom(new Map())).toStrictEqual(new Map());
});
