import { expect, test, type Locator, type Page } from '@playwright/test';
import { ANSWER_NAMES, chartAnswer } from '../src/core/answer/answer';
import { formatCard } from '../src/core/cards/cards';
import { readCell } from '../src/core/chart/full-ring';
import { HAND_CLASSES } from '../src/core/chart/hand-class';
import { buildAdvancedDeck } from '../src/core/deck/deck';
import { clockSeed } from '../src/core/random/random';
import { TIER_NAMES, tierOf } from '../src/core/tier/tier';
import {
  APP_URL,
  recordNetwork,
  relaunchOffline,
  waitForServiceWorkerControl,
} from './support/offline';

// TASK-9.6 (REQ-045.3): with the network off after a first visit, a full Basic deck, a full Advanced deck, lesson 1,
// the Chart and Progress all work, and every request is answered by the service worker.

const BASIC_MS = Date.UTC(2026, 0, 1);
const ADVANCED_MS = Date.UTC(2026, 0, 2);

const home = (page: Page) => page.getByRole('heading', { level: 1, name: 'LimitFlash' });

/** Class of two shown card codes, higher rank first: 'TT', 'K6s', 'K7o'. */
function classOf([a = '', b = '']: readonly string[]): string {
  if (a.charAt(0) === b.charAt(0)) return a.charAt(0) + b.charAt(0);
  return a.charAt(0) + b.charAt(0) + (a.charAt(1) === b.charAt(1) ? 's' : 'o');
}

const holeCardsOf = (page: Page) => page.locator('ul[aria-label="Hole cards"] [data-card]');
const shownCodes = (page: Page) =>
  holeCardsOf(page).evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-card') ?? ''));

/** Answers the shown Basic hand with its tier, checks the grade is Correct, then continues. */
async function answerShownTier(page: Page): Promise<void> {
  await expect(holeCardsOf(page)).toHaveCount(2);
  const tier = tierOf(classOf(await shownCodes(page)));
  await page.getByRole('button', { name: TIER_NAMES[tier], exact: true }).press('Enter');
  await expect(page.getByRole('status')).toHaveText('Correct');
  await page.getByRole('button', { name: 'Continue' }).press('Enter');
}

/** The `data-hand → attribute` map of a grid's body cells. */
const cellMap = (grid: Locator, attribute: string) =>
  grid
    .locator('tbody td[data-hand]')
    .evaluateAll(
      (cells, name) =>
        Object.fromEntries(
          cells.map((cell) => [cell.getAttribute('data-hand'), cell.getAttribute(name)]),
        ),
      attribute,
    );

async function backHome(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(home(page)).toBeVisible();
}

test.use({ serviceWorkers: 'allow' });

