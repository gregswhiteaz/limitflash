import { expect, test } from 'vitest';

test('red probe: deliberately failing (TASK-1.1 SPEC-18)', () => {
  expect(1).toBe(2);
});
