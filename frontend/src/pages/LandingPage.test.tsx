import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LandingPage from './LandingPage'

describe('LandingPage', () => {
  it('renders hero section', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )
    expect(screen.getByText('Build Beautiful Dashboards')).toBeInTheDocument()
  })

  it('renders feature cards', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )
    expect(screen.getByText('Drag-and-Drop Builder')).toBeInTheDocument()
    expect(screen.getByText('Rich Chart Widgets')).toBeInTheDocument()
    expect(screen.getByText('Live Preview')).toBeInTheDocument()
    expect(screen.getByText('Pre-Built Templates')).toBeInTheDocument()
    expect(screen.getByText('Share Anywhere')).toBeInTheDocument()
  })

  it('renders CTA buttons', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )
    expect(screen.getByText('Get Started Free')).toBeInTheDocument()
    expect(screen.getByText('Sign In')).toBeInTheDocument()
    expect(screen.getByText('Create Your Free Account')).toBeInTheDocument()
  })

  it('CTA links point to correct routes', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )
    const getStarted = screen.getByText('Get Started Free')
    expect(getStarted.closest('a')).toHaveAttribute('href', '/register')

    const signIn = screen.getByText('Sign In')
    expect(signIn.closest('a')).toHaveAttribute('href', '/login')
  })
})
