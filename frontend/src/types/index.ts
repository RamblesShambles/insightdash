export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Dashboard {
  id: string;
  user_id: string;
  title: string;
  layout: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Widget {
  id: string;
  dashboard_id: string;
  type: WidgetType;
  config: Record<string, unknown>;
  position: { x: number; y: number; w: number; h: number };
  created_at: string;
}

export type WidgetType =
  | 'line_chart'
  | 'bar_chart'
  | 'pie_chart'
  | 'funnel_chart'
  | 'kpi_card'
  | 'data_table';

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail_url: string;
  layout: Record<string, unknown>;
  is_public: boolean;
  created_at: string;
}

export interface ShareToken {
  id: string;
  dashboard_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  password: string;
}

export type DataSourceType = 'csv_upload' | 'manual' | 'api_mock';

export interface DataSource {
  id: string;
  user_id: string;
  name: string;
  type: DataSourceType;
  config: Record<string, unknown>;
  sample_data: Record<string, unknown>[];
  created_at: string;
  updated_at: string | null;
}

export interface ShareResponse {
  id: string;
  dashboard_id: string;
  token: string;
  share_url: string;
  expires_at: string | null;
  created_at: string;
}

export interface SharedDashboard {
  dashboard: {
    id: string;
    title: string;
    layout: Record<string, unknown>;
    created_at: string;
    updated_at: string | null;
  };
  widgets: Widget[];
}
