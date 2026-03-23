import { test, expect } from '@playwright/test';
import { testEmail } from './helpers';

test.describe('Authentication Flow', () => {
  const email = testEmail();
  const password = 'SecurePass123!';
  const name = 'Auth Test User';

  test('register a new account', async ({ page }) => {
    await page.goto('/register');

    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

    await page.getByPlaceholder('Your name').fill(name);
    await page.getByPlaceholder('you@example.com').fill(email);
    await page.getByPlaceholder('Create a password').fill(password);
    await page.getByRole('button', { name: 'Create Account' }).click();

    // Should redirect to dashboards after registration
    await expect(page).toHaveURL(/\/dashboards/, { timeout: 10_000 });
    await expect(page.getByText(name)).toBeVisible();
  });

  test('logout and login again', async ({ page }) => {
    // First register
    await page.goto('/register');
    const freshEmail = testEmail();
    await page.getByPlaceholder('Your name').fill('Login Test');
    await page.getByPlaceholder('you@example.com').fill(freshEmail);
    await page.getByPlaceholder('Create a password').fill(password);
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page).toHaveURL(/\/dashboards/, { timeout: 10_000 });

    // Logout
    await page.getByRole('button', { name: 'Sign Out' }).click();
    await expect(page).toHaveURL('/');

    // Login
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in to InsightDash' })).toBeVisible();

    await page.getByPlaceholder('you@example.com').fill(freshEmail);
    await page.getByPlaceholder('Enter your password').fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/dashboards/, { timeout: 10_000 });
  });

  test('show error for invalid login', async ({ page }) => {
    await page.goto('/login');

    await page.getByPlaceholder('you@example.com').fill('nonexistent@test.com');
    await page.getByPlaceholder('Enter your password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Should show error message
    await expect(page.locator('[class*="red"]').first()).toBeVisible({ timeout: 5_000 });
  });

  test('show error for duplicate registration', async ({ page }) => {
    const dupEmail = testEmail();

    // Register first time
    await page.goto('/register');
    await page.getByPlaceholder('Your name').fill('Dup User');
    await page.getByPlaceholder('you@example.com').fill(dupEmail);
    await page.getByPlaceholder('Create a password').fill(password);
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page).toHaveURL(/\/dashboards/, { timeout: 10_000 });

    // Logout
    await page.getByRole('button', { name: 'Sign Out' }).click();

    // Try registering again with same email
    await page.goto('/register');
    await page.getByPlaceholder('Your name').fill('Dup User 2');
    await page.getByPlaceholder('you@example.com').fill(dupEmail);
    await page.getByPlaceholder('Create a password').fill(password);
    await page.getByRole('button', { name: 'Create Account' }).click();

    // Should show error
    await expect(page.locator('[class*="red"]').first()).toBeVisible({ timeout: 5_000 });
  });

  test('navigate between login and register pages', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('link', { name: 'Create one' }).click();
    await expect(page).toHaveURL('/register');

    await page.getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/login');
  });
});
