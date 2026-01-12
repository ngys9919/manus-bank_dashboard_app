import { FinancialData } from './dataParser';
import * as XLSX from 'xlsx';

/**
 * Export data as CSV format
 */
export const exportAsCSV = (data: FinancialData[], filename: string = 'financial_data.csv') => {
  const headers = [
    'Period',
    'Revenue',
    'Expenses',
    'Net Income',
    'Total Assets',
    'Equity',
    'Customer Deposits',
    'Loans Outstanding',
    'Total Liabilities',
    'Interest Income',
    'Non-Interest Income',
    'Interest Expense',
    'Operating Expense',
    'Provision for Losses',
    'ROA',
    'ROE',
    'NIM',
    'Efficiency Ratio',
    'Loan-to-Deposit Ratio'
  ];

  const rows = data.map(row => [
    row.period,
    row.totalRevenue,
    row.totalExpenses,
    row.netIncome,
    row.totalAssets,
    row.shareholdersEquity,
    row.customerDeposits,
    row.loansOutstanding,
    row.totalLiabilities,
    row.interestIncome,
    row.nonInterestIncome,
    row.interestExpense,
    row.operatingExpense,
    row.provisionForLosses,
    row.roa,
    row.roe,
    row.nim,
    row.efficiencyRatio,
    row.loanToDepositRatio
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadFile(blob, filename);
};

/**
 * Export data as Excel format
 */
export const exportAsExcel = (data: FinancialData[], filename: string = 'financial_data.xlsx') => {
  const formattedData = data.map(row => ({
    'Period': row.period,
    'Revenue': row.totalRevenue,
    'Expenses': row.totalExpenses,
    'Net Income': row.netIncome,
    'Total Assets': row.totalAssets,
    'Equity': row.shareholdersEquity,
    'Customer Deposits': row.customerDeposits,
    'Loans Outstanding': row.loansOutstanding,
    'Total Liabilities': row.totalLiabilities,
    'Interest Income': row.interestIncome,
    'Non-Interest Income': row.nonInterestIncome,
    'Interest Expense': row.interestExpense,
    'Operating Expense': row.operatingExpense,
    'Provision for Losses': row.provisionForLosses,
    'ROA (%)': row.roa,
    'ROE (%)': row.roe,
    'NIM (%)': row.nim,
    'Efficiency Ratio (%)': row.efficiencyRatio,
    'Loan-to-Deposit Ratio (%)': row.loanToDepositRatio
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Data');

  // Set column widths
  const columnWidths = [
    { wch: 12 }, // Period
    { wch: 12 }, // Revenue
    { wch: 12 }, // Expenses
    { wch: 12 }, // Net Income
    { wch: 14 }, // Total Assets
    { wch: 12 }, // Equity
    { wch: 16 }, // Customer Deposits
    { wch: 16 }, // Loans Outstanding
    { wch: 14 }, // Total Liabilities
    { wch: 14 }, // Interest Income
    { wch: 16 }, // Non-Interest Income
    { wch: 14 }, // Interest Expense
    { wch: 16 }, // Operating Expense
    { wch: 16 }, // Provision for Losses
    { wch: 10 }, // ROA
    { wch: 10 }, // ROE
    { wch: 10 }, // NIM
    { wch: 16 }, // Efficiency Ratio
    { wch: 18 }  // Loan-to-Deposit Ratio
  ];
  worksheet['!cols'] = columnWidths;

  XLSX.writeFile(workbook, filename);
};

/**
 * Export data as JSON format
 */
export const exportAsJSON = (data: FinancialData[], filename: string = 'financial_data.json') => {
  const formattedData = {
    exportDate: new Date().toISOString(),
    totalRecords: data.length,
    data: data.map(row => ({
      period: row.period,
      revenue: row.totalRevenue,
      expenses: row.totalExpenses,
      netIncome: row.netIncome,
      totalAssets: row.totalAssets,
      equity: row.shareholdersEquity,
      customerDeposits: row.customerDeposits,
      loansOutstanding: row.loansOutstanding,
      totalLiabilities: row.totalLiabilities,
      incomeStatement: {
        interestIncome: row.interestIncome,
        nonInterestIncome: row.nonInterestIncome,
        interestExpense: row.interestExpense,
        operatingExpense: row.operatingExpense,
        provisionForLosses: row.provisionForLosses
      },
      financialRatios: {
        roa: row.roa,
        roe: row.roe,
        nim: row.nim,
        efficiencyRatio: row.efficiencyRatio,
        loanToDepositRatio: row.loanToDepositRatio
      }
    }))
  };

  const json = JSON.stringify(formattedData, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  downloadFile(blob, filename);
};

/**
 * Helper function to download a file
 */
const downloadFile = (blob: Blob, filename: string) => {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Generate filename with date range
 */
export const generateFilename = (format: 'csv' | 'xlsx' | 'json', startDate?: string, endDate?: string): string => {
  const timestamp = new Date().toISOString().split('T')[0];
  const dateRange = startDate && endDate ? `_${startDate}_to_${endDate}` : '';
  const extension = format === 'xlsx' ? 'xlsx' : format;
  return `financial_data${dateRange}_${timestamp}.${extension}`;
};
