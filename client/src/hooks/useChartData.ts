import { useEffect, useRef } from 'react';
import type { ChartConfiguration } from 'chart.js';
import { Chart } from 'chart.js/auto';
import { FinancialData } from '@/lib/dataParser';

export function useChart(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  config: ChartConfiguration
) {
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    chartRef.current = new Chart(ctx, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [canvasRef, config]);

  return chartRef;
}

export function prepareRevenueExpensesData(data: FinancialData[]) {
  return {
    labels: data.map((d) => d.period),
    datasets: [
      {
        label: 'Total Revenue',
        data: data.map((d) => d.totalRevenue),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'Total Expenses',
        data: data.map((d) => d.totalExpenses),
        borderColor: '#ef5350',
        backgroundColor: 'rgba(239, 83, 80, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#ef5350',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };
}

export function prepareNetIncomeData(data: FinancialData[]) {
  return {
    labels: data.map((d) => d.period),
    datasets: [
      {
        label: 'Net Income',
        data: data.map((d) => d.netIncome),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };
}

export function prepareAssetsLiabilitiesData(data: FinancialData[]) {
  return {
    labels: data.map((d) => d.period),
    datasets: [
      {
        label: 'Total Assets',
        data: data.map((d) => d.totalAssets),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'Total Liabilities',
        data: data.map((d) => d.totalLiabilities),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'Shareholders Equity',
        data: data.map((d) => d.shareholdersEquity),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };
}

export function prepareIncomeBreakdownData(data: FinancialData[]) {
  const latestData = data[data.length - 1];
  return {
    labels: ['Interest Income', 'Non-Interest Income'],
    datasets: [
      {
        data: [latestData.interestIncome, latestData.nonInterestIncome],
        backgroundColor: ['#10b981', '#3b82f6'],
        borderColor: ['#fff', '#fff'],
        borderWidth: 2,
      },
    ],
  };
}

export function prepareExpenseBreakdownData(data: FinancialData[]) {
  const latestData = data[data.length - 1];
  return {
    labels: ['Interest Expense', 'Operating Expense', 'Provision for Losses'],
    datasets: [
      {
        data: [
          latestData.interestExpense,
          latestData.operatingExpense,
          latestData.provisionForLosses,
        ],
        backgroundColor: ['#ef5350', '#f59e0b', '#8b5cf6'],
        borderColor: ['#fff', '#fff', '#fff'],
        borderWidth: 2,
      },
    ],
  };
}

export function preparePerformanceMetricsData(data: FinancialData[]) {
  return {
    labels: data.map((d) => d.period),
    datasets: [
      {
        label: 'ROA (%)',
        data: data.map((d) => d.roa),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        yAxisID: 'y',
        pointRadius: 3,
        pointBackgroundColor: '#10b981',
      },
      {
        label: 'ROE (%)',
        data: data.map((d) => d.roe),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        yAxisID: 'y',
        pointRadius: 3,
        pointBackgroundColor: '#3b82f6',
      },
      {
        label: 'NIM (%)',
        data: data.map((d) => d.nim),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        yAxisID: 'y1',
        pointRadius: 3,
        pointBackgroundColor: '#f59e0b',
      },
    ],
  };
}

export function prepareLoansDepositsData(data: FinancialData[]) {
  return {
    labels: data.map((d) => d.period),
    datasets: [
      {
        label: 'Customer Deposits',
        data: data.map((d) => d.customerDeposits),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: '#06b6d4',
      },
      {
        label: 'Loans Outstanding',
        data: data.map((d) => d.loansOutstanding),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: '#8b5cf6',
      },
    ],
  };
}
