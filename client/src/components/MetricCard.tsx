import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import { useState } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { KPITooltip } from '@/lib/kpiTooltips';

interface MetricCardProps {
  title: string;
  value: string;
  trend?: number;
  unit?: string;
  color?: 'emerald' | 'coral' | 'blue' | 'purple' | 'amber';
  tooltip?: KPITooltip;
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

const iconColorClasses = {
  emerald: 'text-emerald-500',
  coral: 'text-red-500',
  blue: 'text-blue-500',
  purple: 'text-purple-500',
  amber: 'text-amber-500',
};

export default function MetricCard({
  title,
  value,
  trend,
  unit,
  color = 'blue',
  tooltip,
}: MetricCardProps) {
  const isTrendPositive = trend !== undefined && trend > 0;
  const trendColor = isTrendPositive ? 'text-emerald-600' : 'text-red-600';

  return (
    <div
      className={`border-l-4 rounded-lg p-6 shadow-sm transition-all hover:shadow-md ${colorClasses[color]}`}
    >
      <div className="flex items-start justify-between mb-2">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="ml-2 flex-shrink-0 focus:outline-none">
                <Info
                  size={16}
                  className={`${iconColorClasses[color]} hover:opacity-70 transition-opacity`}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs">
              <div className="space-y-2">
                <p className="font-semibold text-sm">{tooltip.title}</p>
                <p className="text-xs text-gray-200">{tooltip.description}</p>
                {tooltip.formula && (
                  <div className="pt-2 border-t border-gray-600">
                    <p className="text-xs font-medium text-gray-300 mb-1">
                      Formula:
                    </p>
                    <p className="text-xs text-gray-300 font-mono">
                      {tooltip.formula}
                    </p>
                  </div>
                )}
                {tooltip.interpretation && (
                  <div className="pt-2 border-t border-gray-600">
                    <p className="text-xs font-medium text-gray-300 mb-1">
                      Interpretation:
                    </p>
                    <p className="text-xs text-gray-300">
                      {tooltip.interpretation}
                    </p>
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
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
