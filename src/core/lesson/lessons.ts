import type { ChartAction, Seat, Situation } from '../chart/chart';
import type { HandClass } from '../chart/hand-class';
import type { ActionExample, Lesson, SeatReference } from './lesson';

// Tier names, chart actions and hand classes appear only through references (D-4).
const HAND_TIERS: Lesson = {
  id: 'lesson-1',
  number: 1,
  title: 'Hand tiers',
  pages: [
    [
      [
        'Every starting hand belongs to one of five tiers. A tier tells you, in one word, how much the chart likes a hand.',
      ],
      [
        'Tiers come straight from the chart. Hands the chart opens from the first seat sit in the top two tiers, and hands it plays only from late seats or behind other players sit lower.',
      ],
      [
        'Learn the five tiers and you know the shape of the whole chart before you learn a single seat. The next pages give each tier its one-line definition and an example.',
      ],
    ],
    [
      ['The top two tiers are the hands you are glad to play from any seat.'],
      [{ kind: 'definition', tier: 'premium' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: 'AKs', tier: 'premium' },
        '. These hands put in more money even after an early player has already opened.',
      ],
      [{ kind: 'definition', tier: 'strong' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: 'AQs', tier: 'strong' },
        '. In the first seat, with nobody in yet, the chart says ',
        { kind: 'action', seat: 'UTG', situation: 'unopened', hand: 'AQs', action: 'raise' },
        '.',
      ],
    ],
    [
      ['The middle tiers need help from your seat or from the players already in.'],
      [{ kind: 'definition', tier: 'playable' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: 'A9s', tier: 'playable' },
        '. In a middle seat the chart opens it: ',
        { kind: 'action', seat: 'HJ', situation: 'unopened', hand: 'A9s', action: 'raise' },
        '.',
      ],
      [{ kind: 'definition', tier: 'speculative' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: '76s', tier: 'speculative' },
        '. It wants a cheap look at the flop from a good seat: ',
        { kind: 'action', seat: 'BTN', situation: 'limpers', hand: '76s', action: 'call' },
        '.',
      ],
    ],
    [
      ['The bottom tier holds every hand left over.'],
      [{ kind: 'definition', tier: 'trash' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: '72o', tier: 'trash' },
        '. In the first seat the chart says ',
        { kind: 'action', seat: 'UTG', situation: 'unopened', hand: '72o', action: 'fold' },
        '.',
      ],
      [
        'To sum up: the five tiers run from the top of the chart to the bottom, and hands the chart opens from earlier seats tend to sit in higher tiers. In the Basic drill you name the tier of a dealt hand.',
      ],
    ],
  ],
};

const S = (seat: Seat): SeatReference => ({ kind: 'seat', seat });
const unopened = (hand: HandClass, seat: Seat, action: ChartAction): ActionExample => ({
  kind: 'action',
  seat,
  situation: 'unopened',
  hand,
  action,
});
const example = (
  hand: HandClass,
  seat: Seat,
  situation: Situation,
  action: ChartAction,
): ActionExample => ({ kind: 'action', seat, situation, hand, action });

const POSITION: Lesson = {
  id: 'lesson-2',
  number: 2,
  title: 'Position and seat groups',
  pages: [
    [
      [
        'Where you sit changes which hands you play. Seats after yours act after you in every betting round, so the later you sit, the more you see before you decide and the fewer players are left to act behind you.',
      ],
      [
        'That is why the same hand can be worth playing from one seat and not from the one before it. With nobody in yet, the chart says ',
        unopened('A8o', 'HJ', 'fold'),
        ', but one seat later it says ',
        unopened('A8o', 'CO', 'raise'),
        '.',
      ],
    ],
    [
      [
        'The table has nine seats. Before the flop they act in this order, and each seat belongs to one of four groups: ',
        S('UTG'),
        ', ',
        S('UTG+1'),
        ', ',
        S('MP'),
        ', ',
        S('LJ'),
        ', ',
        S('HJ'),
        ', ',
        S('CO'),
        ', ',
        S('BTN'),
        ', ',
        S('SB'),
        ' and ',
        S('BB'),
        '.',
      ],
      [
        'Early seats act first and Middle seats next. Late seats act last before the blinds. The two Blinds put in forced bets before the cards are dealt.',
      ],
      ['Every Advanced card names your seat this way, for example ', S('CO'), '.'],
    ],
    [
      [
        'From the Early seats up to eight players still act behind you, so the chart keeps its list of hands short. Hands that look fine elsewhere wait for a better seat: ',
        unopened('T9s', 'UTG', 'fold'),
        '.',
      ],
      [
        'In the Middle seats the list grows with each seat, and the same hand comes in: ',
        unopened('T9s', 'MP', 'raise'),
        '.',
      ],
      [
        'Offsuit hands join later than suited ones: ',
        unopened('QJo', 'LJ', 'fold'),
        ', but ',
        unopened('QJo', 'HJ', 'raise'),
        '.',
      ],
    ],
    [
      [
        'The Late seats open the most hands. Only the blinds are left behind the button, so the chart opens far more there: ',
        unopened('K2s', 'BTN', 'raise'),
        ', while ',
        unopened('K2s', 'CO', 'fold'),
        '.',
      ],
      [
        'The Blinds already have chips in the pot, but they act first after the flop, and that costs them. Even with nobody in yet, the small blind passes on some hands the button opens: ',
        unopened('K5s', 'SB', 'fold'),
        '.',
      ],
      [
        'To sum up: the later your group, the more hands the chart plays. Lesson 3 shows what to do when every seat before yours has stayed out.',
      ],
    ],
  ],
};

