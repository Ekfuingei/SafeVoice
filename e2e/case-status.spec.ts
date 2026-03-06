import { test, expect } from '@playwright/test';

test.describe('Case status page', () => {
  test('shows error for invalid case code', async ({ page }) => {
    await page.goto('/case/invalid-code');
    await expect(page.getByText(/not found|invalid/i)).toBeVisible();
  });

  test('has back link to home', async ({ page }) => {
    await page.goto('/case/SV-CM-XXXX-XX');
    const backLink = page.getByRole('link', { name: /Back to SafeVoice|Back to report/i });
    await expect(backLink).toBeVisible();
    await expect(backLink).toHaveAttribute('href', '/');
  });
});
