import { expect, test } from '@playwright/test';
import { createElement } from 'react';
import { ADVANCED_FIXTURES } from '../src/ui/advanced-fixtures';
import { AdvancedCardView } from '../src/ui/AdvancedDrill';
import { screenFixtureHtml } from './support/home-fixture';

test('fixture BB limpers and SB unopened cards show Check, Raise and Fold, Call, Raise', async ({
  page,
}) => {
  const cases = [
    { card: ADVANCED_FIXTURES.BB, texts: ['Check', 'Raise'] },
    { card: ADVANCED_FIXTURES.SB, texts: ['Fold', 'Call', 'Raise'] },
  ];
  for (const { card, texts } of cases) {
    await page.setContent(screenFixtureHtml(createElement(AdvancedCardView, { card })));
    const buttons = page.getByRole('group', { name: 'Your action' }).getByRole('button');
    await expect(buttons).toHaveText(texts);
    for (let i = 0; i < texts.length; i++) {
      await expect(buttons.nth(i)).toBeVisible();
    }
  }
});
