import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FinancialData } from '@/lib/dataParser';
import { formatCurrency, formatPercent } from '@/lib/dataParser';

interface DataTableProps {
  data: FinancialData[];
}

type SortField = keyof FinancialData;
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

export default function DataTable({ data }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>('period');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });

    return sorted;
  }, [data, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = sortedData.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    const headers = [
      'Period',
      'Year',
      'Quarter',
      'Total Revenue',
      'Total Expenses',
      'Net Income',
      'Total Assets',
      'Total Liabilities',
      'Shareholders Equity',
      'Customer Deposits',
      'Loans Outstanding',
      'Interest Income',
      'Non-Interest Income',
      'Interest Expense',
      'Operating Expense',
      'Provision for Losses',
      'ROA',
      'ROE',
      'NIM',
    ];

    const rows = sortedData.map((row) => [
      row.period,
      row.year,
      row.quarter,
      row.totalRevenue,
      row.totalExpenses,
      row.netIncome,
      row.totalAssets,
      row.totalLiabilities,
      row.shareholdersEquity,
      row.customerDeposits,
      row.loansOutstanding,
      row.interestIncome,
      row.nonInterestIncome,
      row.interestExpense,
      row.operatingExpense,
      row.provisionForLosses,
      row.roa,
      row.roe,
      row.nim,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financial-data-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <div className="w-4 h-4 opacity-30" />;
    }
    return sortDirection === 'asc' ? (
      <ChevronUp size={16} />
    ) : (
      <ChevronDown size={16} />
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Raw Data View</h3>
        <Button
          onClick={handleExportCSV}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download size={16} />
          Export CSV
        </Button>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th
                className="px-4 py-3 text-left font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('period')}
              >
                <div className="flex items-center gap-2">
                  Period
                  <SortIcon field="period" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('totalRevenue')}
              >
                <div className="flex items-center justify-end gap-2">
                  Revenue
                  <SortIcon field="totalRevenue" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('totalExpenses')}
              >
                <div className="flex items-center justify-end gap-2">
                  Expenses
                  <SortIcon field="totalExpenses" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('netIncome')}
              >
                <div className="flex items-center justify-end gap-2">
                  Net Income
                  <SortIcon field="netIncome" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('totalAssets')}
              >
                <div className="flex items-center justify-end gap-2">
                  Total Assets
                  <SortIcon field="totalAssets" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('shareholdersEquity')}
              >
                <div className="flex items-center justify-end gap-2">
                  Equity
                  <SortIcon field="shareholdersEquity" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('roa')}
              >
                <div className="flex items-center justify-end gap-2">
                  ROA
                  <SortIcon field="roa" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('roe')}
              >
                <div className="flex items-center justify-end gap-2">
                  ROE
                  <SortIcon field="roe" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('nim')}
              >
                <div className="flex items-center justify-end gap-2">
                  NIM
                  <SortIcon field="nim" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, idx) => (
              <tr
                key={idx}
                className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-gray-900">
                  {row.period}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatCurrency(row.totalRevenue)}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatCurrency(row.totalExpenses)}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                  {formatCurrency(row.netIncome)}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatCurrency(row.totalAssets)}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatCurrency(row.shareholdersEquity)}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatPercent(row.roa)}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatPercent(row.roe)}
                </td>
                <td className="px-4 py-3 text-right text-gray-700">
                  {formatPercent(row.nim)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, sortedData.length)} of{' '}
          {sortedData.length} rows
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            variant="outline"
            size="sm"
          >
            Previous
          </Button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                onClick={() => setCurrentPage(page)}
                variant={currentPage === page ? 'default' : 'outline'}
                size="sm"
                className="w-10"
              >
                {page}
              </Button>
            ))}
          </div>
          <Button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            variant="outline"
            size="sm"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
