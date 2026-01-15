import { useEffect, useRef, useState } from 'react';
import { Chart } from 'chart.js/auto';
import type { ChartConfiguration } from 'chart.js';
import {
  loadFinancialData,
  formatCurrency,
  formatPercent,
  calculateTrend,
  type FinancialData,
} from '@/lib/dataParser';
import {
  prepareRevenueExpensesData,
  prepareNetIncomeData,
  prepareAssetsLiabilitiesData,
  prepareIncomeBreakdownData,
  prepareExpenseBreakdownData,
  preparePerformanceMetricsData,
  prepareLoansDepositsData,
} from '@/hooks/useChartData';
import MetricCard from '@/components/MetricCard';
import ChartCard from '@/components/ChartCard';
import DateRangeFilter from '@/components/DateRangeFilter';
import ExportButton from '@/components/ExportButton';
import DataTable from '@/components/DataTable';
import NoteSearchPanel from '@/components/NoteSearchPanel';
import { kpiTooltips } from '@/lib/kpiTooltips';

const chartConfig: Record<string, Partial<ChartConfiguration>> = {
  line: {
    type: 'line',
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            font: { size: 12, weight: 'bold' },
            padding: 15,
            usePointStyle: true,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          grid: { color: 'rgba(0, 0, 0, 0.05)' },
          ticks: { font: { size: 11 } },
        },
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } },
        },
      },
    },
  },
  doughnut: {
    type: 'doughnut',
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { font: { size: 12 }, padding: 15 },
        },
      },
    },
  },
};

