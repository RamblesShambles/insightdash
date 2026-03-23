/**
 * Integration tests: AuthContext + API client interaction.
 * Verifies the auth flow (login/register/logout) works end-to-end
 * through the context provider, updating state and localStorage.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from '../../contexts/AuthContext'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

function jsonResponse(data: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  })
}

function TestAuthConsumer() {
  const { user, isAuthenticated, isLoading, login, register, logout } = useAuth()

  return (
    <div>
      <div data-testid="loading">{String(isLoading)}</div>
      <div data-testid="authenticated">{String(isAuthenticated)}</div>
      <div data-testid="user-name">{user?.name ?? 'none'}</div>
      <button
        data-testid="login-btn"
        onClick={() => login({ email: 'test@example.com', password: 'pass' })}
      >
        Login
      </button>
      <button
        data-testid="register-btn"
        onClick={() => register({ email: 'new@example.com', name: 'New User', password: 'pass' })}
      >
        Register
      </button>
      <button data-testid="logout-btn" onClick={() => logout()}>
        Logout
      </button>
    </div>
  )
}

describe('Auth flow integration', () => {
  beforeEach(() => {
    localStorage.clear()
    mockFetch.mockReset()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('starts unauthenticated with no stored token', async () => {
    render(
      <AuthProvider>
        <TestAuthConsumer />
      </AuthProvider>
    )

    // Wait for initial loading to finish
    await vi.waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('false')
    })

    expect(screen.getByTestId('authenticated').textContent).toBe('false')
    expect(screen.getByTestId('user-name').textContent).toBe('none')
  })

  it('restores user from localStorage on mount', async () => {
    localStorage.setItem('auth_token', 'stored-token')
    localStorage.setItem('auth_user', JSON.stringify({ id: '1', email: 'test@example.com', name: 'Stored User', created_at: '' }))

    render(
      <AuthProvider>
        <TestAuthConsumer />
      </AuthProvider>
    )

    await vi.waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('false')
    })

    expect(screen.getByTestId('authenticated').textContent).toBe('true')
    expect(screen.getByTestId('user-name').textContent).toBe('Stored User')
  })

  it('login flow: calls API, stores token, updates context', async () => {
    const authResponse = {
      access_token: 'jwt-123',
      token_type: 'bearer',
      user: { id: '1', email: 'test@example.com', name: 'Test User', created_at: '2026-01-01' },
    }
    mockFetch.mockReturnValue(jsonResponse(authResponse))

    render(
      <AuthProvider>
        <TestAuthConsumer />
      </AuthProvider>
    )

    await vi.waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('false')
    })

    await act(async () => {
      screen.getByTestId('login-btn').click()
    })

    expect(screen.getByTestId('authenticated').textContent).toBe('true')
    expect(screen.getByTestId('user-name').textContent).toBe('Test User')
    expect(localStorage.getItem('auth_token')).toBe('jwt-123')
    expect(JSON.parse(localStorage.getItem('auth_user')!).name).toBe('Test User')
  })

  it('register flow: calls API, stores token, updates context', async () => {
    const authResponse = {
      access_token: 'jwt-456',
      token_type: 'bearer',
      user: { id: '2', email: 'new@example.com', name: 'New User', created_at: '2026-01-01' },
    }
    mockFetch.mockReturnValue(jsonResponse(authResponse))

    render(
      <AuthProvider>
        <TestAuthConsumer />
      </AuthProvider>
    )

    await vi.waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('false')
    })

    await act(async () => {
      screen.getByTestId('register-btn').click()
    })

    expect(screen.getByTestId('authenticated').textContent).toBe('true')
    expect(screen.getByTestId('user-name').textContent).toBe('New User')
    expect(localStorage.getItem('auth_token')).toBe('jwt-456')
  })

  it('logout flow: clears token and user from state and localStorage', async () => {
    localStorage.setItem('auth_token', 'old-token')
    localStorage.setItem('auth_user', JSON.stringify({ id: '1', email: 'a@b.com', name: 'Logged In', created_at: '' }))
    mockFetch.mockReturnValue(jsonResponse({ detail: 'ok' }))

    render(
      <AuthProvider>
        <TestAuthConsumer />
      </AuthProvider>
    )

    await vi.waitFor(() => {
      expect(screen.getByTestId('authenticated').textContent).toBe('true')
    })

    await act(async () => {
      screen.getByTestId('logout-btn').click()
    })

    expect(screen.getByTestId('authenticated').textContent).toBe('false')
    expect(screen.getByTestId('user-name').textContent).toBe('none')
    expect(localStorage.getItem('auth_token')).toBeNull()
    expect(localStorage.getItem('auth_user')).toBeNull()
  })

  it('logout succeeds even if server call fails', async () => {
    localStorage.setItem('auth_token', 'token')
    localStorage.setItem('auth_user', JSON.stringify({ id: '1', email: 'a@b.com', name: 'User', created_at: '' }))
    mockFetch.mockReturnValue(Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) }))

    render(
      <AuthProvider>
        <TestAuthConsumer />
      </AuthProvider>
    )

    await vi.waitFor(() => {
      expect(screen.getByTestId('authenticated').textContent).toBe('true')
    })

    await act(async () => {
      screen.getByTestId('logout-btn').click()
    })

    expect(screen.getByTestId('authenticated').textContent).toBe('false')
    expect(localStorage.getItem('auth_token')).toBeNull()
  })
})
