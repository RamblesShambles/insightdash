import { useState, useEffect } from 'react'
import type { WidgetType } from '../../types'
import type { WidgetConfig } from './WidgetRenderer'
import WidgetRenderer from './WidgetRenderer'

const COLOR_SCHEMES = [
  { name: 'Blue', colors: ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE'] },
  { name: 'Green', colors: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5'] },
  { name: 'Warm', colors: ['#F59E0B', '#FB923C', '#EF4444', '#EC4899', '#8B5CF6'] },
  { name: 'Cool', colors: ['#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899', '#F43F5E'] },
  { name: 'Earth', colors: ['#92400E', '#B45309', '#D97706', '#F59E0B', '#FBBF24'] },
]

interface EditorWidget {
  id: string
  type: WidgetType
  title: string
  config: WidgetConfig
}

interface ConfigurationPanelProps {
  widget: EditorWidget
  onUpdate: (id: string, updates: Partial<EditorWidget>) => void
  onDelete: (id: string) => void
  onClose: () => void
}

export default function ConfigurationPanel({ widget, onUpdate, onDelete, onClose }: ConfigurationPanelProps) {
  const [title, setTitle] = useState(widget.title)
  const [xKey, setXKey] = useState(widget.config.xKey || '')
  const [yKey, setYKey] = useState(widget.config.yKey || '')
  const [metricLabel, setMetricLabel] = useState(widget.config.metricLabel || '')
  const [metric, setMetric] = useState(String(widget.config.metric || ''))
  const [trend, setTrend] = useState(String(widget.config.trend ?? ''))
  const [selectedScheme, setSelectedScheme] = useState(0)

  useEffect(() => {
    setTitle(widget.title)
    setXKey(widget.config.xKey || '')
    setYKey(widget.config.yKey || '')
    setMetricLabel(widget.config.metricLabel || '')
    setMetric(String(widget.config.metric || ''))
    setTrend(String(widget.config.trend ?? ''))
  }, [widget.id])

  const applyChanges = () => {
    const newConfig: WidgetConfig = {
      ...widget.config,
      colors: COLOR_SCHEMES[selectedScheme].colors,
    }
    if (widget.type === 'kpi_card') {
      newConfig.metricLabel = metricLabel
      newConfig.metric = metric
      newConfig.trend = parseFloat(trend) || 0
    } else {
      if (xKey) newConfig.xKey = xKey
      if (yKey) newConfig.yKey = yKey
      if (widget.type === 'bar_chart') {
        newConfig.categoryKey = xKey
        newConfig.valueKey = yKey
      }
    }
    onUpdate(widget.id, { title, config: newConfig })
  }

  const isChart = ['line_chart', 'bar_chart', 'pie_chart', 'funnel_chart'].includes(widget.type)
  const isKpi = widget.type === 'kpi_card'

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Configure Widget</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">&times;</button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {/* Data source (mock) */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Data Source</label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option>Sample Data (Built-in)</option>
            <option>CSV Upload</option>
            <option>API Mock</option>
          </select>
        </div>

        {/* Column Mappings for charts */}
        {(isChart && widget.type !== 'pie_chart' && widget.type !== 'funnel_chart') && (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">X-Axis Key</label>
              <input
                type="text"
                value={xKey}
                onChange={(e) => setXKey(e.target.value)}
                placeholder={widget.type === 'bar_chart' ? 'category' : 'date'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Y-Axis Key</label>
              <input
                type="text"
                value={yKey}
                onChange={(e) => setYKey(e.target.value)}
                placeholder={widget.type === 'bar_chart' ? 'sales' : 'value'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </>
        )}

        {/* KPI fields */}
        {isKpi && (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Metric Label</label>
              <input
                type="text"
                value={metricLabel}
                onChange={(e) => setMetricLabel(e.target.value)}
                placeholder="Total Users"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Metric Value</label>
              <input
                type="text"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                placeholder="12,847"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Trend (%)</label>
              <input
                type="number"
                value={trend}
                onChange={(e) => setTrend(e.target.value)}
                placeholder="12.5"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </>
        )}

        {/* Color Scheme */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Color Scheme</label>
          <div className="space-y-2">
            {COLOR_SCHEMES.map((scheme, i) => (
              <button
                key={scheme.name}
                onClick={() => setSelectedScheme(i)}
                className={`w-full flex items-center gap-2 p-2 rounded-lg border transition-colors ${
                  selectedScheme === i ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex gap-1">
                  {scheme.colors.slice(0, 5).map((c, j) => (
                    <div key={j} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <span className="text-xs text-gray-600">{scheme.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Apply */}
        <button
          onClick={applyChanges}
          className="w-full bg-primary-500 text-white font-medium py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors text-sm"
        >
          Apply Changes
        </button>

        {/* Live Preview */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Preview</label>
          <div className="border border-gray-200 rounded-lg bg-gray-50 h-48">
            <WidgetRenderer type={widget.type} config={{ ...widget.config, colors: COLOR_SCHEMES[selectedScheme].colors }} />
          </div>
        </div>
      </div>

      {/* Delete */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => onDelete(widget.id)}
          className="w-full text-red-600 border border-red-200 font-medium py-2 px-4 rounded-lg hover:bg-red-50 transition-colors text-sm"
        >
          Delete Widget
        </button>
      </div>
    </div>
  )
}

export type { EditorWidget }
