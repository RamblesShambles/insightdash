export const SAMPLE_TIME_DATA = [
  { date: 'Jan', value: 400, visits: 240, revenue: 2400 },
  { date: 'Feb', value: 300, visits: 139, revenue: 1398 },
  { date: 'Mar', value: 600, visits: 380, revenue: 3800 },
  { date: 'Apr', value: 800, visits: 430, revenue: 4300 },
  { date: 'May', value: 500, visits: 290, revenue: 2900 },
  { date: 'Jun', value: 700, visits: 350, revenue: 3500 },
  { date: 'Jul', value: 900, visits: 480, revenue: 4800 },
  { date: 'Aug', value: 750, visits: 410, revenue: 4100 },
];

export const SAMPLE_BAR_DATA = [
  { category: 'Product A', sales: 420, returns: 24 },
  { category: 'Product B', sales: 380, returns: 18 },
  { category: 'Product C', sales: 290, returns: 32 },
  { category: 'Product D', sales: 510, returns: 12 },
  { category: 'Product E', sales: 170, returns: 8 },
];

export const SAMPLE_PIE_DATA = [
  { name: 'Desktop', value: 45 },
  { name: 'Mobile', value: 30 },
  { name: 'Tablet', value: 15 },
  { name: 'Other', value: 10 },
];

export const SAMPLE_FUNNEL_DATA = [
  { name: 'Visitors', value: 5000 },
  { name: 'Leads', value: 3200 },
  { name: 'Prospects', value: 1800 },
  { name: 'Customers', value: 900 },
  { name: 'Retained', value: 600 },
];

export const SAMPLE_TABLE_DATA = [
  { id: '1', name: 'Campaign Alpha', impressions: 12400, clicks: 890, ctr: 7.2, spend: 1240 },
  { id: '2', name: 'Campaign Beta', impressions: 8900, clicks: 620, ctr: 7.0, spend: 890 },
  { id: '3', name: 'Campaign Gamma', impressions: 15600, clicks: 1240, ctr: 7.9, spend: 1560 },
  { id: '4', name: 'Campaign Delta', impressions: 6200, clicks: 310, ctr: 5.0, spend: 620 },
  { id: '5', name: 'Campaign Epsilon', impressions: 9800, clicks: 780, ctr: 8.0, spend: 980 },
  { id: '6', name: 'Campaign Zeta', impressions: 11200, clicks: 950, ctr: 8.5, spend: 1120 },
  { id: '7', name: 'Campaign Eta', impressions: 7400, clicks: 440, ctr: 5.9, spend: 740 },
  { id: '8', name: 'Campaign Theta', impressions: 13100, clicks: 1100, ctr: 8.4, spend: 1310 },
  { id: '9', name: 'Campaign Iota', impressions: 5600, clicks: 280, ctr: 5.0, spend: 560 },
  { id: '10', name: 'Campaign Kappa', impressions: 10500, clicks: 840, ctr: 8.0, spend: 1050 },
  { id: '11', name: 'Campaign Lambda', impressions: 8800, clicks: 660, ctr: 7.5, spend: 880 },
  { id: '12', name: 'Campaign Mu', impressions: 14200, clicks: 1180, ctr: 8.3, spend: 1420 },
];

export const SAMPLE_TABLE_COLUMNS = [
  { key: 'name', label: 'Campaign Name', sortable: true },
  { key: 'impressions', label: 'Impressions', sortable: true, format: 'number' as const },
  { key: 'clicks', label: 'Clicks', sortable: true, format: 'number' as const },
  { key: 'ctr', label: 'CTR', sortable: true, format: 'percent' as const },
  { key: 'spend', label: 'Spend', sortable: true, format: 'currency' as const },
];
