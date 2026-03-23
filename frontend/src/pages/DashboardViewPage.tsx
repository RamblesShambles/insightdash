import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { apiClient } from '../api/client'
import type { Dashboard, Widget } from '../types'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

type DateRange = '7d' | '30d' | '90d' | 'custom'

const DATE_RANGE_OPTIONS: { value: DateRange; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'custom', label: 'Custom range' },
]

const REFRESH_INTERVALS = [
  { value: 0, label: 'Off' },
  { value: 10, label: '10s' },
  { value: 30, label: '30s' },
  { value: 60, label: '1m' },
  { value: 300, label: '5m' },
]

const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

const SEED_WIDGETS: Widget[] = [
  {
    id: 'w1',
    dashboard_id: 'seed-1',
    type: 'kpi_card',
    config: {
      title: 'Total Revenue',
      value: '$124,500',
      trend: 12.5,
      trendDirection: 'up',
    },
    position: { x: 0, y: 0, w: 4, h: 2 },
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'w2',
    dashboard_id: 'seed-1',
    type: 'kpi_card',
    config: {
      title: 'Active Users',
      value: '3,842',
      trend: 8.3,
      trendDirection: 'up',
    },
    position: { x: 4, y: 0, w: 4, h: 2 },
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'w3',
    dashboard_id: 'seed-1',
    type: 'kpi_card',
    config: {
      title: 'Bounce Rate',
      value: '24.8%',
      trend: -3.2,
      trendDirection: 'down',
    },
    position: { x: 8, y: 0, w: 4, h: 2 },
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'w4',
    dashboard_id: 'seed-1',
    type: 'line_chart',
    config: {
      title: 'Revenue Over Time',
      data: [
        { name: 'Mon', value: 4200 },
        { name: 'Tue', value: 3800 },
        { name: 'Wed', value: 5100 },
        { name: 'Thu', value: 4600 },
        { name: 'Fri', value: 5400 },
        { name: 'Sat', value: 3200 },
        { name: 'Sun', value: 4800 },
      ],
      dataKey: 'value',
      xKey: 'name',
    },
    position: { x: 0, y: 2, w: 8, h: 4 },
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'w5',
    dashboard_id: 'seed-1',
    type: 'pie_chart',
    config: {
      title: 'Traffic Sources',
      data: [
        { name: 'Organic', value: 42 },
        { name: 'Direct', value: 28 },
        { name: 'Social', value: 18 },
        { name: 'Referral', value: 12 },
      ],
    },
    position: { x: 8, y: 2, w: 4, h: 4 },
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'w6',
    dashboard_id: 'seed-1',
    type: 'bar_chart',
    config: {
      title: 'Sales by Category',
      data: [
        { name: 'Electronics', value: 4500 },
        { name: 'Clothing', value: 3200 },
        { name: 'Food', value: 2800 },
        { name: 'Books', value: 1900 },
        { name: 'Sports', value: 2400 },
      ],
      dataKey: 'value',
      xKey: 'name',
    },
    position: { x: 0, y: 6, w: 6, h: 4 },
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'w7',
    dashboard_id: 'seed-1',
    type: 'data_table',
    config: {
      title: 'Top Pages',
      columns: ['Page', 'Views', 'Bounce Rate'],
      rows: [
        ['/home', '12,450', '22%'],
        ['/products', '8,320', '31%'],
        ['/pricing', '5,100', '18%'],
        ['/blog', '4,200', '42%'],
        ['/about', '2,800', '28%'],
      ],
    },
    position: { x: 6, y: 6, w: 6, h: 4 },
    created_at: '2026-02-15T10:00:00Z',
  },
]

const SEED_DASHBOARD: Dashboard = {
  id: 'seed-1',
  user_id: 'demo',
  title: 'Sales Overview',
  layout: {},
  created_at: '2026-02-15T10:00:00Z',
  updated_at: '2026-03-01T14:30:00Z',
}

