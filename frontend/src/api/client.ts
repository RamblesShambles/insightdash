const API_BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }
  return response.json();
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export const shareApi = {
  create: (dashboardId: string, expiresInDays?: number) =>
    apiClient.post<{
      id: string;
      dashboard_id: string;
      token: string;
      share_url: string;
      expires_at: string | null;
      created_at: string;
    }>(`/dashboards/${dashboardId}/share`, expiresInDays != null ? { expires_in_days: expiresInDays } : undefined),

  revoke: (dashboardId: string) =>
    apiClient.delete(`/dashboards/${dashboardId}/share`),

  getShared: (token: string) =>
    fetch(`${API_BASE}/share/${token}`).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Failed to load' }));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      return res.json();
    }),
};

export const dataSourceApi = {
  list: () => apiClient.get<unknown[]>('/data-sources'),
  create: (data: { name: string; type: string; config?: Record<string, unknown>; sample_data?: unknown[] }) =>
    apiClient.post('/data-sources', data),
  get: (id: string) => apiClient.get(`/data-sources/${id}`),
  update: (id: string, data: Record<string, unknown>) =>
    apiClient.put(`/data-sources/${id}`, data),
  delete: (id: string) => apiClient.delete(`/data-sources/${id}`),
  uploadCsv: async (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('auth_token');
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/data-sources/${id}/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }
    return res.json();
  },
};

export function downloadDashboardPdf(dashboardId: string) {
  const token = localStorage.getItem('auth_token');
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return fetch(`${API_BASE}/dashboards/${dashboardId}/export`, { headers })
    .then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Export failed' }));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      return res.blob();
    })
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard_${dashboardId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
}
