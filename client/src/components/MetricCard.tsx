import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  trend?: number;
  unit?: string;
  color?: 'emerald' | 'coral' | 'blue' | 'purple' | 'amber';
}

const colorClasses = {
  emerald: 'border-l-emerald-500 bg-emerald-50',
  coral: 'border-l-red-500 bg-red-50',
  blue: 'border-l-blue-500 bg-blue-50',
  purple: 'border-l-purple-500 bg-purple-50',
  amber: 'border-l-amber-500 bg-amber-50',
};

const textColorClasses = {
  emerald: 'text-emerald-700',
  coral: 'text-red-700',
  blue: 'text-blue-700',
  purple: 'text-purple-700',
  amber: 'text-amber-700',
};

export default function MetricCard({
  title,
  value,
  trend,
  unit,
  color = 'blue',
}: MetricCardProps) {
  const isTrendPositive = trend !== undefined && trend > 0;
  const trendColor = isTrendPositive ? 'text-emerald-600' : 'text-red-600';

  return (
    <div
      className={`border-l-4 rounded-lg p-6 shadow-sm transition-all hover:shadow-md ${colorClasses[color]}`}
    >
      <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
      <div className="flex items-baseline justify-between">
        <div>
          <p className={`text-3xl font-bold ${textColorClasses[color]}`}>
            {value}
          </p>
          {unit && <p className="text-xs text-gray-500 mt-1">{unit}</p>}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 ${trendColor}`}>
            {isTrendPositive ? (
              <TrendingUp size={16} />
            ) : (
              <TrendingDown size={16} />
            )}
            <span className="text-sm font-semibold">
              {Math.abs(trend).toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