test('with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work', async ({
  context,
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto(APP_URL);
  await expect(home(page)).toBeVisible();
  await waitForServiceWorkerControl(page);
  await page.close();

  const offline = await relaunchOffline(context);
  const network = recordNetwork(offline);
  await offline.clock.setFixedTime(BASIC_MS);
  await offline.goto(APP_URL);
  await expect(home(offline)).toBeVisible();
  expect(await offline.evaluate(() => navigator.onLine)).toBe(false);

  const progress = offline.locator('.deck-progress');
  const status = offline.getByRole('status');
  const deckComplete = offline.getByRole('heading', { level: 1, name: 'Deck complete' });

  // SPEC-01: a full Basic deck.
  await offline.getByRole('link', { name: 'Basic drill' }).click();
  for (let i = 0; i < 20; i++) {
    await expect(progress).toHaveText(`${String(i)} / 20`);
    await answerShownTier(offline);
    await expect(status).toHaveCount(0);
  }
  await expect(deckComplete).toBeVisible();
  await backHome(offline);

  // SPEC-02: a full Advanced deck.
  await offline.clock.setFixedTime(ADVANCED_MS);
  const deck = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: ADVANCED_MS,
    seed: clockSeed(ADVANCED_MS),
  });
  await offline.getByRole('link', { name: 'Advanced drill' }).click();
  const answers = offline.getByRole('group', { name: 'Your action' });
  for (const [i, card] of deck.entries()) {
    await expect(progress).toHaveText(`${String(i)} / 20`);
    await expect(answers.getByRole('button').first()).toBeVisible();
    expect(await shownCodes(offline), `card ${String(i)}`).toEqual(card.cards.map(formatCard));
    const { answer } = chartAnswer(
      card.spot,
      readCell(card.spot.seat, card.spot.situation, card.hand),
    );
    await answers.getByRole('button', { name: ANSWER_NAMES[answer], exact: true }).press('Enter');
    await expect(status.first()).toHaveText('Correct');
    await offline.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(status).toHaveCount(0);
  }
  await expect(deckComplete).toBeVisible();
  await backHome(offline);

  // SPEC-03: lesson 1 and its tick.
  await offline.getByRole('link', { name: 'Learn' }).click();
  await offline.getByRole('button', { name: '1 Hand tiers' }).click();
  await expect(offline.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
  const next = offline.getByRole('button', { name: 'Next' });
  const position = offline.getByText(/^\d+ \/ \d+$/);
  while ((await next.count()) > 0) {
    const before = await position.textContent();
    await next.press('Enter');
    await expect(position).not.toHaveText(before ?? '');
  }
  await offline.getByRole('button', { name: 'Start practice' }).press('Enter');
  for (let card = 1; card <= 5; card++) {
    await expect(offline.getByText(`${String(card)} / 5`)).toBeVisible();
    await answerShownTier(offline);
    if (card < 5) await expect(status).toHaveCount(0);
  }
  await expect(offline.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  const lessonItem = offline
    .getByRole('listitem')
    .filter({ has: offline.getByRole('button', { name: '1 Hand tiers' }) });
  await expect(lessonItem.getByText('Completed', { exact: true })).toBeVisible();
  await backHome(offline);

  // SPEC-04: Chart BTN raise, then Tiers.
  await offline.getByRole('link', { name: 'Chart' }).click();
  await offline.getByLabel('Seat').selectOption('BTN');
  await offline.getByLabel('Situation').selectOption('raise');
  const spotGrid = offline.locator('table.chart-grid').first();
  await expect(spotGrid.locator('caption')).toHaveText('BTN (Late) raise');
  const spot = { seat: 'BTN', situation: 'raise' } as const;
  expect(await cellMap(spotGrid, 'data-action')).toEqual(
    Object.fromEntries(
      HAND_CLASSES.map((h) => [h, chartAnswer(spot, readCell('BTN', 'raise', h)).answer]),
    ),
  );
  await offline.getByRole('button', { name: 'Tiers' }).press('Enter');
  const tierGrid = offline.locator('table.chart-grid-tiers');
  await expect(tierGrid.locator('caption')).toHaveText('Tiers');
  expect(await cellMap(tierGrid, 'data-tier')).toEqual(
    Object.fromEntries(HAND_CLASSES.map((h) => [h, tierOf(h)])),
  );
  await backHome(offline);

  // SPEC-05: Progress counts both offline decks.
  await offline.getByRole('link', { name: 'Progress' }).click();
  for (const category of ['basic', 'advanced']) {
    await expect(offline.locator(`tr[data-category="${category}"] td`)).toHaveText([
      '100.0% (0 Acceptable)',
      '20 cards',
    ]);
  }
  await expect(offline.locator('[data-part="cards-answered"]')).toHaveText('40');
  await expect(offline.locator('[data-part="decks-finished"]')).toHaveText('2');
  await expect(offline.locator('svg[data-part="deck-chart"] circle')).toHaveCount(2);

  // SPEC-06: every request came from the worker, under the app, and none failed.
  expect(network.failed).toEqual([]);
  expect(network.notFromWorker).toEqual([]);
  expect(network.urls.length).toBeGreaterThan(0);
  for (const url of network.urls) expect(url.startsWith(APP_URL), url).toBe(true);
});
