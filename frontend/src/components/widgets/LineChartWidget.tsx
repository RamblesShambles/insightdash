import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { LineChartWidgetProps } from '../../types/widget-config';
import { DEFAULT_COLORS } from '../../types/widget-config';

export default function LineChartWidget({
  title,
  data,
  xKey,
  yKey,
  yKeys,
  colors = DEFAULT_COLORS,
  showLegend = true,
  showGrid = true,
  showTooltip = true,
  animate = true,
  curved = true,
}: LineChartWidgetProps) {
  const keys = yKeys ?? (yKey ? [yKey] : []);

  return (
    <div className="h-full flex flex-col">
      {title && (
        <h3 className="text-sm font-semibold text-gray-700 mb-2 px-1">{title}</h3>
      )}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
            <XAxis
              dataKey={xKey}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#D1D5DB' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#D1D5DB' }}
              tickLine={false}
            />
            {showTooltip && (
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
            )}
            {showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}
            {keys.map((key, i) => (
              <Line
                key={key}
                type={curved ? 'monotone' : 'linear'}
                dataKey={key}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={{ r: 3, fill: colors[i % colors.length] }}
                activeDot={{ r: 5 }}
                isAnimationActive={animate}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
