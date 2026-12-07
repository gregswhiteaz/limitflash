// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { SEATS, type Seat } from '../core/chart/chart';
import { dealAdvancedCard, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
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

const seatLi = (el: Element, seat: Seat) => {
  const li = el.querySelector<HTMLElement>(`ul[aria-label="Table"] > li[data-seat="${seat}"]`);
  expect(li, seat).toBeTruthy();
  return li as HTMLElement;
};

it('50 blind-defence-early and 50 blind-defence cards show one raise marker, folds on every other earlier seat and "<raiser> raises. You\'re on the <blind>."', () => {
  const random = createRandom(75);
  for (const situation of ['blind-defence-early', 'blind-defence'] as const) {
    const spots = DRILLABLE_SPOTS.filter((s) => s.situation === situation);
    const cards = Array.from({ length: 50 }, () => dealAdvancedCard(random, spots));
    expect(cards.every((c) => c.spot.situation === situation)).toBe(true);
    expect(cards.some((c) => c.spot.seat === 'SB')).toBe(true);
    expect(cards.some((c) => c.spot.seat === 'BB')).toBe(true);

    cards.forEach((card, i) => {
      const learner = card.spot.seat;
      const name = `${situation} card ${i} ${learner}: ${JSON.stringify(card.prior)}`;
      const el = mount(card);
      const markers = (seat: Seat) =>
        [...seatLi(el, seat).querySelectorAll<HTMLElement>('[data-action]')].map((m) => [
          m.dataset.action,
          m.textContent,
        ]);
      const raiser = card.prior.find((a) => a.kind === 'raise')?.seat;
      const raiseSeats = SEATS.filter(
        (seat) => seatLi(el, seat).querySelector('[data-action="raise"]') !== null,
      );
      expect(raiseSeats, name).toEqual([raiser]);
      for (const seat of SEATS.slice(0, SEATS.indexOf(learner))) {
        expect(markers(seat), `${name} ${seat}`).toEqual(
          seat === raiser ? [['raise', 'Raise']] : [['fold', 'Fold']],
        );
      }
      for (const seat of SEATS.slice(SEATS.indexOf(learner))) {
        expect(markers(seat), `${name} ${seat}`).toEqual([]);
      }
      expect(el.querySelector('[data-part="action-line"]')?.textContent, name).toBe(
        `${raiser} raises. You're on the ${learner}.`,
      );
    });
  }
});
