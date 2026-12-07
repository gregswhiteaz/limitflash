// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { SEATS, type Seat, type SpotId } from '../core/chart/chart';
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

const RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'raise');
const RAISE_AND_CALLS_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'raise-and-calls');
const LABELS: Readonly<Partial<Record<ActionKind, string>>> = {
  raise: 'Raise',
  call: 'Call',
  limp: 'Limp',
  fold: 'Fold',
};
const VERB: Readonly<Partial<Record<ActionKind, string>>> = {
  raise: 'raises',
  call: 'calls',
  limp: 'limps',
};

const seatLi = (el: Element, seat: Seat) => {
  const li = el.querySelector<HTMLElement>(`ul[aria-label="Table"] > li[data-seat="${seat}"]`);
  expect(li, seat).toBeTruthy();
  return li as HTMLElement;
};

// 30_000 ms: took 846 ms under coverage on CI (run 47742207036); the default 5,000 ms is too close.
it('50 raise and 50 raise-and-calls cards show the raise, call, limp and fold markers and the matching line', () => {
  const random = createRandom(35);
  const cards = [
    ...Array.from({ length: 50 }, () => dealAdvancedCard(random, RAISE_SPOTS)),
    ...Array.from({ length: 50 }, () => dealAdvancedCard(random, RAISE_AND_CALLS_SPOTS)),
  ];
  expect(cards.filter((c) => c.spot.situation === 'raise')).toHaveLength(50);
  expect(cards.filter((c) => c.spot.situation === 'raise-and-calls')).toHaveLength(50);
  expect(
    cards.some(
      (c) =>
        c.spot.situation === 'raise-and-calls' &&
        c.prior.filter((a) => a.kind === 'call').length === 2,
    ),
  ).toBe(true);

  cards.forEach((card, i) => {
    const learner = card.spot.seat;
    const name = `card ${i} ${learner} ${card.spot.situation}: ${JSON.stringify(card.prior)}`;
    const el = mount(card);
    const learnerIndex = SEATS.indexOf(learner);
    for (const seat of SEATS) {
      const found = [...seatLi(el, seat).querySelectorAll<HTMLElement>('[data-action]')].map(
        (m) => [m.dataset.action, m.textContent],
      );
      const action = card.prior.find((a) => a.seat === seat);
      if (SEATS.indexOf(seat) >= learnerIndex) {
        expect(action, `${name} ${seat}`).toBeUndefined();
        expect(found, `${name} ${seat}`).toEqual([]);
      } else {
        expect(action, `${name} ${seat}`).toBeDefined();
        const kind = action?.kind ?? 'fold';
        expect(['raise', 'call', 'limp', 'fold'], `${name} ${seat}`).toContain(kind);
        expect(found, `${name} ${seat}`).toEqual([[kind, LABELS[kind]]]);
      }
    }
    const clauses = card.prior
      .filter((a) => a.kind !== 'fold')
      .map((a) => `${a.seat} ${VERB[a.kind] ?? '?'}`);
    expect(el.querySelector('[data-part="action-line"]')?.textContent, name).toBe(
      `${clauses.join(', ')}. You're on the ${learner}.`,
    );
  });
}, 30_000);

it('with the learner in the CO the seat boxes are placed at 50% / 90% and the BTN at 25.6% / 80.6%', () => {
  const co: SpotId[] = [{ seat: 'CO', situation: 'raise' }];
  const el = mount(dealAdvancedCard(createRandom(35), co));
  const coLi = seatLi(el, 'CO');
  expect(coLi.getAttribute('aria-current')).toBe('true');
  expect([coLi.style.left, coLi.style.top]).toEqual(['50%', '90%']);
  const btn = seatLi(el, 'BTN');
  expect(btn.getAttribute('aria-current')).toBeNull();
  expect([btn.style.left, btn.style.top]).toEqual(['25.6%', '80.6%']);
});
