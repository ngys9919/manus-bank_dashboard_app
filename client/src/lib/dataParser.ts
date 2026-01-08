export interface FinancialData {
  year: number;
  quarter: string;
  period: string;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  totalAssets: number;
  totalLiabilities: number;
  shareholdersEquity: number;
  customerDeposits: number;
  loansOutstanding: number;
  interestIncome: number;
  nonInterestIncome: number;
  interestExpense: number;
  operatingExpense: number;
  provisionForLosses: number;
  roa: number;
  roe: number;
  nim: number;
  efficiencyRatio: number;
  loanToDepositRatio: number;
}

export async function loadFinancialData(): Promise<FinancialData[]> {
  try {
    const response = await fetch('/data/bank_financial_data.csv');
    const csv = await response.text();
    const lines = csv.trim().split('\n');
    const headers = lines[0].split(',');

    const data: FinancialData[] = lines.slice(1).map((line) => {
      const values = line.split(',');
      return {
        year: parseInt(values[0]),
        quarter: values[1],
        period: values[2],
        totalRevenue: parseFloat(values[3]),
        totalExpenses: parseFloat(values[4]),
        netIncome: parseFloat(values[5]),
        totalAssets: parseFloat(values[6]),
        totalLiabilities: parseFloat(values[7]),
        shareholdersEquity: parseFloat(values[8]),
        customerDeposits: parseFloat(values[9]),
        loansOutstanding: parseFloat(values[10]),
        interestIncome: parseFloat(values[11]),
        nonInterestIncome: parseFloat(values[12]),
        interestExpense: parseFloat(values[13]),
        operatingExpense: parseFloat(values[14]),
        provisionForLosses: parseFloat(values[15]),
        roa: parseFloat(values[16]),
        roe: parseFloat(values[17]),
        nim: parseFloat(values[18]),
        efficiencyRatio: parseFloat(values[19]),
        loanToDepositRatio: parseFloat(values[20]),
      };
    });

    return data;
  } catch (error) {
    console.error('Error loading financial data:', error);
    return [];
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function calculateTrend(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}
