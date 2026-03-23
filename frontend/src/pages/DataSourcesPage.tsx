import { useState, useEffect, useRef, type FormEvent } from 'react'
import { apiClient } from '../api/client'

interface DataSource {
  id: string
  user_id: string
  name: string
  type: 'csv_upload' | 'manual' | 'api_mock'
  config: Record<string, unknown>
  sample_data: Record<string, unknown>[]
  created_at: string
  updated_at: string | null
}

const TYPE_LABELS: Record<string, string> = {
  csv_upload: 'CSV Upload',
  manual: 'Manual Entry',
  api_mock: 'API Mock',
}

const TYPE_COLORS: Record<string, string> = {
  csv_upload: 'bg-green-50 text-green-700',
  manual: 'bg-blue-50 text-blue-700',
  api_mock: 'bg-purple-50 text-purple-700',
}

export default function DataSourcesPage() {
  const [sources, setSources] = useState<DataSource[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [createType, setCreateType] = useState<'csv_upload' | 'manual' | 'api_mock'>('manual')
  const [createName, setCreateName] = useState('')
  const [manualData, setManualData] = useState('[\n  { "name": "Item 1", "value": 100 },\n  { "name": "Item 2", "value": 200 }\n]')
  const [error, setError] = useState('')
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadSources()
  }, [])

  async function loadSources() {
    try {
      const data = await apiClient.get<DataSource[]>('/data-sources')
      setSources(data)
    } catch {
      setError('Failed to load data sources')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      let sampleData: Record<string, unknown>[] = []
      if (createType === 'manual') {
        sampleData = JSON.parse(manualData)
        if (!Array.isArray(sampleData)) throw new Error('Data must be a JSON array')
      } else if (createType === 'api_mock') {
        sampleData = generateMockData()
      }

      const newSource = await apiClient.post<DataSource>('/data-sources', {
        name: createName,
        type: createType,
        sample_data: sampleData,
        config: createType === 'api_mock' ? { endpoint: '/mock/data', refresh_interval: 60 } : {},
      })
      setSources((prev) => [newSource, ...prev])
      setShowCreate(false)
      setCreateName('')
      setManualData('[\n  { "name": "Item 1", "value": 100 },\n  { "name": "Item 2", "value": 200 }\n]')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create data source')
    }
  }

  async function handleUploadCSV(sourceId: string, file: File) {
    setUploadingId(sourceId)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`/api/data-sources/${sourceId}/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Upload failed' }))
        throw new Error(err.detail)
      }
      const updated = await res.json()
      setSources((prev) => prev.map((s) => (s.id === sourceId ? updated : s)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploadingId(null)
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiClient.delete(`/data-sources/${id}`)
      setSources((prev) => prev.filter((s) => s.id !== id))
    } catch {
      setError('Failed to delete data source')
    }
  }

  function generateMockData(): Record<string, unknown>[] {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    return months.map((month) => ({
      month,
      revenue: Math.floor(Math.random() * 10000) + 5000,
      users: Math.floor(Math.random() * 500) + 100,
      conversion: +(Math.random() * 5 + 1).toFixed(1),
    }))
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-96" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Sources</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage data sources for your dashboard widgets
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-primary-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors"
        >
          + New Data Source
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-6">
          {error}
          <button onClick={() => setError('')} className="ml-2 underline">
            Dismiss
          </button>
        </div>
      )}

      {showCreate && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Data Source</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                placeholder="e.g., Sales Data Q1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <div className="flex gap-3">
                {(['manual', 'csv_upload', 'api_mock'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCreateType(t)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      createType === t
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {TYPE_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>

            {createType === 'manual' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data (JSON array)
                </label>
                <textarea
                  value={manualData}
                  onChange={(e) => setManualData(e.target.value)}
                  rows={6}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 font-mono text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                />
              </div>
            )}

            {createType === 'csv_upload' && (
              <p className="text-sm text-gray-500">
                Create the data source first, then upload a CSV file to it.
              </p>
            )}

            {createType === 'api_mock' && (
              <p className="text-sm text-gray-500">
                A mock API source will be created with randomly generated sample data (revenue, users, conversion metrics).
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-primary-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="border border-gray-300 text-gray-600 font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {sources.length === 0 && !showCreate ? (
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
          <div className="text-4xl mb-4 text-gray-300">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg font-medium">No data sources yet</p>
          <p className="text-gray-400 text-sm mt-1">Create a data source to power your dashboard widgets</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sources.map((source) => (
            <div
              key={source.id}
              className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 truncate">{source.name}</h3>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${TYPE_COLORS[source.type] || 'bg-gray-50 text-gray-600'}`}>
                    {TYPE_LABELS[source.type] || source.type}
                  </span>
                </div>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>{source.sample_data?.length || 0} rows</p>
                  {Array.isArray(source.config?.columns) && (
                    <p className="truncate">
                      Columns: {(source.config.columns as string[]).join(', ')}
                    </p>
                  )}
                  <p>Created {new Date(source.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="border-t border-gray-100 px-5 py-3 flex items-center gap-2">
                {source.type === 'csv_upload' && (
                  <>
                    <input
                      ref={uploadingId === source.id ? fileInputRef : undefined}
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleUploadCSV(source.id, file)
                        e.target.value = ''
                      }}
                    />
                    <button
                      onClick={() => {
                        const input = document.createElement('input')
                        input.type = 'file'
                        input.accept = '.csv'
                        input.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0]
                          if (file) handleUploadCSV(source.id, file)
                        }
                        input.click()
                      }}
                      disabled={uploadingId === source.id}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
                    >
                      {uploadingId === source.id ? 'Uploading...' : 'Upload CSV'}
                    </button>
                    <span className="text-gray-300">|</span>
                  </>
                )}
                <button
                  onClick={() => handleDelete(source.id)}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <input ref={fileInputRef} type="file" className="hidden" accept=".csv" />
    </div>
  )
}