export default function Home() {
  const [data, setData] = useState<FinancialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [startIndex, setStartIndex] = useState(0);
  const [endIndex, setEndIndex] = useState(0);

  const revenueChartRef = useRef<HTMLCanvasElement>(null);
  const netIncomeChartRef = useRef<HTMLCanvasElement>(null);
  const assetsChartRef = useRef<HTMLCanvasElement>(null);
  const incomeBreakdownRef = useRef<HTMLCanvasElement>(null);
  const expenseBreakdownRef = useRef<HTMLCanvasElement>(null);
  const performanceChartRef = useRef<HTMLCanvasElement>(null);
  const loansDepositsChartRef = useRef<HTMLCanvasElement>(null);

  const chartsRef = useRef<Record<string, Chart | null>>({});
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadFinancialData().then((financialData) => {
      setData(financialData);
      setStartIndex(0);
      setEndIndex(financialData.length - 1);
      setLoading(false);
    });
  }, []);

  const handleFilterChange = (newStartIndex: number, newEndIndex: number) => {
    setStartIndex(newStartIndex);
    setEndIndex(newEndIndex);
  };

  useEffect(() => {
    if (data.length === 0) return;

    const filteredData = data.slice(startIndex, endIndex + 1);

    // Revenue & Expenses Chart
    if (revenueChartRef.current) {
      if (chartsRef.current.revenue) chartsRef.current.revenue.destroy();
      const ctx = revenueChartRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.revenue = new Chart(ctx, {
          ...chartConfig.line,
          data: prepareRevenueExpensesData(filteredData),
        } as ChartConfiguration);
      }
    }

    // Net Income Chart
    if (netIncomeChartRef.current) {
      if (chartsRef.current.netIncome) chartsRef.current.netIncome.destroy();
      const ctx = netIncomeChartRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.netIncome = new Chart(ctx, {
          ...chartConfig.line,
          data: prepareNetIncomeData(filteredData),
        } as ChartConfiguration);
      }
    }

    // Assets & Liabilities Chart
    if (assetsChartRef.current) {
      if (chartsRef.current.assets) chartsRef.current.assets.destroy();
      const ctx = assetsChartRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.assets = new Chart(ctx, {
          ...chartConfig.line,
          data: prepareAssetsLiabilitiesData(filteredData),
        } as ChartConfiguration);
      }
    }

    // Income Breakdown Chart (use latest in filtered range)
    if (incomeBreakdownRef.current && filteredData.length > 0) {
      if (chartsRef.current.incomeBreakdown)
        chartsRef.current.incomeBreakdown.destroy();
      const ctx = incomeBreakdownRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.incomeBreakdown = new Chart(ctx, {
          ...chartConfig.doughnut,
          data: prepareIncomeBreakdownData(filteredData),
        } as ChartConfiguration);
      }
    }

    // Expense Breakdown Chart (use latest in filtered range)
    if (expenseBreakdownRef.current && filteredData.length > 0) {
      if (chartsRef.current.expenseBreakdown)
        chartsRef.current.expenseBreakdown.destroy();
      const ctx = expenseBreakdownRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.expenseBreakdown = new Chart(ctx, {
          ...chartConfig.doughnut,
          data: prepareExpenseBreakdownData(filteredData),
        } as ChartConfiguration);
      }
    }

    // Performance Metrics Chart
    if (performanceChartRef.current) {
      if (chartsRef.current.performance) chartsRef.current.performance.destroy();
      const ctx = performanceChartRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.performance = new Chart(ctx, {
          ...chartConfig.line,
          data: preparePerformanceMetricsData(filteredData),
          options: {
            ...chartConfig.line.options,
            scales: {
              y: {
                type: 'linear',
                display: true,
                position: 'left',
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { font: { size: 11 } },
              },
              y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: { font: { size: 11 } },
              },
              x: {
                grid: { display: false },
                ticks: { font: { size: 11 } },
              },
            },
          },
        } as ChartConfiguration);
      }
    }

    // Loans & Deposits Chart
    if (loansDepositsChartRef.current) {
      if (chartsRef.current.loansDeposits)
        chartsRef.current.loansDeposits.destroy();
      const ctx = loansDepositsChartRef.current.getContext('2d');
      if (ctx) {
        chartsRef.current.loansDeposits = new Chart(ctx, {
          ...chartConfig.line,
          data: prepareLoansDepositsData(filteredData),
        } as ChartConfiguration);
      }
    }

    return () => {
      Object.values(chartsRef.current).forEach((chart) => {
        if (chart) chart.destroy();
      });
    };
  }, [data, startIndex, endIndex]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 font-medium">
            Loading financial data...
          </p>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <p className="text-gray-600 font-medium">
            Unable to load financial data
          </p>
        </div>
      </div>
    );
  }

  const filteredData = data.slice(startIndex, endIndex + 1);
  const latestData = filteredData[filteredData.length - 1];
  const previousData = filteredData.length > 1 ? filteredData[filteredData.length - 2] : latestData;

  const revenueTrend = calculateTrend(latestData.totalRevenue, previousData.totalRevenue);
  const incomeTrend = calculateTrend(latestData.netIncome, previousData.netIncome);
  const assetsTrend = calculateTrend(latestData.totalAssets, previousData.totalAssets);
  const equityTrend = calculateTrend(
    latestData.shareholdersEquity,
    previousData.shareholdersEquity
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Hero Section */}
      <div
        className="relative bg-cover bg-center py-20 px-4 sm:px-6 lg:px-8"
        style={{
          backgroundImage:
            'url(/images/hero-financial-abstract.png), linear-gradient(135deg, #1a1a1a 0%, #2d3748 100%)',
          backgroundBlendMode: 'overlay',
        } as React.CSSProperties}
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Financial Dashboard
          </h1>
          <p className="text-lg text-gray-200 max-w-2xl">
            Comprehensive analysis of bank financial performance from 2020 to 2025
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Export Button */}
        <div className="flex justify-end mb-6">
          <ExportButton
            dashboardRef={dashboardRef as React.RefObject<HTMLDivElement>}
            dateRange={`${data[startIndex]?.year || ''} Q${data[startIndex]?.quarter || ''} to ${data[endIndex]?.year || ''} Q${data[endIndex]?.quarter || ''}`}
          />
        </div>

        {/* Dashboard Content */}
        <div ref={dashboardRef}>
          {/* Date Range Filter */}
          <DateRangeFilter data={data} onFilterChange={handleFilterChange} />

        {/* Key Metrics Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Key Performance Indicators
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="Total Revenue"
              value={formatCurrency(latestData.totalRevenue)}
              trend={revenueTrend}
              color="emerald"
              tooltip={kpiTooltips.totalRevenue}
            />
            <MetricCard
              title="Net Income"
              value={formatCurrency(latestData.netIncome)}
              trend={incomeTrend}
              color="blue"
              tooltip={kpiTooltips.netIncome}
            />
            <MetricCard
              title="Total Assets"
              value={formatCurrency(latestData.totalAssets)}
              trend={assetsTrend}
              color="purple"
              tooltip={kpiTooltips.totalAssets}
            />
            <MetricCard
              title="Shareholders Equity"
              value={formatCurrency(latestData.shareholdersEquity)}
              trend={equityTrend}
              color="amber"
              tooltip={kpiTooltips.shareholdersEquity}
            />
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Financial Ratios
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title="Return on Assets (ROA)"
              value={formatPercent(latestData.roa)}
              unit="Measures asset efficiency"
              color="emerald"
              tooltip={kpiTooltips.roa}
            />
            <MetricCard
              title="Return on Equity (ROE)"
              value={formatPercent(latestData.roe)}
              unit="Measures shareholder returns"
              color="blue"
              tooltip={kpiTooltips.roe}
            />
            <MetricCard
              title="Net Interest Margin (NIM)"
              value={formatPercent(latestData.nim)}
              unit="Core profitability metric"
              color="amber"
              tooltip={kpiTooltips.nim}
            />
          </div>
        </div>

          {/* Charts Section */}
          <div className="space-y-8">
          {/* Revenue & Expenses */}
          <ChartCard
            title="Revenue vs Expenses Trend"
            description="Quarterly comparison of total revenue and expenses over time"
          >
            <div style={{ height: '350px' }}>
              <canvas ref={revenueChartRef}></canvas>
            </div>
          </ChartCard>

          {/* Net Income */}
          <ChartCard
            title="Net Income Trend"
            description="Quarterly net income performance"
          >
            <div style={{ height: '300px' }}>
              <canvas ref={netIncomeChartRef}></canvas>
            </div>
          </ChartCard>

          {/* Assets & Liabilities */}
          <ChartCard
            title="Balance Sheet Analysis"
            description="Total assets, liabilities, and shareholders equity"
          >
            <div style={{ height: '350px' }}>
              <canvas ref={assetsChartRef}></canvas>
            </div>
          </ChartCard>

          {/* Income Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ChartCard
              title="Income Breakdown (Latest Quarter)"
              description="Distribution of interest and non-interest income"
            >
              <div style={{ height: '300px' }}>
                <canvas ref={incomeBreakdownRef}></canvas>
              </div>
            </ChartCard>

            {/* Expense Breakdown */}
            <ChartCard
              title="Expense Breakdown (Latest Quarter)"
              description="Distribution of interest, operating expenses, and provisions"
            >
              <div style={{ height: '300px' }}>
                <canvas ref={expenseBreakdownRef}></canvas>
              </div>
            </ChartCard>
          </div>

          {/* Performance Metrics */}
          <ChartCard
            title="Performance Metrics Over Time"
            description="ROA, ROE, and NIM trends"
          >
            <div style={{ height: '350px' }}>
              <canvas ref={performanceChartRef}></canvas>
            </div>
          </ChartCard>

          {/* Loans & Deposits */}
          <ChartCard
            title="Customer Deposits vs Loans Outstanding"
            description="Funding sources and lending activity"
          >
            <div style={{ height: '350px' }}>
              <canvas ref={loansDepositsChartRef}></canvas>
            </div>
          </ChartCard>
        </div>

        {/* Note Search Section */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <NoteSearchPanel />
        </div>

        {/* Data Table Section */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <DataTable data={filteredData} />
        </div>

        {/* Footer Info */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            Data period: {filteredData[0].period} to {latestData.period} • Total
            quarters analyzed: {filteredData.length}
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}
