import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Widget } from '../types'
import WidgetRenderer from '../components/widgets/WidgetRenderer'

interface SharedDashboard {
  dashboard: {
    id: string
    title: string
    layout: Record<string, unknown>
    created_at: string
    updated_at: string | null
  }
  widgets: Widget[]
}

export default function SharePage() {
  const { token } = useParams()
  const [data, setData] = useState<SharedDashboard | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    fetch(`/api/share/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({ detail: 'Failed to load' }))
          throw new Error(err.detail || `HTTP ${res.status}`)
        }
        return res.json()
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64" />
          <div className="h-4 bg-gray-200 rounded w-48" />
          <div className="h-96 bg-gray-100 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-semibold text-red-700 mb-2">Unable to Load Dashboard</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const { dashboard, widgets } = data

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{dashboard.title}</h1>
          <span className="text-xs font-medium bg-primary-50 text-primary-600 px-2 py-1 rounded-full">
            Shared
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Created {new Date(dashboard.created_at).toLocaleDateString()}
          {dashboard.updated_at && ` | Updated ${new Date(dashboard.updated_at).toLocaleDateString()}`}
        </p>
      </div>

      {widgets.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 rounded-xl min-h-[400px] flex items-center justify-center text-gray-400">
          This dashboard has no widgets yet.
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-4 auto-rows-[80px]">
          {widgets.map((widget) => {
            const pos = widget.position || { x: 0, y: 0, w: 6, h: 4 }
            return (
              <div
                key={widget.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                style={{
                  gridColumn: `span ${pos.w}`,
                  gridRow: `span ${pos.h}`,
                }}
              >
                <div className="px-3 py-2 border-b border-gray-100 bg-gray-50/50">
                  <span className="text-sm font-medium text-gray-700">
                    {(widget.config as Record<string, unknown>)?.title as string || widget.type}
                  </span>
                </div>
                <div className="p-2" style={{ height: 'calc(100% - 40px)' }}>
                  <WidgetRenderer type={widget.type} config={widget.config as Record<string, unknown>} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
