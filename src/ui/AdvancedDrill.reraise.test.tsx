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

const RE_RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise');
const RE_RAISE_NOT_MINE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise-not-mine');
const LABELS: Readonly<Partial<Record<ActionKind, string>>> = {
  raise: 'Raise',
  're-raise': 'Re-raise',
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
  const learner = card.spot.seat;
  const seatOf = (kind: ActionKind) => card.prior.find((a) => a.kind === kind)?.seat ?? '?';
  const tail = `You're on the ${learner}.`;
  if (card.spot.situation === 're-raise-not-mine') {
    return `${seatOf('raise')} raises, ${seatOf('re-raise')} re-raises. ${tail}`;
  }
  if (learner !== 'BB') return `You raise, ${seatOf('re-raise')} re-raises. ${tail}`;
  const limps = card.prior
    .slice(0, 8)
    .filter((a) => a.kind !== 'fold')
    .map((a) => (a.seat === 'SB' ? 'SB completes' : `${a.seat} limps`));
  return `${[...limps, `you raise, ${seatOf('re-raise')} re-raises`].join(', ')}. ${tail}`;
}

it('50 re-raise and 50 re-raise-not-mine cards show the raise and re-raise markers and the matching line', () => {
  const random = createRandom(56);
  const cards = [
    ...Array.from({ length: 50 }, () => dealAdvancedCard(random, RE_RAISE_SPOTS)),
    ...Array.from({ length: 50 }, () => dealAdvancedCard(random, RE_RAISE_NOT_MINE_SPOTS)),
  ];
  const reRaise = cards.filter((c) => c.spot.situation === 're-raise');
  expect(reRaise).toHaveLength(50);
  expect(cards.filter((c) => c.spot.situation === 're-raise-not-mine')).toHaveLength(50);
  expect(reRaise.some((c) => c.spot.seat === 'BB')).toBe(true);
  expect(reRaise.some((c) => c.spot.seat !== 'BB')).toBe(true);

  cards.forEach((card, i) => {
    const learner = card.spot.seat;
    const name = `card ${i} ${learner} ${card.spot.situation}: ${JSON.stringify(card.prior)}`;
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

    const raiser = card.prior.find((a) => a.kind === 'raise')?.seat ?? learner;
    const reRaiser = card.prior.find((a) => a.kind === 're-raise')?.seat ?? learner;
    expect(markers(raiser), name).toContainEqual(['raise', 'Raise']);
    expect(markers(reRaiser), name).toContainEqual(['re-raise', 'Re-raise']);
    if (card.spot.situation === 're-raise') {
      expect(raiser, name).toBe(learner);
    } else {
      for (const seat of SEATS.slice(SEATS.indexOf(learner))) {
        expect(markers(seat), `${name} ${seat}`).toEqual([]);
      }
    }
    expect(el.querySelector('[data-part="action-line"]')?.textContent, name).toBe(
      expectedLine(card),
    );
  });
});
