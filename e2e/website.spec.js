import { test, expect } from '@playwright/test';

test('landing page shows the shared workflow and links to the demo and the app', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/website/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn meeting notes into work your team finishes.');
  await expect(page.getByRole('link', { name: 'Try the live demo' }).first()).toHaveAttribute('href', '/demo');
  await expect(page.getByRole('link', { name: 'Sign in' }).first()).toHaveAttribute('href', '/');
  const flow = page.locator('#workflow');
  for (const step of ['To do', 'In progress', 'In review', 'Done']) await expect(flow.getByRole('heading', { name: step, exact: true })).toBeVisible();
  // The task card follows the pointer to a column, no click needed.
  await flow.getByRole('group', { name: 'In review' }).hover();
  await expect(flow.getByRole('group', { name: 'In review' })).toHaveClass(/is-active/);
  await expect(flow.getByRole('group', { name: 'To do' })).not.toHaveClass(/is-active/);
  await expect(flow.getByText('Shorten the refund answer', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /Trim the homepage bundle/ }).click();
  await page.getByRole('button', { name: 'Create 1 task' }).click();
  await expect(page.getByRole('button', { name: 'Added to the Board' })).toBeVisible();
  await page.getByRole('button', { name: 'Product' }).click();
  await expect(page.getByRole('menu', { name: 'Product' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu', { name: 'Product' })).toHaveCount(0);
  await page.getByRole('tab', { name: /Reports/ }).click();
  await expect(page.getByRole('img', { name: 'Reports view in Synqra' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('landing page fits a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/website/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.locator('.lp-nav-sheet').getByRole('link', { name: 'Try the demo' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
