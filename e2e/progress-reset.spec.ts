import { expect, test, type Page } from '@playwright/test';
import { makeCard } from '../src/core/cards/cards';
import { startDeckRecord } from '../src/core/deck/deck-record';
import { buildAnswerRecord } from '../src/core/record/answer-record';
import { tierOf } from '../src/core/tier/tier';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';
import {
  readStoredAnswers,
  readStoredDecks,
  readStoredSettings,
  seedAnswers,
  seedDecks,
  seedProgressSlot,
} from './support/seed-answers';

// TASK-9.12 AC#7 (REQ-032.2): a reset confirmed in Settings stays a fresh start after the app is closed and
// launched again.

const AT = 1765000000000;

const activities = (page: Page) => page.getByRole('navigation', { name: 'Activities' });
const learnLink = (page: Page) =>
  activities(page).getByRole('link', { name: 'Learn', exact: true });

async function openHome(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
}

async function expectFreshHome(page: Page): Promise<void> {
  await expect(page.locator('[data-part="rank"]')).toHaveText('Novice');
  await expect(page.locator('[data-part="best-rank"]')).toHaveText('Novice');
  await expect(page.getByRole('link', { name: 'Resume deck' })).toHaveCount(0);
  await expect(learnLink(page)).toHaveAccessibleDescription('Start here');
}

test('a confirmed reset stays a fresh start after the app is closed and launched again', async ({
  page,
  context,
}) => {
  const origins = recordRequestOrigins(page);
  await openHome(page);
  const answers = Array.from({ length: 5 }, (_, i) =>
    buildAnswerRecord({
      mode: 'basic',
      hand: 'AA',
      cards: [makeCard(12, 0), makeCard(12, 1)],
      spot: null,
      answer: tierOf('AA'),
      answerMs: 1000,
      answeredAt: AT + i,
      deckId: 'deck-1',
      lessonId: null,
    }),
  );
  await seedAnswers(page, answers);
  await seedDecks(page, [
    { ...startDeckRecord('basic', 20, AT, 1), status: 'finished', endedAt: AT },
  ]);
  await seedProgressSlot(page, 'highestRank', 'solid');
  await page.reload();
  await expect(page.locator('[data-part="best-rank"]')).toHaveText('Solid');
  await expect(learnLink(page)).toHaveAccessibleDescription('');

  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  await page.getByRole('radio', { name: '30 cards' }).check();
  await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 30, timer: 'off' });
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Reset progress?' })).toBeFocused();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
  await expectFreshHome(page);
  await page.close();

  const reopened = await context.newPage();
  const reopenedOrigins = recordRequestOrigins(reopened);
  await openHome(reopened);
  await expectFreshHome(reopened);
  expect(await readStoredAnswers(reopened)).toEqual([]);
  expect(await readStoredDecks(reopened)).toEqual([]);
  expect(await readStoredSettings(reopened)).toEqual({ deckSize: 30, timer: 'off' });
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Progress reset journey');
  expectOnlyOrigin(reopenedOrigins, 'http://localhost:4173', 'Progress reset journey, reopened');
});
