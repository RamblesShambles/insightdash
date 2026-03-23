import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import WidgetRenderer from './WidgetRenderer'

// Mock recharts to avoid canvas/SVG rendering issues in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Line: () => null,
  Bar: () => null,
  Pie: () => null,
  Cell: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  Legend: () => null,
  CartesianGrid: () => null,
  Funnel: () => null,
  FunnelChart: ({ children }: any) => <div data-testid="funnel-chart">{children}</div>,
  LabelList: () => null,
}))

describe('WidgetRenderer', () => {
  it('renders unknown widget type gracefully', () => {
    render(<WidgetRenderer type={'unknown_type' as any} config={{}} />)
    expect(screen.getByText('Unknown widget type')).toBeInTheDocument()
  })

  it('renders line_chart widget', () => {
    const { container } = render(
      <WidgetRenderer
        type="line_chart"
        config={{ title: 'Revenue Trend' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })

  it('renders bar_chart widget', () => {
    const { container } = render(
      <WidgetRenderer
        type="bar_chart"
        config={{ title: 'Sales by Category' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })

  it('renders pie_chart widget', () => {
    const { container } = render(
      <WidgetRenderer
        type="pie_chart"
        config={{ title: 'Distribution' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })

  it('renders kpi_card widget', () => {
    const { container } = render(
      <WidgetRenderer
        type="kpi_card"
        config={{ metric: 12847, metricLabel: 'Total Users' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })

  it('renders data_table widget', () => {
    const { container } = render(
      <WidgetRenderer
        type="data_table"
        config={{ title: 'Campaign Data' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })

  it('renders funnel_chart widget', () => {
    const { container } = render(
      <WidgetRenderer
        type="funnel_chart"
        config={{ title: 'Sales Funnel' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })

  it('kpi_card handles string metric', () => {
    const { container } = render(
      <WidgetRenderer
        type="kpi_card"
        config={{ metric: '1,234' }}
      />
    )
    expect(container.innerHTML).toBeTruthy()
  })
})