function KpiCard({ config }: { config: Record<string, unknown> }) {
  const trend = config.trend as number
  const isUp = (config.trendDirection as string) === 'up'
  return (
    <div className="h-full flex flex-col justify-center">
      <p className="text-sm text-gray-500 font-medium">{config.title as string}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{config.value as string}</p>
      <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${isUp ? 'text-green-600' : 'text-red-600'}`}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={isUp ? 'M5 10l7-7m0 0l7 7m-7-7v18' : 'M19 14l-7 7m0 0l-7-7m7 7V3'}
          />
        </svg>
        {Math.abs(trend)}%
      </div>
    </div>
  )
}

function LineChartWidget({ config }: { config: Record<string, unknown> }) {
  const data = config.data as Array<Record<string, unknown>>
  const dataKey = (config.dataKey as string) || 'value'
  const xKey = (config.xKey as string) || 'name'
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#9CA3AF" />
        <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
        <Tooltip />
        <Line type="monotone" dataKey={dataKey} stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

function BarChartWidget({ config }: { config: Record<string, unknown> }) {
  const data = config.data as Array<Record<string, unknown>>
  const dataKey = (config.dataKey as string) || 'value'
  const xKey = (config.xKey as string) || 'name'
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="#9CA3AF" />
        <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
        <Tooltip />
        <Bar dataKey={dataKey} fill="#3B82F6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function PieChartWidget({ config }: { config: Record<string, unknown> }) {
  const data = config.data as Array<{ name: string; value: number }>
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius="70%"
          dataKey="value"
          label
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

function DataTableWidget({ config }: { config: Record<string, unknown> }) {
  const columns = config.columns as string[]
  const rows = config.rows as string[][]
  const [sortCol, setSortCol] = useState<number | null>(null)
  const [sortAsc, setSortAsc] = useState(true)

  const handleSort = (colIdx: number) => {
    if (sortCol === colIdx) {
      setSortAsc(!sortAsc)
    } else {
      setSortCol(colIdx)
      setSortAsc(true)
    }
  }

  const sortedRows = sortCol !== null
    ? [...rows].sort((a, b) => {
        const valA = a[sortCol]
        const valB = b[sortCol]
        const cmp = valA.localeCompare(valB, undefined, { numeric: true })
        return sortAsc ? cmp : -cmp
      })
    : rows

  return (
    <div className="overflow-auto h-full">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            {columns.map((col, i) => (
              <th
                key={col}
                onClick={() => handleSort(i)}
                className="text-left py-2 px-3 font-medium text-gray-600 cursor-pointer hover:text-gray-900 select-none"
              >
                {col}
                {sortCol === i && (
                  <span className="ml-1">{sortAsc ? '\u2191' : '\u2193'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row, i) => (
            <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
              {row.map((cell, j) => (
                <td key={j} className="py-2 px-3 text-gray-800">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function WidgetRenderer({ widget }: { widget: Widget }) {
  const renderContent = () => {
    switch (widget.type) {
      case 'kpi_card':
        return <KpiCard config={widget.config} />
      case 'line_chart':
        return <LineChartWidget config={widget.config} />
      case 'bar_chart':
        return <BarChartWidget config={widget.config} />
      case 'pie_chart':
        return <PieChartWidget config={widget.config} />
      case 'data_table':
        return <DataTableWidget config={widget.config} />
      case 'funnel_chart':
        return (
          <div className="h-full flex items-center justify-center text-gray-400">
            Funnel chart widget
          </div>
        )
      default:
        return (
          <div className="h-full flex items-center justify-center text-gray-400">
            Unknown widget type
          </div>
        )
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 h-full flex flex-col">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        {(widget.config.title as string) || widget.type}
      </h3>
      <div className="flex-1 min-h-0">{renderContent()}</div>
    </div>
  )
}

export default function DashboardViewPage() {
  const { id } = useParams<{ id: string }>()
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [widgets, setWidgets] = useState<Widget[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange>('30d')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())
  const containerRef = useRef<HTMLDivElement>(null)
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const [dashData, widgetData] = await Promise.all([
        apiClient.get<Dashboard>(`/dashboards/${id}`),
        apiClient.get<Widget[]>(`/dashboards/${id}/widgets`),
      ])
      setDashboard(dashData)
      setWidgets(widgetData.length > 0 ? widgetData : SEED_WIDGETS)
    } catch {
      setDashboard(SEED_DASHBOARD)
      setWidgets(SEED_WIDGETS)
    } finally {
      setLoading(false)
      setLastRefresh(new Date())
    }
  }, [id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Auto-refresh
  useEffect(() => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current)
      refreshIntervalRef.current = null
    }
    if (autoRefresh > 0) {
      refreshIntervalRef.current = setInterval(() => {
        fetchData()
      }, autoRefresh * 1000)
    }
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current)
      }
    }
  }, [autoRefresh, fetchData])

  // Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handler)
    return () => document.removeEventListener('fullscreenchange', handler)
  }, [])

  const dateRangeLabel = DATE_RANGE_OPTIONS.find((o) => o.value === dateRange)?.label || 'Select range'

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!dashboard) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Dashboard not found</h2>
        <p className="text-gray-500 mb-6">The dashboard you're looking for doesn't exist.</p>
        <Link to="/dashboards" className="text-primary-500 hover:underline font-medium">
          Back to Dashboards
        </Link>
      </div>
    )
  }

  return (
    <div ref={containerRef} className={`${isFullscreen ? 'bg-gray-50 p-6 overflow-auto' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboards"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Back to dashboards"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{dashboard.title}</h1>
              <p className="text-xs text-gray-400 mt-0.5">
                Last refreshed {lastRefresh.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Date Range Picker */}
            <div className="relative">
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-gray-700">{dateRangeLabel}</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showDatePicker && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 w-72 p-3">
                  <div className="space-y-1">
                    {DATE_RANGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setDateRange(opt.value)
                          if (opt.value !== 'custom') setShowDatePicker(false)
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          dateRange === opt.value
                            ? 'bg-primary-50 text-primary-600 font-medium'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {dateRange === 'custom' && (
                    <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Start date</label>
                        <input
                          type="date"
                          value={customStart}
                          onChange={(e) => setCustomStart(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">End date</label>
                        <input
                          type="date"
                          value={customEnd}
                          onChange={(e) => setCustomEnd(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                        />
                      </div>
                      <button
                        onClick={() => setShowDatePicker(false)}
                        className="w-full bg-primary-500 text-white text-sm font-medium py-1.5 rounded-lg hover:bg-primary-600 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Auto-Refresh Toggle */}
            <div className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <select
                value={autoRefresh}
                onChange={(e) => setAutoRefresh(Number(e.target.value))}
                className="bg-transparent text-gray-700 text-sm outline-none cursor-pointer"
              >
                {REFRESH_INTERVALS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value === 0 ? 'Auto-refresh' : `Every ${opt.label}`}
                  </option>
                ))}
              </select>
              {autoRefresh > 0 && (
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              )}
            </div>

            {/* Manual Refresh */}
            <button
              onClick={fetchData}
              className="p-2 text-gray-500 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors border border-gray-300"
              title="Refresh now"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="p-2 text-gray-500 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors border border-gray-300"
              title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
              )}
            </button>

            {/* Edit Button */}
            <Link
              to={`/editor/${dashboard.id}`}
              className="inline-flex items-center gap-2 bg-primary-500 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </Link>
          </div>
        </div>

        {/* Widget Grid */}
        {widgets.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zm10 0a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No widgets yet</h3>
            <p className="text-gray-500 mb-6">Open the editor to add widgets to this dashboard.</p>
            <Link
              to={`/editor/${dashboard.id}`}
              className="inline-flex items-center gap-2 bg-primary-500 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-primary-600 transition-colors"
            >
              Open Editor
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-4 auto-rows-[80px]">
            {widgets.map((widget) => (
              <div
                key={widget.id}
                className="min-h-0"
                style={{
                  gridColumn: `span ${widget.position.w}`,
                  gridRow: `span ${widget.position.h}`,
                }}
              >
                <WidgetRenderer widget={widget} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Click outside to close date picker */}
      {showDatePicker && (
        <div className="fixed inset-0 z-10" onClick={() => setShowDatePicker(false)} />
      )}
    </div>
  )
}
