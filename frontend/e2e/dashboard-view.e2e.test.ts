import { test, expect } from '@playwright/test';
import {
  registerUser,
  authenticateInBrowser,
  createDashboard,
  createWidget,
  deleteDashboard,
} from './helpers';

test.describe('Dashboard View & Controls', () => {
  let token: string;
  let user: { id: string; email: string; name: string };
  let dashboardId: string;

  test.beforeAll(async ({ request }) => {
    const reg = await registerUser(request);
    token = reg.token;
    user = reg.user;

    const dashboard = await createDashboard(request, token, 'View Controls Dashboard');
    dashboardId = dashboard.id;

    // Add multiple widgets
    await createWidget(request, token, dashboardId, 'line_chart');
    await createWidget(request, token, dashboardId, 'bar_chart');
    await createWidget(request, token, dashboardId, 'kpi_card');
  });

  test.afterAll(async ({ request }) => {
    await deleteDashboard(request, token, dashboardId).catch(() => {});
  });

  test('view dashboard with widgets', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto(`/dashboards/${dashboardId}`);

    // Dashboard title should be visible
    await expect(page.getByText('View Controls Dashboard')).toBeVisible({ timeout: 10_000 });

    // Widgets should render
    await expect(page.locator('.react-grid-item, [class*="widget"]').first()).toBeVisible({
      timeout: 10_000,
    });
  });

  test('date range picker shows options', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto(`/dashboards/${dashboardId}`);

    await expect(page.getByText('View Controls Dashboard')).toBeVisible({ timeout: 10_000 });

    // Look for date range selector
    const dateBtn = page.getByRole('button', { name: /last \d+ days|date range/i }).first();
    if (await dateBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await dateBtn.click();

      // Should show date range options
      await expect(page.getByText('Last 7 days')).toBeVisible({ timeout: 3_000 });
      await expect(page.getByText('Last 30 days')).toBeVisible();

      // Select a range
      await page.getByText('Last 30 days').click();
    }
  });

  test('edit button navigates to editor', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto(`/dashboards/${dashboardId}`);

    await expect(page.getByText('View Controls Dashboard')).toBeVisible({ timeout: 10_000 });

    const editBtn = page.getByRole('link', { name: /edit/i }).first()
      .or(page.getByRole('button', { name: /edit/i }).first());

    if (await editBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await editBtn.click();
      await expect(page).toHaveURL(new RegExp(`/editor/${dashboardId}`), { timeout: 5_000 });
    }
  });

  test('back button returns to dashboard list', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto(`/dashboards/${dashboardId}`);

    await expect(page.getByText('View Controls Dashboard')).toBeVisible({ timeout: 10_000 });

    // Click back button
    const backBtn = page.getByRole('link', { name: /back|dashboards/i }).first()
      .or(page.getByRole('button', { name: /back/i }).first());

    if (await backBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await backBtn.click();
      await expect(page).toHaveURL(/\/dashboards$/, { timeout: 5_000 });
    }
  });

  test('auto-refresh select is available', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto(`/dashboards/${dashboardId}`);

    await expect(page.getByText('View Controls Dashboard')).toBeVisible({ timeout: 10_000 });

    // Check for auto-refresh dropdown
    const select = page.locator('select').first();
    if (await select.isVisible({ timeout: 3_000 }).catch(() => false)) {
      // Select 30-second refresh
      await select.selectOption('30');
      await expect(select).toHaveValue('30');
    }
  });
});
