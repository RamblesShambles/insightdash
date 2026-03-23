import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient } from './client'

describe('apiClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('apiClient has get, post, put, delete methods', () => {
    expect(typeof apiClient.get).toBe('function')
    expect(typeof apiClient.post).toBe('function')
    expect(typeof apiClient.put).toBe('function')
    expect(typeof apiClient.delete).toBe('function')
  })

  it('get sends GET request with auth header', async () => {
    localStorage.setItem('auth_token', 'test-token')

    const mockResponse = { items: [] }
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    })

    const result = await apiClient.get('/dashboards')
    expect(result).toEqual(mockResponse)
    expect(fetch).toHaveBeenCalledWith('/api/dashboards', expect.objectContaining({
      headers: expect.objectContaining({
        Authorization: 'Bearer test-token',
      }),
    }))
  })

  it('post sends POST request with body', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: '123' }),
    })

    const result = await apiClient.post('/dashboards', { title: 'Test' })
    expect(result).toEqual({ id: '123' })
    expect(fetch).toHaveBeenCalledWith('/api/dashboards', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ title: 'Test' }),
    }))
  })

  it('throws on non-ok response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: () => Promise.resolve({ detail: 'Not found' }),
    })

    await expect(apiClient.get('/missing')).rejects.toThrow('Not found')
  })

  it('throws generic error when response body is not JSON', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error('parse error')),
    })

    await expect(apiClient.get('/error')).rejects.toThrow('Request failed')
  })

  it('works without auth token', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true }),
    })

    await apiClient.get('/health')
    const calledHeaders = (fetch as any).mock.calls[0][1].headers
    expect(calledHeaders.Authorization).toBeUndefined()
  })
})
