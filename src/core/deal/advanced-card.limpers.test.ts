import { expect, it } from 'vitest';
import { SEATS, type SpotId } from '../chart/chart';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

const DRAWS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const LIMPERS_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'limpers');

it('10,000 prior actions per limpers spot from UTG+1 to BB have one to three limpers before me, no raise and folds elsewhere', () => {
  expect(LIMPERS_SPOTS.map((s) => s.seat)).toEqual([
    'UTG+1',
    'MP',
    'LJ',
    'HJ',
    'CO',
    'BTN',
    'SB',
    'BB',
  ]);
  const random = createRandom(61);
  for (const spot of LIMPERS_SPOTS) {
    const learner = SEATS.indexOf(spot.seat);
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
      expect(
        prior.map((a) => a.seat),
        name,
      ).toEqual(SEATS.slice(0, learner));
      const limpers = prior.filter((a) => a.kind !== 'fold');
      expect(limpers.length >= 1 && limpers.length <= Math.min(3, learner), name).toBe(true);
      for (const a of limpers) expect(a.kind, name).toBe(a.seat === 'SB' ? 'complete' : 'limp');
      if (spot.seat === 'UTG+1') expect(prior, name).toEqual([{ seat: 'UTG', kind: 'limp' }]);
    }
  }
}, 30_000);

it('10,000 BB limpers prior actions have the SB completing or folding, a completion counting as a limper and the SB alone completing', () => {
  const random = createRandom(62);
  const spot: SpotId = { seat: 'BB', situation: 'limpers' };
  const sbAlone = [
    ...SEATS.slice(0, 7).map((seat) => ({ seat, kind: 'fold' })),
    { seat: 'SB', kind: 'complete' },
  ];
  const sbKinds = new Set<string>();
  let sbAloneSeen = false;
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor(spot, random);
    const name = `draw ${i}: ${JSON.stringify(prior)}`;
    const sb = prior[prior.length - 1];
    expect(sb?.seat, name).toBe('SB');
    expect(['complete', 'fold'], name).toContain(sb?.kind);
    sbKinds.add(sb?.kind ?? '?');
    const limpers = prior.filter((a) => a.kind === 'limp' || a.kind === 'complete').length;
    expect(limpers >= 1 && limpers <= 3, name).toBe(true);
    expect(
      prior.every((a) => a.kind === 'limp' || a.kind === 'complete' || a.kind === 'fold'),
      name,
    ).toBe(true);
    if (JSON.stringify(prior) === JSON.stringify(sbAlone)) sbAloneSeen = true;
  }
  expect([...sbKinds].sort()).toEqual(['complete', 'fold']);
  expect(sbAloneSeen).toBe(true);
}, 30_000);

it('the classifier returns limpers for 10,000 dealt limpers cards from UTG+1 to BB', () => {
  expect(LIMPERS_SPOTS).toHaveLength(8);
  const random = createRandom(63);
  const allowed = new Set(LIMPERS_SPOTS.map(key));
  const seen = new Set<string>();
  for (let i = 0; i < DRAWS; i++) {
    const card = dealAdvancedCard(random, LIMPERS_SPOTS);
    const name = `card ${i} ${key(card.spot)}: ${JSON.stringify(card.prior)}`;
    expect(allowed.has(key(card.spot)), name).toBe(true);
    seen.add(key(card.spot));
    expect(classifyPriorAction(toClassifierActions(card.prior), card.spot.seat), name).toBe(
      'limpers',
    );
  }
  expect([...seen].sort()).toEqual([...allowed].sort());
}, 30_000);
