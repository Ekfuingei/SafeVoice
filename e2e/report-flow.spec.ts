import { test, expect } from '@playwright/test';

test.describe('Report flow', () => {
  test('homepage loads with hero and report section', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /SafeVoice/i })).toBeVisible();
    await expect(page.getByText(/Report a case/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /Quick Exit/i })).toBeVisible();
  });

  test('can select incident type and proceed', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /GBV|Domestic Violence/i }).first().click();
    await expect(page.getByText(/Where did this happen/i)).toBeVisible();
  });

  test('can switch language EN/FR', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'FR' }).click();
    await expect(page.getByText(/Comment signaler/i)).toBeVisible();
  });

  test('Quick Exit link opens in new tab', async ({ page }) => {
    await page.goto('/');
    const quickExit = page.getByRole('link', { name: /Quick Exit/i });
    await expect(quickExit).toHaveAttribute('target', '_blank');
    await expect(quickExit).toHaveAttribute('href', /google/);
  });
});
