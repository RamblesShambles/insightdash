import type { WidgetType } from './index';

export interface WidgetDataConfig {
  dataSource: 'manual' | 'api_mock' | 'csv_upload';
  data: Record<string, unknown>[];
  xKey?: string;
  yKey?: string;
  yKeys?: string[];
  nameKey?: string;
  valueKey?: string;
  columns?: TableColumn[];
}

export interface WidgetStyleConfig {
  colors?: string[];
  colorScheme?: 'blue' | 'green' | 'purple' | 'orange' | 'rainbow';
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  animate?: boolean;
  curved?: boolean;
  stacked?: boolean;
  innerRadius?: number;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: 'number' | 'currency' | 'percent' | 'date' | 'text';
}

export interface KPIConfig {
  value: number;
  previousValue?: number;
  label: string;
  prefix?: string;
  suffix?: string;
  format?: 'number' | 'currency' | 'percent';
  trendLabel?: string;
}

export interface FunnelStage {
  name: string;
  value: number;
  fill?: string;
}

export interface BaseWidgetProps {
  title?: string;
  width?: number;
  height?: number;
}

export interface ChartWidgetProps extends BaseWidgetProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKey?: string;
  yKeys?: string[];
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  animate?: boolean;
}

export interface LineChartWidgetProps extends ChartWidgetProps {
  curved?: boolean;
}

export interface BarChartWidgetProps extends ChartWidgetProps {
  stacked?: boolean;
}

export interface PieChartWidgetProps extends BaseWidgetProps {
  data: { name: string; value: number; fill?: string }[];
  colors?: string[];
  innerRadius?: number;
  showLegend?: boolean;
  showTooltip?: boolean;
  animate?: boolean;
}

export interface FunnelChartWidgetProps extends BaseWidgetProps {
  data: FunnelStage[];
  colors?: string[];
  showTooltip?: boolean;
  animate?: boolean;
}

export interface KPICardWidgetProps extends BaseWidgetProps {
  value: number;
  previousValue?: number;
  label: string;
  prefix?: string;
  suffix?: string;
  format?: 'number' | 'currency' | 'percent';
  trendLabel?: string;
}

export interface DataTableWidgetProps extends BaseWidgetProps {
  data: Record<string, unknown>[];
  columns: TableColumn[];
  pageSize?: number;
}

export type WidgetProps =
  | ({ type: 'line_chart' } & LineChartWidgetProps)
  | ({ type: 'bar_chart' } & BarChartWidgetProps)
  | ({ type: 'pie_chart' } & PieChartWidgetProps)
  | ({ type: 'funnel_chart' } & FunnelChartWidgetProps)
  | ({ type: 'kpi_card' } & KPICardWidgetProps)
  | ({ type: 'data_table' } & DataTableWidgetProps);

export const DEFAULT_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#F97316', '#14B8A6', '#6366F1',
];

export const COLOR_SCHEMES: Record<string, string[]> = {
  blue: ['#1E40AF', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD'],
  green: ['#065F46', '#059669', '#10B981', '#34D399', '#6EE7B7'],
  purple: ['#5B21B6', '#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD'],
  orange: ['#9A3412', '#EA580C', '#F97316', '#FB923C', '#FDBA74'],
  rainbow: ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'],
};
