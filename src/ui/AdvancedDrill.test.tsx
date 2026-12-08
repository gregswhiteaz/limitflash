// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it } from 'vitest';
import { formatCard } from '../core/cards/cards';
import { SEATS } from '../core/chart/chart';
import { dealAdvancedCard } from '../core/deal/advanced-card';
import { classifyPriorAction } from '../core/prior-action/prior-action';
import { toClassifierActions } from '../core/prior-action/seat-action';
import { createRandom } from '../core/random/random';
import { seatLabel } from '../core/seat/seat-group';
import { ADVANCED_FIXTURES } from './advanced-fixtures';
import { AdvancedCardView, AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { Home } from './Home';
import { ROUTES, routeTableErrors } from './routes';
import { SEVEN_STUB_ROUTES } from './stub-routes';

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

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(node));
  return el;
}

async function settle(): Promise<void> {
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const headings = (el: Element) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const allCards = (el: Element) => [...el.querySelectorAll<HTMLElement>('[data-card]')];
const holeCards = (el: Element) => [
  ...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]'),
];
const codes = (el: Element) => holeCards(el).map((c) => c.dataset.card ?? '');
const seats = (el: Element) => [...el.querySelectorAll<HTMLElement>('ul[aria-label="Table"] > li')];
const current = (el: Element) => [...el.querySelectorAll<HTMLElement>('li[aria-current="true"]')];
const yourSeat = (el: Element) => el.querySelector('[data-part="your-seat"]')?.textContent;
const linkByText = (el: Element, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const navEntries = (el: Element) =>
  [...el.querySelectorAll('nav[aria-label="Activities"] a')].map((a) => [
    a.textContent,
    a.getAttribute('href'),
  ]);

it('Home lists Advanced drill after Basic drill and before Focus drill, and it opens the Advanced drill screen and returns to Home', async () => {
  history.replaceState(null, '', '/');
  const el = mount(<App />);

  expect(navEntries(el)).toEqual([
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ]);
  expect(ROUTES.map(({ id, path, order }) => ({ id, path, order }))).toContainEqual({
    id: 'advanced',
    path: '/advanced',
    order: 3,
  });
  expect(routeTableErrors(ROUTES)).toEqual([]);

  const stubs = SEVEN_STUB_ROUTES.filter(() => false);
  const seven = document.createElement('div');
  seven.innerHTML = renderToStaticMarkup(<Home routes={[...stubs, ...ROUTES]} />);
  expect(navEntries(seven).map(([label]) => label)).toEqual([
    'Learn',
    'Basic drill',
    'Advanced drill',
    'Focus drill',
    'Chart',
    'Progress',
    'Settings',
  ]);

  await click(linkByText(el, 'Advanced drill'));

  expect(location.hash).toBe('#/advanced');
  expect(headings(el)).toEqual(['Advanced drill']);
  expect(allCards(el)).toHaveLength(2);
  expect(seats(el)).toHaveLength(9);
  const back = linkByText(el, 'Back to Home');
  expect(back?.getAttribute('href')).toBe('#/');

  await click(back);

  expect(headings(el)).toEqual(['LimitFlash']);
  expect(allCards(el)).toHaveLength(0);
});

it('an AKo card dealt as Ah Kd draws exactly the two hole cards Ah and Kd', () => {
  const el = mount(<AdvancedCardView card={ADVANCED_FIXTURES.CO} />);
  expect(allCards(el)).toHaveLength(2);
  expect(holeCards(el)).toEqual(allCards(el));
  expect(codes(el)).toEqual(['Ah', 'Kd']);
  expect(holeCards(el).map((c) => c.getAttribute('aria-label'))).toEqual([
    'Ace of hearts',
    'King of diamonds',
  ]);
});

it('a CO card shows nine labelled seats, only the CO highlighted, the button on the BTN and the SB and BB blinds posted', () => {
  const el = mount(<AdvancedCardView card={ADVANCED_FIXTURES.CO} />);
  const lis = seats(el);
  expect(lis.map((li) => li.dataset.seat)).toEqual(SEATS);
  expect(lis.map((li) => li.firstElementChild?.textContent)).toEqual(SEATS);
  expect(lis.map((li) => li.textContent?.startsWith(li.dataset.seat ?? '?'))).toEqual(
    SEATS.map(() => true),
  );
  expect(current(el).map((li) => li.dataset.seat)).toEqual(['CO']);

  const dealers = [...el.querySelectorAll('[data-part="dealer"]')];
  expect(dealers).toHaveLength(1);
  expect(dealers[0]?.closest('li')?.dataset.seat).toBe('BTN');
  expect(dealers[0]?.textContent).toContain('Dealer button');

  const blinds = [...el.querySelectorAll('[data-part="blind"]')];
  expect(blinds.map((b) => b.closest('li')?.dataset.seat)).toEqual(['SB', 'BB']);
  expect(blinds[0]?.textContent).toMatch(/^½ BB/);
  expect(blinds[1]?.textContent).toMatch(/^1 BB/);

  for (const li of lis) {
    if (!['BTN', 'SB', 'BB'].includes(li.dataset.seat ?? '')) {
      expect(li.querySelector('[data-part]'), li.dataset.seat).toBeNull();
    }
  }
});

it("each of the nine fixture cards labels the learner's seat with its seat group", () => {
  const labels = SEATS.map((seat) => {
    const card = ADVANCED_FIXTURES[seat];
    expect(card.spot.seat).toBe(seat);
    expect(card.cards.map(formatCard), seat).toEqual(['Ah', 'Kd']);
    expect(classifyPriorAction(toClassifierActions(card.prior), seat), seat).toBe(
      card.spot.situation,
    );
    expect(card.spot.situation, seat).toBe(seat === 'BB' ? 'limpers' : 'unopened');

    const el = mount(<AdvancedCardView card={card} />);
    expect(
      current(el).map((li) => li.dataset.seat),
      seat,
    ).toEqual([seat]);
    return yourSeat(el);
  });
  expect(labels).toEqual([
    'UTG (Early)',
    'UTG+1 (Early)',
    'MP (Middle)',
    'LJ (Middle)',
    'HJ (Middle)',
    'CO (Late)',
    'BTN (Late)',
    'SB (Blinds)',
    'BB (Blinds)',
  ]);
});

it('the Advanced drill screen shows the card dealt from its seed', () => {
  for (let seed = 0; seed < 20; seed++) {
    const card = dealAdvancedCard(createRandom(seed));
    const el = mount(<AdvancedDrill seed={seed} />);
    expect(codes(el), `seed ${seed}`).toEqual(card.cards.map(formatCard));
    expect(yourSeat(el), `seed ${seed}`).toBe(seatLabel(card.spot.seat));
    expect(
      current(el).map((li) => li.dataset.seat),
      `seed ${seed}`,
    ).toEqual([card.spot.seat]);
  }
});
