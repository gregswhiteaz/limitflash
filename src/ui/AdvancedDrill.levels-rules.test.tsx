// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import type { SpotId } from '../core/chart/chart';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import { dealLevelCard } from '../core/deal/level-deal';
import { LEVELS } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { classifyPriorAction } from '../core/prior-action/prior-action';
import { toClassifierActions } from '../core/prior-action/seat-action';
import { createRandom } from '../core/random/random';
import { LAYOUT_FIXTURES } from './advanced-fixtures';
import { AdvancedCardView } from './AdvancedDrill';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const RAISE_LINE = "UTG limps, UTG+1 limps, MP limps, CO raises. You're on the BTN.";
const RE_RAISE_LINE =
  "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.";

it('the layout fixtures are dealable cards with the longest raise and re-raise lines', () => {
  const drillable = new Set(DRILLABLE_SPOTS.map(key));
  for (const [name, card] of Object.entries(LAYOUT_FIXTURES)) {
    expect(drillable.has(key(card.spot)), name).toBe(true);
    expect(classifyPriorAction(toClassifierActions(card.prior), card.spot.seat), name).toBe(
      card.spot.situation,
    );
  }
  const raise = LAYOUT_FIXTURES['BTN raise, three limpers'];
  const reRaise = LAYOUT_FIXTURES['BB re-raise, three limpers'];
  expect(actionLine(raise.prior, raise.spot.seat)).toBe(RAISE_LINE);
  expect(actionLine(reRaise.prior, reRaise.spot.seat)).toBe(RE_RAISE_LINE);
  expect(RAISE_LINE).toHaveLength(63);
  expect(RE_RAISE_LINE).toHaveLength(83);

  const el = document.createElement('div');
  document.body.append(el);
  const root = createRoot(el);
  act(() => root.render(<AdvancedCardView card={reRaise} />));
  for (const seat of ['UTG', 'UTG+1', 'SB']) {
    expect(el.querySelectorAll(`li[data-seat="${seat}"] [data-action]`), seat).toHaveLength(2);
  }
  expect(el.querySelectorAll('[role="group"][aria-label="Your action"] button')).toHaveLength(3);
  act(() => root.unmount());
  el.remove();

  const random = createRandom(77);
  for (let i = 0; i < 10_000; i++) {
    const card = dealLevelCard(random, LEVELS);
    const line = actionLine(card.prior, card.spot.seat);
    const name = `card ${i} ${key(card.spot)}: ${line}`;
    if (card.spot.situation === 'raise' || card.spot.situation === 'raise-and-calls') {
      expect(line.length, name).toBeLessThanOrEqual(RAISE_LINE.length);
    }
    expect(line.length, name).toBeLessThanOrEqual(RE_RAISE_LINE.length);
  }
}, 30_000);
