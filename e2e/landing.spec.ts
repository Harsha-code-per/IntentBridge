import { expect, test } from '@playwright/test';
import { expectAccessible, expectNoSidewaysScroll, watchConsole } from './helpers';

test('landing is accessible, fits the screen and runs without console or CSP errors', async ({
  page,
}) => {
  const errors = watchConsole(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Untangle the worst minute');
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
  await page.mouse.wheel(0, 1200);
  await expectNoSidewaysScroll(page);
  expect(errors).toEqual([]);
});

test('the 3D lifeline replaces its still drawing, and reduced motion keeps the drawing', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.stage')).toHaveClass(/is-live/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.stage-poster')).toBeVisible();
  await expect(page.locator('.stage')).not.toHaveClass(/is-live/);
});

test('switching to Hindi and Bengali relabels the page and stays accessible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'हिन्दी' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('उलझन सुलझाइए।');
  await expectAccessible(page);
  await page.getByRole('button', { name: 'বাংলা' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  await expectAccessible(page);
});

test('the server sends the security headers and refuses cross-site posts', async ({ request }) => {
  const page = await request.get('/');
  expect(page.headers()['content-security-policy']).toContain("script-src 'self'");
  expect(page.headers()['x-frame-options']).toBeDefined();
  const cross = await request.post('/api/bridge', {
    data: { text: 'help' },
    headers: { origin: 'https://evil.example' },
  });
  expect(cross.status()).toBe(403);
  const malformed = await request.post('/api/bridge', {
    data: '{oops',
    headers: { 'content-type': 'application/json' },
  });
  expect(malformed.status()).toBe(400);
});
