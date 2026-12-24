import { expect, test } from '@playwright/test';
import { SHOP_URL } from '../support/env';
import { watchErrors } from '../support/fixtures';

test.use({ baseURL: SHOP_URL });

test('product: title, price, variant switch and recently viewed after two products', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/p/demo-aarong-classic-panjabi');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Aarong Classic Panjabi' }),
  ).toBeVisible();
  await expect(page.getByText(/2,800/).first()).toBeVisible();

  // Colour is a group of toggle buttons; sold-out values stay listed but disabled (Maroon is).
  const colour = page.getByRole('group', { name: /Colou?r/ });
  await expect(colour.getByRole('button')).toHaveCount(3);
  const skyBlue = colour.getByRole('button', { name: 'Sky Blue' });
  await skyBlue.click();
  await expect(skyBlue).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/p/demo-yellow-linen-panjabi');
  await expect(page.getByRole('heading', { level: 1, name: 'Yellow Linen Panjabi' })).toBeVisible();
  const recent = page.getByRole('region', { name: 'Recently viewed' });
  await expect(recent).toBeVisible();
  await expect(recent.getByRole('link', { name: 'Aarong Classic Panjabi' }).first()).toBeVisible();

  expect(errors).toEqual([]);
});