const FOLDED_TO_YOU: Lesson = {
  id: 'lesson-3',
  number: 3,
  title: 'Folded to you',
  pages: [
    [
      [
        'When every player before you has let their hand go, nobody has put chips in yet and the pot is unopened. The first player to come in sets the price for everyone after.',
      ],
      [
        'On an Advanced card the line above your answers tells you when nobody before you has come in. In the first seat there is nobody before you at all.',
      ],
      ['Here the chart gives each hand one of three answers, and which one depends on your seat.'],
    ],
    [
      [
        'From ',
        S('UTG'),
        ' only the best hands come in. Eight players act behind you, and any of them may hold something better.',
      ],
      ['The best suited hands make the list: ', unopened('QJs', 'UTG', 'raise'), '.'],
      [
        'Most offsuit hands wait for a later seat: ',
        unopened('KJo', 'UTG', 'fold'),
        '. One seat later the list is only a little longer: ',
        unopened('AJo', 'UTG+1', 'raise'),
        '.',
      ],
    ],
    [
      ['Each seat further round adds hands, because fewer players are left to act behind you.'],
      [
        'In a Middle seat: ',
        unopened('KJo', 'LJ', 'raise'),
        '. In a Late seat: ',
        unopened('A8o', 'CO', 'raise'),
        ', and from the button even ',
        unopened('65s', 'BTN', 'raise'),
        '.',
      ],
      [
        'The button opens the widest range of all, since only the two blinds can still act after you.',
      ],
    ],
    [
      [
        'In the ',
        S('SB'),
        ' only the ',
        S('BB'),
        ' is left. Half a bet is in already, so some hands just complete rather than come in for a full bet: ',
        unopened('76s', 'SB', 'call'),
        '.',
      ],
      ['Other hands are best left alone even here: ', unopened('A4o', 'SB', 'fold'), '.'],
      ['Hands no seat plays stay out everywhere: ', unopened('72o', 'BTN', 'fold'), '.'],
      [
        'To sum up: when nobody has come in, start from the short Early list and add hands with each later seat. The practice cards that follow are all in this spot.',
      ],
    ],
  ],
};

