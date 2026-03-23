import type { WidgetType } from '../../types';
import LineChartWidget from './LineChartWidget';
import BarChartWidget from './BarChartWidget';
import PieChartWidget from './PieChartWidget';
import FunnelChartWidget from './FunnelChartWidget';
import KPICardWidget from './KPICardWidget';
import DataTableWidget from './DataTableWidget';
import {
  SAMPLE_TIME_DATA,
  SAMPLE_BAR_DATA,
  SAMPLE_PIE_DATA,
  SAMPLE_FUNNEL_DATA,
  SAMPLE_TABLE_DATA,
  SAMPLE_TABLE_COLUMNS,
} from './sample-data';

export interface WidgetConfig {
  title?: string;
  data?: Record<string, unknown>[];
  xKey?: string;
  yKey?: string;
  yKeys?: string[];
  categoryKey?: string;
  valueKey?: string;
  nameKey?: string;
  colors?: string[];
  metric?: string | number;
  metricLabel?: string;
  previousValue?: number;
  trend?: number;
  trendLabel?: string;
  prefix?: string;
  suffix?: string;
  format?: 'number' | 'currency' | 'percent';
  columns?: { key: string; label: string; sortable?: boolean; format?: 'number' | 'currency' | 'percent' | 'date' | 'text' }[];
  pageSize?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  animate?: boolean;
  curved?: boolean;
  stacked?: boolean;
  innerRadius?: number;
}

interface WidgetRendererProps {
  type: WidgetType;
  config: WidgetConfig;
}

export default function WidgetRenderer({ type, config }: WidgetRendererProps) {
  switch (type) {
    case 'line_chart': {
      const data = config.data ?? SAMPLE_TIME_DATA;
      return (
        <LineChartWidget
          title={config.title}
          data={data}
          xKey={config.xKey ?? 'date'}
          yKey={config.yKey ?? 'value'}
          yKeys={config.yKeys}
          colors={config.colors}
          showLegend={config.showLegend}
          showGrid={config.showGrid}
          showTooltip={config.showTooltip}
          animate={config.animate}
          curved={config.curved}
        />
      );
    }
    case 'bar_chart': {
      const data = config.data ?? SAMPLE_BAR_DATA;
      return (
        <BarChartWidget
          title={config.title}
          data={data}
          xKey={config.xKey ?? config.categoryKey ?? 'category'}
          yKey={config.yKey ?? config.valueKey ?? 'sales'}
          yKeys={config.yKeys}
          colors={config.colors}
          showLegend={config.showLegend}
          showGrid={config.showGrid}
          showTooltip={config.showTooltip}
          animate={config.animate}
          stacked={config.stacked}
        />
      );
    }
    case 'pie_chart': {
      const data = (config.data ?? SAMPLE_PIE_DATA) as { name: string; value: number; fill?: string }[];
      return (
        <PieChartWidget
          title={config.title}
          data={data}
          colors={config.colors}
          innerRadius={config.innerRadius}
          showLegend={config.showLegend}
          showTooltip={config.showTooltip}
          animate={config.animate}
        />
      );
    }
    case 'funnel_chart': {
      const data = (config.data ?? SAMPLE_FUNNEL_DATA) as { name: string; value: number; fill?: string }[];
      return (
        <FunnelChartWidget
          title={config.title}
          data={data}
          colors={config.colors}
          showTooltip={config.showTooltip}
          animate={config.animate}
        />
      );
    }
    case 'kpi_card': {
      const rawMetric = config.metric ?? 12847;
      const numericValue = typeof rawMetric === 'string' ? parseFloat(rawMetric.replace(/,/g, '')) || 0 : rawMetric;
      return (
        <KPICardWidget
          title={config.title}
          value={numericValue}
          previousValue={config.previousValue ?? (config.trend !== undefined ? numericValue / (1 + config.trend / 100) : undefined)}
          label={config.metricLabel ?? 'Total Users'}
          prefix={config.prefix}
          suffix={config.suffix}
          format={config.format}
          trendLabel={config.trendLabel ?? 'vs last period'}
        />
      );
    }
    case 'data_table': {
      const data = config.data ?? SAMPLE_TABLE_DATA;
      const columns = config.columns ?? SAMPLE_TABLE_COLUMNS;
      return (
        <DataTableWidget
          title={config.title}
          data={data}
          columns={columns.map((c) => ({ ...c, sortable: c.sortable ?? true }))}
          pageSize={config.pageSize}
        />
      );
    }
    default:
      return (
        <div className="flex items-center justify-center h-full text-gray-400">
          Unknown widget type
        </div>
      );
  }
}
