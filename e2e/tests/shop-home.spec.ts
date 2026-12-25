import { expect, test } from '@playwright/test';
import { SHOP_URL } from '../support/env';
import { watchErrors } from '../support/fixtures';

test.use({ baseURL: SHOP_URL });

test('home: header, category menu and row, feed grows on scroll', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');

  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Search' })).toBeVisible();
  // Categories flagged "Show on home page" in the admin.
  const row = page.getByRole('list', { name: 'Shop by category' });
  await expect(row.getByRole('link').first()).toBeVisible();

  const menu = page
    .getByRole('banner')
    .getByRole('button', { name: 'Categories', exact: true })
    .locator('..');
  const firstCategory = menu.getByRole('link').first();
  await expect(firstCategory).toBeHidden();
  await menu.hover();
  await expect(firstCategory).toBeVisible();
  await expect(firstCategory).toHaveAttribute('href', /^\/c\//);
  await page.mouse.move(0, 0);

  const cards = page.getByRole('article');
  await expect(cards.first()).toBeVisible();
  // Count page 1 in the server HTML: in the browser the next page may already be in by now.
  const html = await (await page.request.get('/')).text();
  const initial = html.match(/<article/g)?.length ?? 0;
  expect(initial).toBeGreaterThan(0);

  // The feed loads the next page when its end scrolls into view; "Load more" is the fallback.
  await expect
    .poll(async () => {
      const more = page.getByRole('button', { name: 'Load more' });
      // Auto-load can remove the button between the check and the click; the count below decides.
      if (await more.isVisible()) await more.click({ timeout: 1_000 }).catch(() => {});
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      return cards.count();
    })
    .toBeGreaterThan(initial);

  expect(errors).toEqual([]);
});
