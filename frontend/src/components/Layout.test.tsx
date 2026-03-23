import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Layout from './Layout'

// Mock Navigation component
vi.mock('./Navigation', () => ({
  default: () => <nav data-testid="navigation">Nav</nav>,
}))

describe('Layout', () => {
  it('renders navigation and footer', () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>
    )
    expect(screen.getByTestId('navigation')).toBeInTheDocument()
    expect(screen.getByText(/InsightDash/)).toBeInTheDocument()
    expect(screen.getByText(/AgentCIPHR/)).toBeInTheDocument()
  })

  it('displays current year in footer', () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>
    )
    const currentYear = new Date().getFullYear().toString()
    expect(screen.getByText(new RegExp(currentYear))).toBeInTheDocument()
  })
})
