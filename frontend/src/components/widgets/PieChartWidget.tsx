import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import type { PieChartWidgetProps } from '../../types/widget-config';
import { DEFAULT_COLORS } from '../../types/widget-config';

export default function PieChartWidget({
  title,
  data,
  colors = DEFAULT_COLORS,
  innerRadius = 0,
  showLegend = true,
  showTooltip = true,
  animate = true,
}: PieChartWidgetProps) {
  return (
    <div className="h-full flex flex-col">
      {title && (
        <h3 className="text-sm font-semibold text-gray-700 mb-2 px-1">{title}</h3>
      )}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={innerRadius > 0 ? `${innerRadius}%` : 0}
              outerRadius="80%"
              paddingAngle={2}
              isAnimationActive={animate}
              label={({ name, percent }: { name?: string; percent?: number }) =>
                `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`
              }
              labelLine={{ stroke: '#9CA3AF' }}
            >
              {data.map((entry, i) => (
                <Cell
                  key={entry.name}
                  fill={entry.fill ?? colors[i % colors.length]}
                />
              ))}
            </Pie>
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
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
