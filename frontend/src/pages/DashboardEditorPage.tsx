import { useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { GridLayout, useContainerWidth } from 'react-grid-layout'
import type { WidgetType } from '../types'
import type { WidgetConfig } from '../components/widgets/WidgetRenderer'
import type { EditorWidget } from '../components/widgets/ConfigurationPanel'
import WidgetToolbar from '../components/widgets/WidgetToolbar'
import WidgetRenderer from '../components/widgets/WidgetRenderer'
import ConfigurationPanel from '../components/widgets/ConfigurationPanel'

interface LayoutItem {
  i: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
}

const WIDGET_DEFAULTS: Record<WidgetType, { w: number; h: number; title: string; config: WidgetConfig }> = {
  line_chart: { w: 6, h: 4, title: 'Line Chart', config: {} },
  bar_chart: { w: 6, h: 4, title: 'Bar Chart', config: {} },
  pie_chart: { w: 4, h: 4, title: 'Pie Chart', config: {} },
  funnel_chart: { w: 4, h: 5, title: 'Funnel Chart', config: {} },
  kpi_card: { w: 3, h: 2, title: 'KPI Card', config: {} },
  data_table: { w: 6, h: 4, title: 'Data Table', config: {} },
}

let nextId = 1
function generateId() {
  return `widget-${Date.now()}-${nextId++}`
}

export default function DashboardEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [dashboardTitle, setDashboardTitle] = useState(id ? 'Loading...' : 'Untitled Dashboard')
  const [widgets, setWidgets] = useState<EditorWidget[]>([])
  const [layouts, setLayouts] = useState<LayoutItem[]>([])
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const { width: containerWidth, containerRef: gridContainerRef, mounted } = useContainerWidth()

  const selectedWidget = widgets.find((w) => w.id === selectedWidgetId) || null

  const handleAddWidget = useCallback((type: WidgetType) => {
    const defaults = WIDGET_DEFAULTS[type]
    const widgetId = generateId()
    const maxY = layouts.reduce((max, l) => Math.max(max, l.y + l.h), 0)

    setWidgets((prev) => [...prev, {
      id: widgetId,
      type,
      title: defaults.title,
      config: { ...defaults.config },
    }])
    setLayouts((prev) => [...prev, {
      i: widgetId,
      x: 0,
      y: maxY,
      w: defaults.w,
      h: defaults.h,
      minW: 2,
      minH: 2,
    }])
    setSelectedWidgetId(widgetId)
  }, [layouts])

  const handleUpdateWidget = useCallback((widgetId: string, updates: Partial<EditorWidget>) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === widgetId ? { ...w, ...updates } : w))
    )
  }, [])

  const handleDeleteWidget = useCallback((widgetId: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== widgetId))
    setLayouts((prev) => prev.filter((l) => l.i !== widgetId))
    if (selectedWidgetId === widgetId) setSelectedWidgetId(null)
  }, [selectedWidgetId])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleLayoutChange = useCallback((newLayouts: any) => {
    setLayouts(newLayouts as LayoutItem[])
  }, [])

  const handleSave = async () => {
    const layoutConfig = layouts.map((l) => ({
      i: l.i, x: l.x, y: l.y, w: l.w, h: l.h,
    }))
    const payload = {
      title: dashboardTitle,
      layout: { items: layoutConfig },
    }
    try {
      const { apiClient } = await import('../api/client')
      if (id) {
        await apiClient.put(`/dashboards/${id}`, payload)
      } else {
        const result = await apiClient.post<{ id: string }>('/dashboards', payload)
        for (const w of widgets) {
          const pos = layouts.find((l) => l.i === w.id)
          await apiClient.post(`/dashboards/${result.id}/widgets`, {
            type: w.type,
            config: { title: w.title, ...w.config },
            position: pos ? { x: pos.x, y: pos.y, w: pos.w, h: pos.h } : { x: 0, y: 0, w: 6, h: 4 },
          })
        }
        navigate(`/editor/${result.id}`)
      }
    } catch {
      // API not available — silently fail
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Left Sidebar */}
      <WidgetToolbar onAddWidget={handleAddWidget} />

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            {isEditingTitle ? (
              <input
                autoFocus
                value={dashboardTitle}
                onChange={(e) => setDashboardTitle(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                className="text-lg font-semibold text-gray-900 border-b-2 border-primary-500 outline-none bg-transparent"
              />
            ) : (
              <h1
                onClick={() => setIsEditingTitle(true)}
                className="text-lg font-semibold text-gray-900 cursor-pointer hover:text-primary-600"
              >
                {dashboardTitle}
              </h1>
            )}
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
              {widgets.length} widget{widgets.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/dashboards')}
              className="text-sm text-gray-600 hover:text-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="text-sm text-white bg-primary-500 hover:bg-primary-600 px-4 py-1.5 rounded-lg font-medium transition-colors"
            >
              Save Dashboard
            </button>
          </div>
        </div>

        {/* Grid Canvas */}
        <div ref={gridContainerRef as React.RefObject<HTMLDivElement>} className="flex-1 overflow-auto bg-gray-50 p-6">
          {!mounted ? null : widgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <div className="text-5xl mb-4">+</div>
              <p className="text-lg font-medium">Start building your dashboard</p>
              <p className="text-sm mt-1">Click a widget type from the left sidebar to add it</p>
            </div>
          ) : (
            <GridLayout
              className="layout"
              width={containerWidth}
              layout={layouts}
              gridConfig={{ cols: 12, rowHeight: 80 }}
              dragConfig={{ handle: '.widget-drag-handle', enabled: true }}
              resizeConfig={{ enabled: true }}
              onLayoutChange={handleLayoutChange}
            >
              {widgets.map((widget) => (
                <div
                  key={widget.id}
                  className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-colors ${
                    selectedWidgetId === widget.id
                      ? 'border-primary-500 ring-2 ring-primary-100'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedWidgetId(widget.id)}
                >
                  {/* Widget Header */}
                  <div className="widget-drag-handle flex items-center justify-between px-3 py-2 border-b border-gray-100 cursor-grab active:cursor-grabbing bg-gray-50/50">
                    <span className="text-sm font-medium text-gray-700 truncate">{widget.title}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedWidgetId(widget.id) }}
                        className="p-1 text-gray-400 hover:text-primary-500 rounded"
                        title="Configure"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteWidget(widget.id) }}
                        className="p-1 text-gray-400 hover:text-red-500 rounded"
                        title="Delete"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  {/* Widget Content */}
                  <div className="p-2" style={{ height: 'calc(100% - 40px)' }}>
                    <WidgetRenderer type={widget.type} config={widget.config} />
                  </div>
                </div>
              ))}
            </GridLayout>
          )}
        </div>
      </div>

      {/* Right Sidebar — Configuration Panel */}
      {selectedWidget && (
        <ConfigurationPanel
          widget={selectedWidget}
          onUpdate={handleUpdateWidget}
          onDelete={handleDeleteWidget}
          onClose={() => setSelectedWidgetId(null)}
        />
      )}
    </div>
  )
}
