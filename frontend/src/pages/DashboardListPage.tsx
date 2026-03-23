import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import type { Dashboard } from '../types'

const SEED_DASHBOARDS: Dashboard[] = [
  {
    id: 'seed-1',
    user_id: 'demo',
    title: 'Sales Overview',
    layout: {},
    created_at: '2026-02-15T10:00:00Z',
    updated_at: '2026-03-01T14:30:00Z',
  },
  {
    id: 'seed-2',
    user_id: 'demo',
    title: 'Marketing Analytics',
    layout: {},
    created_at: '2026-02-20T09:00:00Z',
    updated_at: '2026-02-28T11:00:00Z',
  },
  {
    id: 'seed-3',
    user_id: 'demo',
    title: 'Product Metrics',
    layout: {},
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-02-25T16:45:00Z',
  },
  {
    id: 'seed-4',
    user_id: 'demo',
    title: 'Customer Support KPIs',
    layout: {},
    created_at: '2026-02-01T12:00:00Z',
    updated_at: '2026-03-02T09:15:00Z',
  },
  {
    id: 'seed-5',
    user_id: 'demo',
    title: 'Revenue Dashboard',
    layout: {},
    created_at: '2026-01-25T14:00:00Z',
    updated_at: '2026-02-27T10:30:00Z',
  },
  {
    id: 'seed-6',
    user_id: 'demo',
    title: 'User Engagement',
    layout: {},
    created_at: '2026-02-10T16:00:00Z',
    updated_at: '2026-03-03T13:00:00Z',
  },
]

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function DashboardListPage() {
  const navigate = useNavigate()
  const [dashboards, setDashboards] = useState<Dashboard[]>(SEED_DASHBOARDS)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const fetchDashboards = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiClient.get<Dashboard[]>('/dashboards')
      setDashboards(data.length > 0 ? data : SEED_DASHBOARDS)
    } catch {
      setDashboards(SEED_DASHBOARDS)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboards()
  }, [fetchDashboards])

  const filtered = dashboards.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async () => {
    try {
      const newDash = await apiClient.post<Dashboard>('/dashboards', {
        title: 'Untitled Dashboard',
        layout: {},
      })
      navigate(`/editor/${newDash.id}`)
    } catch {
      const tempId = `temp-${Date.now()}`
      const newDash: Dashboard = {
        id: tempId,
        user_id: 'demo',
        title: 'Untitled Dashboard',
        layout: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setDashboards((prev) => [newDash, ...prev])
    }
  }

  const handleDuplicate = async (dashboard: Dashboard) => {
    try {
      const dup = await apiClient.post<Dashboard>('/dashboards', {
        title: `${dashboard.title} (Copy)`,
        layout: dashboard.layout,
      })
      setDashboards((prev) => [dup, ...prev])
    } catch {
      const tempId = `temp-${Date.now()}`
      const dup: Dashboard = {
        ...dashboard,
        id: tempId,
        title: `${dashboard.title} (Copy)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setDashboards((prev) => [dup, ...prev])
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/dashboards/${id}`)
    } catch {
      // proceed with local removal
    }
    setDashboards((prev) => prev.filter((d) => d.id !== id))
    setDeleteConfirm(null)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Dashboards</h1>
          <p className="text-sm text-gray-500 mt-1">
            {filtered.length} dashboard{filtered.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-2 bg-primary-500 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-primary-600 transition-colors shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Dashboard
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          placeholder="Search dashboards..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-16">
          <svg
            className="w-16 h-16 text-gray-300 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No dashboards found</h3>
          <p className="text-gray-500 mb-6">
            {search ? 'Try a different search term.' : 'Create your first dashboard to get started.'}
          </p>
          {!search && (
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 bg-primary-500 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-primary-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Dashboard
            </button>
          )}
        </div>
      )}

      {/* Dashboard Grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dashboard) => (
            <div
              key={dashboard.id}
              className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow group"
            >
              {/* Card Preview Area */}
              <Link to={`/dashboards/${dashboard.id}`} className="block p-6 pb-4">
                <div className="h-32 bg-gradient-to-br from-primary-50 to-blue-50 rounded-lg mb-4 flex items-center justify-center">
                  <svg
                    className="w-10 h-10 text-primary-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 truncate">{dashboard.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Updated {formatDate(dashboard.updated_at)}
                </p>
              </Link>

              {/* Card Actions */}
              <div className="border-t border-gray-100 px-6 py-3 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Created {formatDate(dashboard.created_at)}
                </span>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/editor/${dashboard.id}`}
                    className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-md transition-colors"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </Link>
                  <button
                    onClick={() => handleDuplicate(dashboard)}
                    className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-md transition-colors"
                    title="Duplicate"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  {deleteConfirm === dashboard.id ? (
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        onClick={() => handleDelete(dashboard.id)}
                        className="text-xs text-white bg-red-500 hover:bg-red-600 px-2 py-1 rounded transition-colors"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(dashboard.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
