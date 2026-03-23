import { test, expect } from '@playwright/test';
import {
  registerUser,
  authenticateInBrowser,
  deleteDataSource,
} from './helpers';

test.describe('Data Sources', () => {
  let token: string;
  let user: { id: string; email: string; name: string };
  const createdDataSourceIds: string[] = [];

  test.beforeAll(async ({ request }) => {
    const reg = await registerUser(request);
    token = reg.token;
    user = reg.user;
  });

  test.afterAll(async ({ request }) => {
    for (const id of createdDataSourceIds) {
      await deleteDataSource(request, token, id).catch(() => {});
    }
  });

  test('display data sources page', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/data-sources');

    await expect(page.getByRole('heading', { name: 'Data Sources' })).toBeVisible({
      timeout: 10_000,
    });
  });

  test('create a manual data source', async ({ page }) => {
    await authenticateInBrowser(page, token, user);
    await page.goto('/data-sources');

    await expect(page.getByRole('heading', { name: 'Data Sources' })).toBeVisible({
      timeout: 10_000,
    });

    // Click new data source button
    await page.getByRole('button', { name: /new data source/i }).click();

    // Fill in the form
    await page.getByPlaceholder(/sales data/i).fill('E2E Manual Source');

    // Select Manual Entry type
    const manualBtn = page.getByRole('button', { name: /manual/i });
    if (await manualBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await manualBtn.click();
    }

    // Fill in sample data JSON
    const textarea = page.locator('textarea');
    if (await textarea.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await textarea.fill(JSON.stringify([
        { month: 'Jan', sales: 100 },
        { month: 'Feb', sales: 200 },
      ]));
    }

    // Submit
    await page.getByRole('button', { name: 'Create' }).click();

    // Should show the new data source
    await expect(page.getByText('E2E Manual Source')).toBeVisible({ timeout: 10_000 });

    // Track for cleanup via API
    const res = await page.request.get('/api/data-sources', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const sources = await res.json();
    if (Array.isArray(sources)) {
      for (const s of sources) {
        if (s.name === 'E2E Manual Source') {
          createdDataSourceIds.push(s.id);
        }
      }
    }
  });

  test('create data source via API and see it in UI', async ({ page, request }) => {
    const res = await request.post('/api/data-sources', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        name: 'API Created Source',
        type: 'manual',
        sample_data: [
          { name: 'A', value: 10 },
          { name: 'B', value: 20 },
        ],
      },
    });
    const ds = await res.json();
    createdDataSourceIds.push(ds.id);

    await authenticateInBrowser(page, token, user);
    await page.goto('/data-sources');

    await expect(page.getByText('API Created Source')).toBeVisible({ timeout: 10_000 });
  });

  test('delete a data source', async ({ page, request }) => {
    // Create via API
    const res = await request.post('/api/data-sources', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        name: 'Delete Me Source',
        type: 'manual',
        sample_data: [{ x: 1 }],
      },
    });
    const ds = await res.json();

    await authenticateInBrowser(page, token, user);
    await page.goto('/data-sources');

    await expect(page.getByText('Delete Me Source')).toBeVisible({ timeout: 10_000 });

    // Find and click delete button near the data source
    const card = page.locator('text=Delete Me Source').locator('..');
    const deleteBtn = card.getByRole('button', { name: /delete/i }).first();
    if (await deleteBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await deleteBtn.click();
    } else {
      // Try broader search
      const anyDelete = page.getByRole('button', { name: /delete/i });
      await anyDelete.last().click();
    }

    await expect(page.getByText('Delete Me Source')).not.toBeVisible({ timeout: 10_000 });
  });

  test('upload CSV to a data source via API', async ({ request }) => {
    // Create a CSV data source
    const createRes = await request.post('/api/data-sources', {
      headers: { Authorization: `Bearer ${token}` },
      data: { name: 'CSV Source', type: 'csv_upload' },
    });
    const ds = await createRes.json();
    createdDataSourceIds.push(ds.id);

    // Upload a CSV file
    const csvContent = 'name,value\nAlpha,100\nBeta,200\nGamma,300';
    const uploadRes = await request.post(`/api/data-sources/${ds.id}/upload`, {
      headers: { Authorization: `Bearer ${token}` },
      multipart: {
        file: {
          name: 'test.csv',
          mimeType: 'text/csv',
          buffer: Buffer.from(csvContent),
        },
      },
    });

    expect(uploadRes.ok()).toBeTruthy();
    const uploadResult = await uploadRes.json();
    expect(uploadResult.rows_count ?? uploadResult.row_count ?? Object.keys(uploadResult).length).toBeGreaterThan(0);
  });
});
