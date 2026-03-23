/**
 * Integration tests for the API client module.
 * Verifies that apiClient, shareApi, and dataSourceApi correctly construct
 * requests and handle responses via mocked fetch.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock fetch globally before importing the module
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

// Must import after stubbing fetch
const { apiClient, shareApi, dataSourceApi } = await import('../../api/client')

function jsonResponse(data: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  })
}

describe('apiClient integration with fetch', () => {
  beforeEach(() => {
    localStorage.clear()
    mockFetch.mockReset()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('GET request sends auth header when token exists', async () => {
    localStorage.setItem('auth_token', 'test-jwt-token')
    mockFetch.mockReturnValue(jsonResponse({ items: [] }))

    await apiClient.get('/dashboards')

    expect(mockFetch).toHaveBeenCalledOnce()
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/dashboards')
    expect(options.headers['Authorization']).toBe('Bearer test-jwt-token')
  })

  it('GET request omits auth header when no token', async () => {
    mockFetch.mockReturnValue(jsonResponse({ items: [] }))

    await apiClient.get('/dashboards')

    const [, options] = mockFetch.mock.calls[0]
    expect(options.headers['Authorization']).toBeUndefined()
  })

  it('POST request sends JSON body', async () => {
    localStorage.setItem('auth_token', 'tok')
    const dashboard = { id: '1', title: 'New Dash' }
    mockFetch.mockReturnValue(jsonResponse(dashboard))

    const result = await apiClient.post('/dashboards', { title: 'New Dash', layout: {} })

    expect(result).toEqual(dashboard)
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/dashboards')
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({ title: 'New Dash', layout: {} })
  })

  it('PUT request sends method and body', async () => {
    mockFetch.mockReturnValue(jsonResponse({ id: '1', title: 'Updated' }))

    await apiClient.put('/dashboards/1', { title: 'Updated' })

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/dashboards/1')
    expect(options.method).toBe('PUT')
  })

  it('DELETE request sends correct method', async () => {
    mockFetch.mockReturnValue(jsonResponse({ detail: 'deleted' }))

    await apiClient.delete('/dashboards/1')

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/dashboards/1')
    expect(options.method).toBe('DELETE')
  })

  it('throws on non-ok response with error detail', async () => {
    mockFetch.mockReturnValue(
      Promise.resolve({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ detail: 'Dashboard not found' }),
      })
    )

    await expect(apiClient.get('/dashboards/nonexistent')).rejects.toThrow('Dashboard not found')
  })

  it('throws generic error when response has no detail', async () => {
    mockFetch.mockReturnValue(
      Promise.resolve({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('not json')),
      })
    )

    await expect(apiClient.get('/health')).rejects.toThrow('Request failed')
  })
})

describe('shareApi integration', () => {
  beforeEach(() => {
    localStorage.clear()
    mockFetch.mockReset()
  })

  it('create sends POST to correct URL with expiry', async () => {
    const shareData = { id: 's1', token: 'abc', dashboard_id: 'd1', share_url: '/shared/abc', expires_at: null, created_at: '2026-01-01' }
    mockFetch.mockReturnValue(jsonResponse(shareData))

    const result = await shareApi.create('dash-123', 7)

    expect(result.token).toBe('abc')
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/dashboards/dash-123/share')
    expect(JSON.parse(options.body)).toEqual({ expires_in_days: 7 })
  })

  it('revoke sends DELETE request', async () => {
    mockFetch.mockReturnValue(jsonResponse({ detail: 'revoked' }))

    await shareApi.revoke('dash-123')

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/dashboards/dash-123/share')
    expect(options.method).toBe('DELETE')
  })

  it('getShared fetches without auth', async () => {
    const sharedData = {
      dashboard: { id: 'd1', title: 'Test', layout: {}, created_at: '', updated_at: null },
      widgets: [],
    }
    mockFetch.mockReturnValue(
      Promise.resolve({ ok: true, json: () => Promise.resolve(sharedData) })
    )

    const result = await shareApi.getShared('share-token-abc')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/share/share-token-abc')
    expect(result.dashboard.title).toBe('Test')
  })
})

describe('dataSourceApi integration', () => {
  beforeEach(() => {
    localStorage.clear()
    mockFetch.mockReset()
  })

  it('list fetches data sources', async () => {
    mockFetch.mockReturnValue(jsonResponse([{ id: 'ds1', name: 'CSV Data' }]))

    const result = await dataSourceApi.list()

    expect(result).toHaveLength(1)
    const [url] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/data-sources')
  })

  it('create sends POST with data source payload', async () => {
    mockFetch.mockReturnValue(jsonResponse({ id: 'ds2', name: 'New Source', type: 'manual' }))

    await dataSourceApi.create({ name: 'New Source', type: 'manual' })

    const [, options] = mockFetch.mock.calls[0]
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body).name).toBe('New Source')
  })

  it('uploadCsv sends FormData', async () => {
    localStorage.setItem('auth_token', 'tok')
    mockFetch.mockReturnValue(
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: 'ds1', type: 'csv_upload', sample_data: [{ a: '1' }] }),
      })
    )

    const file = new File(['a,b\n1,2\n'], 'test.csv', { type: 'text/csv' })
    const result = await dataSourceApi.uploadCsv('ds1', file)

    expect(result.type).toBe('csv_upload')
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/data-sources/ds1/upload')
    expect(options.method).toBe('POST')
    expect(options.headers['Authorization']).toBe('Bearer tok')
    // Body should be FormData (not JSON)
    expect(options.body).toBeInstanceOf(FormData)
  })
})