const BEHIND_LIMPERS: Lesson = {
  id: 'lesson-4',
  number: 4,
  title: 'Behind limpers',
  pages: [
    [
      [
        'A limper is a player who comes in for just one bet instead of opening for two. When players have limped before you, the pot already holds their chips and nobody has shown much strength yet.',
      ],
      [
        'That changes the chart in two ways. Your best hands put in a second bet to make the limpers pay and to thin the field: ',
        example('AQo', 'HJ', 'limpers', 'raise'),
        '.',
      ],
      [
        'Hands that do well in a big pot come along for one bet behind them: ',
        example('98s', 'HJ', 'limpers', 'call'),
        '.',
      ],
    ],
    [
      [
        'In an Early seat, with one limper ahead of you, seven players still act behind you, so the list stays short.',
      ],
      [
        'Big pairs and big aces go in for two bets: ',
        example('AKo', 'UTG+1', 'limpers', 'raise'),
        '.',
      ],
      [
        'Small pairs come along for one bet, hoping to make three of a kind: ',
        example('44', 'UTG+1', 'limpers', 'call'),
        '.',
      ],
      [
        'Most other hands wait for a better spot, even good-looking ones: ',
        example('KQo', 'UTG+1', 'limpers', 'fold'),
        '.',
      ],
    ],
    [
      [
        'Further round the table the list grows, because fewer players are left to act behind you. From the ',
        S('BTN'),
        ' the same hand goes in for two bets: ',
        example('KQo', 'BTN', 'limpers', 'raise'),
        '.',
      ],
      [
        'Suited hands that can make straights and flushes like a crowd, so they come along cheaply rather than build the pot: ',
        example('T9s', 'CO', 'limpers', 'call'),
        '.',
      ],
      [
        'Offsuit hands without two high cards still stay out: ',
        example('K9o', 'BTN', 'limpers', 'fold'),
        '.',
      ],
    ],
    [
      [
        'In the ',
        S('SB'),
        ' half a bet is in already, so completing costs only half a bet and many hands come along: ',
        example('QTs', 'SB', 'limpers', 'call'),
        '. You act first after the flop, so only the very best go in for more: ',
        example('AQo', 'SB', 'limpers', 'raise'),
        '.',
      ],
      [
        'In the ',
        S('BB'),
        ' your blind already covers the limpers, so you never need to give up a hand: you can check and see the flop for free. With its best hands the chart puts in more: ',
        example('AJo', 'BB', 'limpers', 'raise'),
        '.',
      ],
      [
        'To sum up: behind limpers, go in for more with the best hands, come along cheaply with hands that like a crowd, and let the rest go.',
      ],
    ],
  ],
};

const FACING_A_RAISE: Lesson = {
  id: 'lesson-5',
  number: 5,
  title: 'Facing a raise',
  pages: [
    [
      [
        'When a player before you opens for two bets, the pot is no longer cheap, and that player has told you their hand is good. An opener holds far better hands than a limper, so your list shrinks a lot.',
      ],
      [
        'Facing an opener you can put in a third bet, match the two bets, or let the hand go. With most hands you let it go, even ones you would open yourself: ',
        example('KQo', 'HJ', 'raise', 'fold'),
        '.',
      ],
    ],
    [
      [
        'The best hands put in the third bet, to play against the opener alone: ',
        example('AKo', 'MP', 'raise', 'raise'),
        '.',
      ],
      [
        'Some good hands just match the two bets. A third bet would mostly run into better hands, but they are too good to let go: ',
        example('TT', 'MP', 'raise', 'call'),
        '.',
      ],
      [
        'Further round the table the opener may have come from a later seat with more hands, so the list grows. From the ',
        S('CO'),
        ' the same pair goes in for three bets: ',
        example('TT', 'CO', 'raise', 'raise'),
        '.',
      ],
    ],
    [
      [
        "Sometimes other players have already matched the opener's two bets before your turn. These callers make the pot bigger, and they make your hand worth less, because now you must beat several players.",
      ],
      [
        'Even a pair that goes in for three bets against a lone opener now just comes along: ',
        example('JJ', 'HJ', 'raise', 'raise'),
        ' but ',
        example('JJ', 'HJ', 'raise-and-calls', 'call'),
        '.',
      ],
      [
        'Small pairs and suited connectors like a big pot with many players, so they join in: ',
        example('55', 'HJ', 'raise-and-calls', 'call'),
        '. Against a lone opener they stay out: ',
        example('55', 'HJ', 'raise', 'fold'),
        '.',
      ],
    ],
    [
      [
        'From the ',
        S('BTN'),
        ' only the blinds act after you, so the list is at its widest: ',
        example('KQs', 'BTN', 'raise', 'raise'),
        ' and ',
        example('KJs', 'BTN', 'raise', 'call'),
        '.',
      ],
      [
        'Offsuit hands that you would open when nobody is in still stay out against an opener: ',
        example('KJo', 'BTN', 'raise', 'fold'),
        '.',
      ],
      [
        'To sum up: against an opener, go in for three bets only with the best hands, match the two bets with good hands just below them, and let the rest go. When others have come along too, go in for three bets less often and play more small pairs and suited hands. The practice cards that follow come from both spots.',
      ],
    ],
  ],
};

export const LESSONS: readonly Lesson[] = [
  HAND_TIERS,
  POSITION,
  FOLDED_TO_YOU,
  BEHIND_LIMPERS,
  FACING_A_RAISE,
];
