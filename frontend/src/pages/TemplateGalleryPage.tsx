import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import type { Template } from '../types'

const CATEGORY_COLORS: Record<string, string> = {
  Sales: 'bg-blue-100 text-blue-700',
  Marketing: 'bg-green-100 text-green-700',
  Operations: 'bg-amber-100 text-amber-700',
  Executive: 'bg-purple-100 text-purple-700',
}

interface WidgetConfig {
  type: string
  config?: { color?: string }
  position?: { x: number; y: number; w: number; h: number }
}

interface TemplateLayout {
  widget_configs?: WidgetConfig[]
}

function TemplateThumbnail({ template }: { template: Template }) {
  const widgetConfigs = (template.layout as TemplateLayout).widget_configs || []

  return (
    <div className="w-full h-full bg-gray-50 rounded p-2 grid grid-cols-12 grid-rows-10 gap-0.5">
      {widgetConfigs.map((wc, i) => {
        const pos = wc.position || { x: 0, y: 0, w: 3, h: 2 }
        const color = wc.config?.color || '#3B82F6'
        return (
          <div
            key={i}
            className="rounded-sm opacity-80"
            style={{
              gridColumn: `${pos.x + 1} / span ${pos.w}`,
              gridRow: `${pos.y + 1} / span ${pos.h}`,
              backgroundColor: color + '20',
              border: `1px solid ${color}40`,
            }}
          />
        )
      })}
    </div>
  )
}

function WidgetCount({ layout }: { layout: Record<string, unknown> }) {
  const configs = (layout as TemplateLayout).widget_configs
  const count = Array.isArray(configs) ? configs.length : 0
  if (count === 0) return null

  return (
    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
      {count} widget{count !== 1 ? 's' : ''}
    </span>
  )
}

export default function TemplateGalleryPage() {
  const navigate = useNavigate()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cloningId, setCloningId] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  useEffect(() => {
    loadTemplates()
  }, [])

  async function loadTemplates() {
    try {
      setLoading(true)
      const data = await apiClient.get<Template[]>('/templates')
      setTemplates(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates')
    } finally {
      setLoading(false)
    }
  }

  async function handleClone(template: Template) {
    try {
      setCloningId(template.id)
      await apiClient.post<{ id: string }>(`/templates/${template.id}/clone`, {
        title: `${template.name} Dashboard`,
      })
      navigate('/dashboards')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create dashboard from template')
    } finally {
      setCloningId(null)
    }
  }

  const categories = [...new Set(templates.map((t) => t.category).filter(Boolean))]
  const filteredTemplates = selectedCategory
    ? templates.filter((t) => t.category === selectedCategory)
    : templates

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-96" />
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-100 rounded-xl h-80" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Template Gallery</h1>
        <p className="mt-2 text-gray-500">
          Start with a pre-built template and customize it to fit your needs.
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      {categories.length > 0 && (
        <div className="flex gap-2 mb-8 flex-wrap">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === null
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Templates
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filteredTemplates.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No templates available</p>
          <p className="text-sm mt-2">Templates will appear here once added.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              <div className="h-48 bg-gray-50 p-4 border-b border-gray-100">
                <TemplateThumbnail template={template} />
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                    {template.category && (
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          CATEGORY_COLORS[template.category] || 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {template.category}
                      </span>
                    )}
                  </div>
                  <WidgetCount layout={template.layout} />
                </div>

                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{template.description}</p>

                <button
                  onClick={() => handleClone(template)}
                  disabled={cloningId === template.id}
                  className="w-full bg-primary-500 text-white font-medium px-4 py-2.5 rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cloningId === template.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Creating...
                    </span>
                  ) : (
                    'Use This Template'
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
