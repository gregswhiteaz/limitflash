import { expect, test, type Locator } from '@playwright/test';
import { formatCard } from '../src/core/cards/cards';
import { buildBasicDeck } from '../src/core/deck/deck';
import { clockSeed } from '../src/core/random/random';
import { TIER_NAMES, TIERS } from '../src/core/tier/tier';
import { expectDrillCardFits, expectOnlyOrigin, recordRequestOrigins } from './support/layout';

const FIXED_TIME_MS = Date.UTC(2026, 0, 1) + 4276; // 1767225604276; clockSeed → 1994045620: deck card 0 is As Kh
const MIN_INDEX_PX = 28;
const IMAGE_URL = /\.(png|jpe?g|gif|webp|avif|svg|ico)(\?|#|$)/i;

async function box(
  locator: Locator,
): Promise<{ x: number; y: number; width: number; height: number }> {
  const rect = await locator.boundingBox();
  if (!rect) {
    throw new Error('Element has no box');
  }
  return rect;
}

/** Rank box from the card's top-left quarter, suit box to its bottom-right quarter, both ≥ 28 px tall. */
async function expectCornerIndices(card: Locator, rank: string, suit: string): Promise<void> {
  const face = await box(card.locator('svg'));
  const rankBox = await box(card.locator(`svg [data-part="rank"][data-rank="${rank}"]`));
  const suitBox = await box(card.locator(`svg [data-part="suit"][data-suit="${suit}"]`));
  const midX = face.x + face.width / 2;
  const midY = face.y + face.height / 2;

  expect(rankBox.height, `${rank} rank height`).toBeGreaterThanOrEqual(MIN_INDEX_PX);
  expect(rankBox.x, `${rank} rank left`).toBeGreaterThanOrEqual(face.x);
  expect(rankBox.x, `${rank} rank left`).toBeLessThan(midX);
  expect(rankBox.y, `${rank} rank top`).toBeGreaterThanOrEqual(face.y);
  expect(rankBox.y, `${rank} rank top`).toBeLessThan(midY);

  const suitRight = suitBox.x + suitBox.width;
  const suitBottom = suitBox.y + suitBox.height;
  expect(suitBox.height, `${suit} suit height`).toBeGreaterThanOrEqual(MIN_INDEX_PX);
  expect(suitRight, `${suit} suit right`).toBeGreaterThan(midX);
  expect(suitRight, `${suit} suit right`).toBeLessThanOrEqual(face.x + face.width);
  expect(suitBottom, `${suit} suit bottom`).toBeGreaterThan(midY);
  expect(suitBottom, `${suit} suit bottom`).toBeLessThanOrEqual(face.y + face.height);
}

test('a dealt As Kh is drawn in code with big corner indices, no image request, and fits in view with all five answers', async ({
  page,
}) => {
  const [first] = buildBasicDeck({
    size: 20,
    schedules: new Map(),
    now: FIXED_TIME_MS,
    seed: clockSeed(FIXED_TIME_MS),
  });
  expect(first?.cards.map(formatCard)).toEqual(['As', 'Kh']);

  await page.clock.setFixedTime(FIXED_TIME_MS);
  const origins = recordRequestOrigins(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  const imageRequests: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'image' || IMAGE_URL.test(new URL(request.url()).pathname)) {
      imageRequests.push(request.url());
    }
  });
  await page.getByRole('link', { name: 'Basic drill' }).click();

  const list = page.locator('ul[aria-label="Hole cards"]');
  const cards = list.locator('[data-card]');
  await expect(cards).toHaveCount(2);
  const codes = await cards.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-card') ?? ''),
  );
  expect(codes).toEqual(['As', 'Kh']);

  const ace = page.getByRole('img', { name: 'Ace of spades', exact: true });
  const king = page.getByRole('img', { name: 'King of hearts', exact: true });
  await expect(ace).toBeVisible();
  await expect(king).toBeVisible();
  await expectCornerIndices(ace, 'A', 'spades');
  await expectCornerIndices(king, 'K', 'hearts');

  await expect(list.locator('img, image, picture, object, embed')).toHaveCount(0);
  const backgrounds = await list.evaluate((ul) =>
    [ul, ...ul.querySelectorAll('*')]
      .map((el) => getComputedStyle(el).backgroundImage)
      .filter((value) => value !== 'none'),
  );
  expect(backgrounds).toEqual([]);
  expect(imageRequests).toEqual([]);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Basic drill hole cards');

  await expect(ace).toBeInViewport({ ratio: 1 });
  await expect(king).toBeInViewport({ ratio: 1 });
  for (const tier of TIERS) {
    await expect(page.getByRole('button', { name: TIER_NAMES[tier], exact: true })).toBeInViewport({
      ratio: 1,
    });
  }

  // Negative probe: a page that fits 375 x 667 but scrolls at the 1280 x 800 project viewport.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.setContent(
    '<!doctype html><style>div{height:300px}@media (min-width:1000px){div{height:900px}}</style><div></div>',
  );
  const failure: unknown = await expectDrillCardFits(page, 'probe').then(
    () => null,
    (error: unknown) => error,
  );
  expect(failure).toBeInstanceOf(Error);
  const message = (failure as Error).message;
  expect(message).toContain('Drill card does not fit 1280 x 800 on probe');
  expect(message).not.toContain('375 x 667');
  expect(page.viewportSize()).toEqual({ width: 1280, height: 800 });
});
