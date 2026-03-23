import { type Page, type APIRequestContext } from '@playwright/test';

const API_BASE = '/api';

/** Generate a unique email for test isolation */
export function testEmail(): string {
  return `e2e_${Date.now()}_${Math.random().toString(36).slice(2, 8)}@test.com`;
}

/** Register a user via API and return credentials + token */
export async function registerUser(
  request: APIRequestContext,
  overrides?: { email?: string; name?: string; password?: string }
) {
  const email = overrides?.email ?? testEmail();
  const name = overrides?.name ?? 'E2E Test User';
  const password = overrides?.password ?? 'TestPass123!';

  const res = await request.post(`${API_BASE}/auth/register`, {
    data: { email, name, password },
  });
  const body = await res.json();
  return { email, name, password, token: body.access_token, user: body.user };
}

/** Log in via API and return token */
export async function loginUser(
  request: APIRequestContext,
  email: string,
  password: string
) {
  const res = await request.post(`${API_BASE}/auth/login`, {
    data: { email, password },
  });
  const body = await res.json();
  return { token: body.access_token, user: body.user };
}

/** Set auth token in browser localStorage so pages are authenticated */
export async function authenticateInBrowser(page: Page, token: string, user: { id: string; email: string; name: string }) {
  await page.goto('/');
  await page.evaluate(
    ({ token, user }) => {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
    },
    { token, user }
  );
}

/** Create a dashboard via API */
export async function createDashboard(
  request: APIRequestContext,
  token: string,
  title = 'E2E Test Dashboard'
) {
  const res = await request.post(`${API_BASE}/dashboards`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { title, layout: { columns: 12, row_height: 80 } },
  });
  return res.json();
}

/** Create a widget via API */
export async function createWidget(
  request: APIRequestContext,
  token: string,
  dashboardId: string,
  type = 'bar_chart'
) {
  const res = await request.post(`${API_BASE}/dashboards/${dashboardId}/widgets`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      type,
      config: { title: `E2E ${type}` },
      position: { x: 0, y: 0, w: 6, h: 4 },
    },
  });
  return res.json();
}

/** Delete a dashboard via API (cleanup) */
export async function deleteDashboard(
  request: APIRequestContext,
  token: string,
  dashboardId: string
) {
  await request.delete(`${API_BASE}/dashboards/${dashboardId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/** Create a data source via API */
export async function createDataSource(
  request: APIRequestContext,
  token: string,
  name = 'E2E Data Source'
) {
  const res = await request.post(`${API_BASE}/data-sources`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      name,
      type: 'manual',
      sample_data: [
        { month: 'Jan', value: 100 },
        { month: 'Feb', value: 200 },
        { month: 'Mar', value: 150 },
      ],
    },
  });
  return res.json();
}

/** Delete a data source via API (cleanup) */
export async function deleteDataSource(
  request: APIRequestContext,
  token: string,
  id: string
) {
  await request.delete(`${API_BASE}/data-sources/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
