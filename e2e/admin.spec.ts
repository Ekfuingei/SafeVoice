import { test, expect } from '@playwright/test';

test.describe('Admin', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByRole('heading', { name: /Partner Portal/i })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /email/i })).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  test('login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel(/email/i).fill('bad@test.com');
    await page.getByLabel(/password/i).fill('wrong');
    await page.getByRole('button', { name: /Sign in/i }).click();
    await expect(page.getByText(/invalid|failed/i)).toBeVisible();
  });

  test('unauthenticated redirect to login from dashboard', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
