import { expect, test } from '@playwright/test';

test.describe('Tool - Smtp tester', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/smtp-tester');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Smtp tester - IT Tools');
  });

  test('', async ({ page }) => {

  });
});
