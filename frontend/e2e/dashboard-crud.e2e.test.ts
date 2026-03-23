import { test, expect } from '@playwright/test';
import { registerUser, authenticateInBrowser, deleteDashboard } from './helpers';

test.describe('Dashboard CRUD', () => {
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

  test('create a new dashboard from list page', async ({ page, request }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/dashboards');

    await page.getByRole('button', { name: 'New Dashboard' }).first().click();

    // Should navigate to editor
    await expect(page).toHaveURL(/\/editor/, { timeout: 10_000 });

    // Should show empty editor with default title
    await expect(page.getByRole('button', { name: 'Save Dashboard' })).toBeVisible();
  });

  test('create and save a dashboard via editor', async ({ page, request }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/editor');

    // Click the title to edit it
    const titleArea = page.locator('h1, [class*="title"]').first();
    await titleArea.click();

    // Type a new title (clear any existing)
    const titleInput = page.locator('input[type="text"]').first();
    if (await titleInput.isVisible()) {
      await titleInput.fill('My E2E Dashboard');
    }

    // Save the dashboard
    await page.getByRole('button', { name: 'Save Dashboard' }).click();

    // Should redirect to dashboards list or show success
    await page.waitForURL(/\/(dashboards|editor)/, { timeout: 10_000 });

    // Track for cleanup — get dashboard ID from URL or API
    const dashboards = await request.get('/api/dashboards', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const dashList = await dashboards.json();
    if (Array.isArray(dashList)) {
      for (const d of dashList) {
        if (d.title === 'My E2E Dashboard') {
          createdDashboardIds.push(d.id);
        }
      }
    }
  });

  test('view dashboard list shows dashboards', async ({ page, request }) => {
    // Create a dashboard via API
    const res = await request.post('/api/dashboards', {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: 'List Test Dashboard', layout: { columns: 12 } },
    });
    const dashboard = await res.json();
    createdDashboardIds.push(dashboard.id);

    await authenticateInBrowser(page, token, user);
    await page.goto('/dashboards');

    await expect(page.getByText('List Test Dashboard')).toBeVisible({ timeout: 10_000 });
  });

  test('search dashboards by title', async ({ page, request }) => {
    // Create two dashboards
    const res1 = await request.post('/api/dashboards', {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: 'Alpha Search Test', layout: {} },
    });
    const res2 = await request.post('/api/dashboards', {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: 'Beta Search Test', layout: {} },
    });
    createdDashboardIds.push((await res1.json()).id, (await res2.json()).id);

    await authenticateInBrowser(page, token, user);
    await page.goto('/dashboards');

    await page.getByPlaceholder('Search dashboards').fill('Alpha');

    // Alpha should be visible, Beta should not
    await expect(page.getByText('Alpha Search Test')).toBeVisible({ timeout: 5_000 });
    await expect(page.getByText('Beta Search Test')).not.toBeVisible();
  });

  test('delete a dashboard', async ({ page, request }) => {
    const res = await request.post('/api/dashboards', {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: 'Delete Me Dashboard', layout: {} },
    });
    const dashboard = await res.json();

    await authenticateInBrowser(page, token, user);
    await page.goto('/dashboards');

    await expect(page.getByText('Delete Me Dashboard')).toBeVisible({ timeout: 10_000 });

    // Find the delete button for this dashboard
    const card = page.locator('text=Delete Me Dashboard').locator('..');
    const deleteBtn = card.locator('button[title="Delete"]').or(
      card.locator('button').filter({ hasText: /delete/i })
    );

    if (await deleteBtn.first().isVisible()) {
      await deleteBtn.first().click();
      // Confirm deletion if there's a confirm button
      const confirmBtn = page.getByRole('button', { name: /confirm|yes|delete/i });
      if (await confirmBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await confirmBtn.click();
      }
    }

    // The dashboard should eventually disappear
    await expect(page.getByText('Delete Me Dashboard')).not.toBeVisible({ timeout: 10_000 });
  });

  test('navigate to dashboard view page', async ({ page, request }) => {
    const res = await request.post('/api/dashboards', {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: 'View Test Dashboard', layout: { columns: 12 } },
    });
    const dashboard = await res.json();
    createdDashboardIds.push(dashboard.id);

    await authenticateInBrowser(page, token, user);
    await page.goto(`/dashboards/${dashboard.id}`);

    await expect(page.getByText('View Test Dashboard')).toBeVisible({ timeout: 10_000 });
  });
});
