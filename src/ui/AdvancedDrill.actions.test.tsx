// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { SEATS, SITUATIONS, type Seat } from '../core/chart/chart';
import { dealAdvancedCard, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import { actionLine } from '../core/prior-action/action-line';
import { classifyPriorAction } from '../core/prior-action/prior-action';
import {
  ACTION_KINDS,
  toClassifierActions,
  type ActionKind,
  type SeatAction,
} from '../core/prior-action/seat-action';
import { createRandom } from '../core/random/random';
import { ACTION_FIXTURES } from './advanced-fixtures';
import { AdvancedCardView, AdvancedDrill } from './AdvancedDrill';
import { ACTION_LABELS } from './TableDiagram';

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

const seatLi = (el: Element, seat: Seat) => {
  const li = el.querySelector<HTMLElement>(`ul[aria-label="Table"] > li[data-seat="${seat}"]`);
  expect(li, seat).toBeTruthy();
  return li as HTMLElement;
};
const markers = (el: Element, seat: Seat) =>
  [...seatLi(el, seat).querySelectorAll<HTMLElement>('[data-action]')].map((m) => [
    m.dataset.action,
    m.textContent,
  ]);
const line = (el: Element) => el.querySelector('[data-part="action-line"]')?.textContent;
const currentSeat = (el: Element) =>
  el.querySelector<HTMLElement>('li[aria-current="true"]')?.dataset.seat;

/** Asserts each seat's markers as [kind, label] pairs; seats not named have none. */
function expectMarkers(el: Element, expected: Partial<Record<Seat, readonly ActionKind[]>>): void {
  for (const seat of SEATS) {
    expect(markers(el, seat), seat).toEqual(
      (expected[seat] ?? []).map((kind) => [kind, ACTION_LABELS[kind]]),
    );
  }
}

const VERBS: Readonly<Record<string, ActionKind>> = {
  limps: 'limp',
  limp: 'limp',
  completes: 'complete',
  complete: 'complete',
  calls: 'call',
  call: 'call',
  raises: 'raise',
  raise: 'raise',
  're-raises': 're-raise',
  're-raise': 're-raise',
};

const sortKey = (pairs: readonly (readonly [string, string])[]) =>
  pairs.map(([seat, kind]) => `${seat} ${kind}`).sort();

/** SPEC-07 (c)–(e): reading the DOM only, the non-fold markers and the line name the same actions. */
function expectAgreement(el: Element): void {
  const me = currentSeat(el);
  const text = line(el) ?? '';
  expect(text.endsWith(`You're on the ${me}.`), text).toBe(true);

  const all = [...el.querySelectorAll<HTMLElement>('[data-action]')];
  for (const m of all) {
    expect(ACTION_KINDS).toContain(m.dataset.action);
    expect(m.textContent).toBe(ACTION_LABELS[m.dataset.action as ActionKind]);
  }
  const fromDom = all
    .filter((m) => m.dataset.action !== 'fold')
    .map((m) => [m.closest('li')?.dataset.seat ?? '?', m.dataset.action ?? '?'] as const);

  const head = text.slice(0, text.indexOf(". You're on the "));
  const fromText =
    text.startsWith('Folded to you.') || text.startsWith("You're first to act.")
      ? []
      : head.split(', ').map((clause) => {
          const space = clause.indexOf(' ');
          const who = clause.slice(0, space);
          const verb = clause.slice(space + 1);
          expect(VERBS[verb], clause).toBeDefined();
          return [who === 'You' || who === 'you' ? (me ?? '?') : who, VERBS[verb] ?? '?'] as const;
        });
  expect(sortKey(fromDom)).toEqual(sortKey(fromText));
}

it('a CO limpers card shows MP and HJ limping, UTG, UTG+1 and LJ folding, and reads "MP limps, HJ limps. You\'re on the CO."', () => {
  const el = mount(<AdvancedCardView card={ACTION_FIXTURES['CO limpers']} />);
  expectMarkers(el, {
    UTG: ['fold'],
    'UTG+1': ['fold'],
    MP: ['limp'],
    LJ: ['fold'],
    HJ: ['limp'],
  });
  expect(line(el)).toBe("MP limps, HJ limps. You're on the CO.");
});

it('a CO raise-and-calls card shows UTG raising and MP calling and reads "UTG raises, MP calls. You\'re on the CO."', () => {
  const el = mount(<AdvancedCardView card={ACTION_FIXTURES['CO raise-and-calls']} />);
  expectMarkers(el, {
    UTG: ['raise'],
    'UTG+1': ['fold'],
    MP: ['call'],
    LJ: ['fold'],
    HJ: ['fold'],
  });
  expect(line(el)).toBe("UTG raises, MP calls. You're on the CO.");
});

it('an HJ re-raise card shows my raise on the HJ and the BTN\'s re-raise and reads "You raise, BTN re-raises. You\'re on the HJ."', () => {
  const el = mount(<AdvancedCardView card={ACTION_FIXTURES['HJ re-raise']} />);
  expect(currentSeat(el)).toBe('HJ');
  expectMarkers(el, {
    UTG: ['fold'],
    'UTG+1': ['fold'],
    MP: ['fold'],
    LJ: ['fold'],
    HJ: ['raise'],
    CO: ['fold'],
    BTN: ['re-raise'],
    SB: ['fold'],
    BB: ['fold'],
  });
  expect(line(el)).toBe("You raise, BTN re-raises. You're on the HJ.");
});

it('an HJ re-raise-not-mine card shows UTG raising and MP re-raising and reads "UTG raises, MP re-raises. You\'re on the HJ."', () => {
  const el = mount(<AdvancedCardView card={ACTION_FIXTURES['HJ re-raise-not-mine']} />);
  expectMarkers(el, { UTG: ['raise'], 'UTG+1': ['fold'], MP: ['re-raise'], LJ: ['fold'] });
  expect(line(el)).toBe("UTG raises, MP re-raises. You're on the HJ.");
});

it('a BTN unopened card shows UTG to CO folding and reads "Folded to you. You\'re on the BTN."', () => {
  const el = mount(<AdvancedCardView card={ACTION_FIXTURES['BTN unopened']} />);
  expectMarkers(el, {
    UTG: ['fold'],
    'UTG+1': ['fold'],
    MP: ['fold'],
    LJ: ['fold'],
    HJ: ['fold'],
    CO: ['fold'],
  });
  expect(line(el)).toBe("Folded to you. You're on the BTN.");
});

it('a BB limpers card shows the SB completing and reads "SB completes. You\'re on the BB."', () => {
  const el = mount(<AdvancedCardView card={ACTION_FIXTURES['BB limpers']} />);
  expectMarkers(el, {
    UTG: ['fold'],
    'UTG+1': ['fold'],
    MP: ['fold'],
    LJ: ['fold'],
    HJ: ['fold'],
    CO: ['fold'],
    BTN: ['fold'],
    SB: ['complete'],
  });
  expect(seatLi(el, 'SB').querySelector('[data-part="blind"]')?.textContent).toMatch(/^½ BB/);
  expect(line(el)).toBe("SB completes. You're on the BB.");
});

it('for a card in each of the 8 situations every non-fold marker is in the text and every action in the text has its marker', () => {
  const cards = Object.values(ACTION_FIXTURES);
  expect(cards).toHaveLength(9);
  expect(new Set(cards.map((c) => c.spot.situation))).toEqual(new Set(SITUATIONS));
  for (const card of cards) {
    const { seat, situation } = card.spot;
    const name = `${seat} ${situation}`;
    expect(
      DRILLABLE_SPOTS.some((s) => s.seat === seat && s.situation === situation),
      name,
    ).toBe(true);
    expect(classifyPriorAction(toClassifierActions(card.prior), seat), name).toBe(situation);
    expect(card.hand, name).toBe('AKo');

    const el = mount(<AdvancedCardView card={card} />);
    expect(currentSeat(el), name).toBe(seat);
    expectAgreement(el);
  }
});

it('the Advanced drill screen shows a fold on every seat before mine and the line for the card it dealt', () => {
  for (let seed = 0; seed < 20; seed++) {
    const card = dealAdvancedCard(createRandom(seed));
    const learner = card.spot.seat;
    const el = mount(<AdvancedDrill seed={seed} />);
    const before = SEATS.slice(0, SEATS.indexOf(learner));
    expectMarkers(el, Object.fromEntries(before.map((s) => [s, ['fold']])));
    expect(line(el), `seed ${seed}`).toBe(actionLine(card.prior, learner));
    expect(line(el), `seed ${seed}`).toBe(
      learner === 'UTG'
        ? "You're first to act. You're on the UTG."
        : `Folded to you. You're on the ${learner}.`,
    );
    expectAgreement(el);
  }
});

it('a seat that acts twice shows both of its actions in order', () => {
  const prior: SeatAction[] = [
    { seat: 'UTG', kind: 'limp' },
    ...SEATS.slice(1, 4).map((seat): SeatAction => ({ seat, kind: 'fold' })),
    { seat: 'HJ', kind: 'raise' },
    ...SEATS.slice(5).map((seat): SeatAction => ({ seat, kind: 'fold' })),
    { seat: 'UTG', kind: 're-raise' },
  ];
  const card: DealtAdvancedCard = {
    ...ACTION_FIXTURES['HJ re-raise'],
    spot: { seat: 'HJ', situation: 're-raise' },
    prior,
  };
  const el = mount(<AdvancedCardView card={card} />);
  expect(markers(el, 'UTG').map(([kind]) => kind)).toEqual(['limp', 're-raise']);
  expect(line(el)).toBe("UTG limps, you raise, UTG re-raises. You're on the HJ.");
  expectAgreement(el);
});
