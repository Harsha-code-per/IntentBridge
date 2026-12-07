import { expect, test } from '@playwright/test';
import { expectAccessible, expectNoSidewaysScroll, watchConsole } from './helpers';

test('keyboard only: type, choose context, submit, land on the plan @desktop', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/app');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page
    .getByLabel('Describe it in your own words')
    .fill(
      'My daughter is 6, she spilled boiling water on her arm. Grandma says to put toothpaste on the burn, is that right?',
    );
  await page.getByRole('radio', { name: 'Family' }).focus();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Get the next steps' }).focus();
  await page.keyboard.press('Enter');
  const headline = page.getByRole('heading', { level: 2 }).filter({ hasText: /Burn/i });
  await expect(headline).toBeFocused();
  await expect(page.getByText(/Myth: toothpaste/)).toBeVisible();
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('every example produces an accessible plan that fits the screen', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/app');
  for (const name of [
    /Papa can’t lift his arm/,
    /Bike accident/,
    /Boiling water burn/,
    /Bengali/,
  ]) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator('a[href^="tel:"]').first()).toBeVisible();
    await expectNoSidewaysScroll(page);
  }
  await expect(page.getByRole('button', { name: 'Start the beat' })).toBeVisible();
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('an empty submit shows a linked error summary', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('button', { name: 'Get the next steps' }).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await page.getByRole('link', { name: /Describe what is happening/ }).click();
  await expect(page.getByLabel('Describe it in your own words')).toBeFocused();
  await expectAccessible(page);
});

test('a Hindi plan is written in Hindi', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('button', { name: 'हिन्दी' }).click();
  await page
    .getByLabel('अपने शब्दों में बताइए')
    .fill(
      'Highway pe bike accident hua hai, aadmi behosh hai aur sir se bahut khoon beh raha hai. Helmet abhi bhi pehna hai.',
    );
  await page.getByRole('button', { name: 'अगले कदम पाएँ' }).click();
  await expect(page.getByRole('heading', { name: 'यह करें, इसी क्रम में' })).toBeVisible();
  await expectAccessible(page);
});
