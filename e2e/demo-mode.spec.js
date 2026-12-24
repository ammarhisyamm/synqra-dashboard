import { test, expect } from '@playwright/test';

// Demo mode answers every /api request in the browser from sample data,
// so it must work with no backend at all.
test('demo workspace opens without an account and never calls the real API', async ({ page }) => {
  const realApiCalls = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) realApiCalls.push(request.url()); });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/demo');
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
  await expect(page.getByText('Demo workspace', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.locator('.sidebar').getByRole('button', { name: 'All Tasks', exact: true }).click();
  await expect(page.getByText('Finalize hero illustration and responsive crops', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'New task', exact: true }).click();
  const modal = page.getByRole('dialog', { name: 'Create task' });
  await modal.getByLabel('Title', { exact: true }).fill('Demo task from the test');
  await modal.getByRole('button', { name: 'Create task' }).click();
  await expect(page.getByRole('heading', { name: 'Task created' })).toBeVisible();
  // Data survives a reload in the same browser.
  await page.reload();
  await page.locator('.sidebar').getByRole('button', { name: 'All Tasks', exact: true }).click();
  await expect(page.getByText('Demo task from the test', { exact: true })).toBeVisible();
  expect(realApiCalls).toEqual([]);
  expect(errors).toEqual([]);
});

test('sign-in screen links to the demo workspace', async ({ page }) => {
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Sign in required."}' }));
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore the demo workspace' }).click();
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
});
