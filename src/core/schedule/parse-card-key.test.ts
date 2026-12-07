import { expect, it } from 'vitest';
import { HAND_CLASSES } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { cardKey, parseCardKey } from './schedule';

it('parseCardKey returns the hand and spot of every card key and null for anything else', () => {
  let checked = 0;
  for (const hand of HAND_CLASSES) {
    for (const spot of [null, ...DRILLABLE_SPOTS]) {
      const key = cardKey(hand, spot);
      const parsed = parseCardKey(key);
      expect(parsed).toEqual({ hand, spot });
      expect(parsed && cardKey(parsed.hand, parsed.spot)).toBe(key);
      checked++;
    }
  }
  expect(checked).toBe(8_112);

  for (const key of [
    '',
    'basic:',
    'basic:AKx',
    'basic:AKs:x',
    'adv:CO:unopened',
    'adv:CO:unopened:AKs:x',
    'adv:UTG:raise:AKs',
    'adv:XX:unopened:AKs',
    'adv:CO:nowhere:AKs',
    'ADV:CO:unopened:AKs',
    'junk',
  ]) {
    expect(parseCardKey(key)).toBeNull();
  }
});
