// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { SEATS, type Seat } from '../core/chart/chart';
import { dealAdvancedCard, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import type { ActionKind } from '../core/prior-action/seat-action';
import { createRandom } from '../core/random/random';
import { AdvancedCardView } from './AdvancedDrill';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(cleanup);

function mount(card: DealtAdvancedCard): HTMLElement {
  cleanup();
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(<AdvancedCardView card={card} />));
  return el;
}

const LIMPERS_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'limpers');
const LABELS: Readonly<Partial<Record<ActionKind, string>>> = {
  limp: 'Limp',
  complete: 'Complete',
  fold: 'Fold',
};

const seatLi = (el: Element, seat: Seat) => {
  const li = el.querySelector<HTMLElement>(`ul[aria-label="Table"] > li[data-seat="${seat}"]`);
  expect(li, seat).toBeTruthy();
  return li as HTMLElement;
};

/** The expected line, built from the prior without actionLine. */
function expectedLine(card: DealtAdvancedCard): string {
  const limps = card.prior
    .filter((a) => a.kind !== 'fold')
    .map((a) => (a.seat === 'SB' ? 'SB completes' : `${a.seat} limps`));
  return `${limps.join(', ')}. You're on the ${card.spot.seat}.`;
}

it('50 limpers cards show a limp or complete marker on every limper and list the limps in acting order', () => {
  const random = createRandom(64);
  const cards = Array.from({ length: 50 }, () => dealAdvancedCard(random, LIMPERS_SPOTS));
  expect(cards.every((c) => c.spot.situation === 'limpers')).toBe(true);
  expect(cards.some((c) => c.spot.seat === 'BB')).toBe(true);
  expect(cards.some((c) => c.spot.seat !== 'BB')).toBe(true);

  cards.forEach((card, i) => {
    const learner = card.spot.seat;
    const name = `card ${i} ${learner} limpers: ${JSON.stringify(card.prior)}`;
    const el = mount(card);
    const markers = (seat: Seat) =>
      [...seatLi(el, seat).querySelectorAll<HTMLElement>('[data-action]')].map((m) => [
        m.dataset.action,
        m.textContent,
      ]);
    for (const seat of SEATS) {
      const expected = card.prior
        .filter((a) => a.seat === seat)
        .map((a) => [a.kind, LABELS[a.kind] ?? '?']);
      expect(markers(seat), `${name} ${seat}`).toEqual(expected);
    }
    for (const a of card.prior.filter((p) => p.kind !== 'fold')) {
      expect(markers(a.seat), `${name} ${a.seat}`).toEqual([
        a.seat === 'SB' ? ['complete', 'Complete'] : ['limp', 'Limp'],
      ]);
    }
    for (const seat of SEATS.slice(SEATS.indexOf(learner))) {
      expect(markers(seat), `${name} ${seat}`).toEqual([]);
    }
    expect(el.querySelector('[data-part="action-line"]')?.textContent, name).toBe(
      expectedLine(card),
    );
  });
});
