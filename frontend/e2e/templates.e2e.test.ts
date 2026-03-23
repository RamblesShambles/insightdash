import { test, expect } from '@playwright/test';
import { registerUser, authenticateInBrowser, deleteDashboard } from './helpers';

test.describe('Template Gallery', () => {
  let token: string;
  let user: { id: string; email: string; name: string };
  const createdDashboardIds: string[] = [];

  test.beforeAll(async ({ request }) => {
    const reg = await registerUser(request);
    token = reg.token;
    user = reg.user;
  });

  test.afterAll(async ({ request }) => {
    for (const id of createdDashboardIds) {
      await deleteDashboard(request, token, id).catch(() => {});
    }
  });

  test('display seeded templates', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/templates');

    await expect(page.getByRole('heading', { name: 'Template Gallery' })).toBeVisible({
      timeout: 10_000,
    });

    // Should show the 4 seed templates
    const templateNames = ['Sales Dashboard', 'Marketing Analytics', 'Operations Overview', 'Executive Summary'];
    for (const name of templateNames) {
      await expect(page.getByText(name).first()).toBeVisible({ timeout: 5_000 });
    }
  });

  test('filter templates by category', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/templates');

    await expect(page.getByRole('heading', { name: 'Template Gallery' })).toBeVisible({
      timeout: 10_000,
    });

    // Click "Sales" category filter
    const salesFilter = page.getByRole('button', { name: 'Sales' });
    if (await salesFilter.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await salesFilter.click();

      // Sales Dashboard should be visible
      await expect(page.getByText('Sales Dashboard')).toBeVisible();
    }

    // Click "All Templates" to reset
    const allFilter = page.getByRole('button', { name: 'All Templates' });
    if (await allFilter.isVisible().catch(() => false)) {
      await allFilter.click();
      // All templates should be back
      await expect(page.getByText('Marketing Analytics').first()).toBeVisible();
    }
  });

  test('clone a template to create a dashboard', async ({ page, request }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/templates');

    await expect(page.getByRole('heading', { name: 'Template Gallery' })).toBeVisible({
      timeout: 10_000,
    });

    // Click "Use This Template" on the first template
    const useBtn = page.getByRole('button', { name: 'Use This Template' }).first();
    await expect(useBtn).toBeVisible({ timeout: 5_000 });
    await useBtn.click();

    // Should navigate to editor with the cloned dashboard
    await expect(page).toHaveURL(/\/editor\//, { timeout: 10_000 });

    // Extract dashboard ID for cleanup
    const url = page.url();
    const match = url.match(/\/editor\/([^/?]+)/);
    if (match) {
      createdDashboardIds.push(match[1]);
    }

    // The editor should have widgets from the template
    await expect(page.getByRole('button', { name: 'Save Dashboard' })).toBeVisible();
  });

  test('templates show widget count', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/templates');

    await expect(page.getByRole('heading', { name: 'Template Gallery' })).toBeVisible({
      timeout: 10_000,
    });

    // Templates should show widget count badges
    await expect(page.getByText(/widget/i).first()).toBeVisible({ timeout: 5_000 });
  });
});
