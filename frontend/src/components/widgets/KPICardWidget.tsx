import type { KPICardWidgetProps } from '../../types/widget-config';

function formatValue(value: number, format?: string, prefix?: string, suffix?: string): string {
  let formatted: string;
  switch (format) {
    case 'currency':
      formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
      break;
    case 'percent':
      formatted = `${value.toFixed(1)}%`;
      break;
    default:
      formatted = new Intl.NumberFormat('en-US').format(value);
  }
  if (prefix && format !== 'currency') formatted = `${prefix}${formatted}`;
  if (suffix) formatted = `${formatted}${suffix}`;
  return formatted;
}

export default function KPICardWidget({
  title,
  value,
  previousValue,
  label,
  prefix,
  suffix,
  format = 'number',
  trendLabel,
}: KPICardWidgetProps) {
  const hasTrend = previousValue !== undefined && previousValue !== 0;
  const changePercent = hasTrend
    ? ((value - previousValue!) / Math.abs(previousValue!)) * 100
    : null;
  const isPositive = changePercent !== null && changePercent >= 0;

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 text-center">
      {title && (
        <h3 className="text-sm font-semibold text-gray-700 mb-1">{title}</h3>
      )}
      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">{label}</p>
      <p className="text-3xl font-bold text-gray-900">
        {formatValue(value, format, prefix, suffix)}
      </p>
      {changePercent !== null && (
        <div className="flex items-center gap-1 mt-2">
          <span
            className={`inline-flex items-center text-sm font-medium ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            <svg
              className={`w-4 h-4 mr-0.5 ${!isPositive ? 'rotate-180' : ''}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
            {Math.abs(changePercent).toFixed(1)}%
          </span>
          {trendLabel && (
            <span className="text-xs text-gray-500">{trendLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
