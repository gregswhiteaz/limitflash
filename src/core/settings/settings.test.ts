import { expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from './settings';

it('parseSettings defaults, accepts allowed values and rejects the rest', () => {
  expect(DEFAULT_SETTINGS).toStrictEqual({ deckSize: 20, timer: 'off' });
  expect(parseSettings(undefined)).toStrictEqual({ deckSize: 20, timer: 'off' });

  for (const deckSize of [10, 20, 30, 50]) {
    for (const timer of ['off', '3s', '5s', '10s']) {
      const stored = { deckSize, timer };
      const parsed = parseSettings(stored);
      expect(parsed).toStrictEqual({ deckSize, timer });
      expect(parsed).not.toBe(stored);
    }
  }
  expect(parseSettings({ timer: '5s', deckSize: 30 })).toStrictEqual({ deckSize: 30, timer: '5s' });

  for (const value of [
    { deckSize: 25, timer: 'off' },
    { deckSize: '20', timer: 'off' },
    { deckSize: 20, timer: '1s' },
    { deckSize: 20, timer: 'Off' },
    { deckSize: 20 },
    { timer: 'off' },
    { deckSize: 'twenty' },
    { deckSize: 20, timer: 'off', x: 1 },
    {},
    [20, 'off'],
    '20',
    20,
    null,
  ]) {
    expect(parseSettings(value), JSON.stringify(value)).toBeNull();
  }
});
