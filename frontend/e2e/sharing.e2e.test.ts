import { test, expect } from '@playwright/test';
import {
  registerUser,
  authenticateInBrowser,
  createDashboard,
  createWidget,
  deleteDashboard,
} from './helpers';

test.describe('Dashboard Sharing', () => {
  let token: string;
  let user: { id: string; email: string; name: string };
  let dashboardId: string;
  let shareToken: string;

  test.beforeAll(async ({ request }) => {
    const reg = await registerUser(request);
    token = reg.token;
    user = reg.user;

    const dashboard = await createDashboard(request, token, 'Shared Dashboard');
    dashboardId = dashboard.id;

    // Add a widget so the shared view has content
    await createWidget(request, token, dashboardId, 'kpi_card');
  });

  test.afterAll(async ({ request }) => {
    await deleteDashboard(request, token, dashboardId).catch(() => {});
  });

  test('create a share link via API', async ({ request }) => {
    const res = await request.post(`/api/dashboards/${dashboardId}/share`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { expires_in_days: 7 },
    });

    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.token).toBeTruthy();
    shareToken = body.token;
  });

  test('access shared dashboard without authentication', async ({ page }) => {
    // First ensure we have a share token
    if (!shareToken) {
      const res = await page.request.post(`/api/dashboards/${dashboardId}/share`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {},
      });
      const body = await res.json();
      shareToken = body.token;
    }

    // Clear any auth state
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    });

    // Visit the shared URL
    await page.goto(`/shared/${shareToken}`);

    // Should display the dashboard title
    await expect(page.getByText('Shared Dashboard')).toBeVisible({ timeout: 10_000 });

    // Should show the "Shared" badge
    await expect(page.getByText('Shared').first()).toBeVisible();
  });

  test('invalid share token shows error', async ({ page }) => {
    await page.goto('/shared/invalid-token-123');

    // Should show error message
    await expect(
      page.getByText(/unable to load|not found|error|expired/i).first()
    ).toBeVisible({ timeout: 10_000 });
  });

  test('revoke share token via API', async ({ request }) => {
    // Create a fresh share token
    const createRes = await request.post(`/api/dashboards/${dashboardId}/share`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {},
    });
    const { token: newShareToken } = await createRes.json();

    // Revoke it
    const revokeRes = await request.delete(`/api/dashboards/${dashboardId}/share`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(revokeRes.ok()).toBeTruthy();

    // Trying to access should fail
    const accessRes = await request.get(`/api/share/${newShareToken}`);
    expect(accessRes.ok()).toBeFalsy();
  });
});
