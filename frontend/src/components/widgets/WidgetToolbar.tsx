import type { WidgetType } from '../../types'

interface WidgetTypeInfo {
  type: WidgetType
  label: string
  icon: string
  description: string
}

const WIDGET_TYPES: WidgetTypeInfo[] = [
  { type: 'line_chart', label: 'Line Chart', icon: '\uD83D\uDCC8', description: 'Time series trends' },
  { type: 'bar_chart', label: 'Bar Chart', icon: '\uD83D\uDCCA', description: 'Categorical comparison' },
  { type: 'pie_chart', label: 'Pie Chart', icon: '\uD83E\uDD67', description: 'Distribution breakdown' },
  { type: 'funnel_chart', label: 'Funnel Chart', icon: '\uD83D\uDD3B', description: 'Conversion stages' },
  { type: 'kpi_card', label: 'KPI Card', icon: '\uD83C\uDFAF', description: 'Single metric + trend' },
  { type: 'data_table', label: 'Data Table', icon: '\uD83D\uDDC2\uFE0F', description: 'Sortable data grid' },
]

interface WidgetToolbarProps {
  onAddWidget: (type: WidgetType) => void
}

export default function WidgetToolbar({ onAddWidget }: WidgetToolbarProps) {
  return (
    <div className="w-60 bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Widgets</h2>
        <p className="text-xs text-gray-500 mt-1">Click to add to dashboard</p>
      </div>
      <div className="p-3 space-y-2">
        {WIDGET_TYPES.map(({ type, label, icon, description }) => (
          <button
            key={type}
            onClick={() => onAddWidget(type)}
            className="w-full flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-left group"
          >
            <span className="text-xl leading-none mt-0.5">{icon}</span>
            <div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600">{label}</p>
              <p className="text-xs text-gray-500">{description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export { WIDGET_TYPES }
export type { WidgetTypeInfo }
