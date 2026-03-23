import {
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  Cell,
  Tooltip,
  LabelList,
} from 'recharts';
import type { FunnelChartWidgetProps } from '../../types/widget-config';
import { DEFAULT_COLORS } from '../../types/widget-config';

export default function FunnelChartWidget({
  title,
  data,
  colors = DEFAULT_COLORS,
  showTooltip = true,
  animate = true,
}: FunnelChartWidgetProps) {
  const funnelData = data.map((stage, i) => ({
    ...stage,
    fill: stage.fill ?? colors[i % colors.length],
  }));

  return (
    <div className="h-full flex flex-col">
      {title && (
        <h3 className="text-sm font-semibold text-gray-700 mb-2 px-1">{title}</h3>
      )}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <FunnelChart>
            <Funnel
              dataKey="value"
              data={funnelData}
              isAnimationActive={animate}
            >
              <LabelList
                position="right"
                fill="#374151"
                stroke="none"
                dataKey="name"
                fontSize={12}
              />
              <LabelList
                position="center"
                fill="#fff"
                stroke="none"
                dataKey="value"
                fontSize={14}
                fontWeight={600}
              />
              {funnelData.map((entry, i) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Funnel>
            {showTooltip && (
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
            )}
          </FunnelChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
