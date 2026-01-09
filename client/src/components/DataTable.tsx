import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Download, Settings, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import type { FinancialData } from '@/lib/dataParser';
import { formatCurrency, formatPercent } from '@/lib/dataParser';

interface DataTableProps {
  data: FinancialData[];
}

type SortField = keyof FinancialData;
type SortDirection = 'asc' | 'desc';

interface ColumnConfig {
  key: keyof FinancialData;
  label: string;
  visible: boolean;
  formatter: (value: any) => string;
}

const ITEMS_PER_PAGE = 10;

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { key: 'period', label: 'Period', visible: true, formatter: (v) => v },
  {
    key: 'totalRevenue',
    label: 'Revenue',
    visible: true,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'totalExpenses',
    label: 'Expenses',
    visible: true,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'netIncome',
    label: 'Net Income',
    visible: true,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'totalAssets',
    label: 'Total Assets',
    visible: true,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'shareholdersEquity',
    label: 'Equity',
    visible: true,
    formatter: (v) => formatCurrency(v),
  },
  { key: 'roa', label: 'ROA', visible: false, formatter: (v) => formatPercent(v) },
  { key: 'roe', label: 'ROE', visible: false, formatter: (v) => formatPercent(v) },
  { key: 'nim', label: 'NIM', visible: false, formatter: (v) => formatPercent(v) },
  {
    key: 'customerDeposits',
    label: 'Customer Deposits',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'loansOutstanding',
    label: 'Loans Outstanding',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'totalLiabilities',
    label: 'Total Liabilities',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'interestIncome',
    label: 'Interest Income',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'nonInterestIncome',
    label: 'Non-Interest Income',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'interestExpense',
    label: 'Interest Expense',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'operatingExpense',
    label: 'Operating Expense',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'provisionForLosses',
    label: 'Provision for Losses',
    visible: false,
    formatter: (v) => formatCurrency(v),
  },
  {
    key: 'efficiencyRatio',
    label: 'Efficiency Ratio',
    visible: false,
    formatter: (v) => formatPercent(v),
  },
  {
    key: 'loanToDepositRatio',
    label: 'Loan-to-Deposit Ratio',
    visible: false,
    formatter: (v) => formatPercent(v),
  },
];

export default function DataTable({ data }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>('period');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [columns, setColumns] = useState<ColumnConfig[]>(DEFAULT_COLUMNS);
  const [searchQuery, setSearchQuery] = useState('');

  const visibleColumns = useMemo(
    () => columns.filter((col) => col.visible),
    [columns]
  );

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;

    const query = searchQuery.toLowerCase();
    return data.filter((row) => {
      return visibleColumns.some((col) => {
        const value = row[col.key];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(query);
        }
        if (typeof value === 'number') {
          return value.toString().includes(query);
        }
        return false;
      });
    });
  }, [data, searchQuery, visibleColumns]);

  const sortedData = useMemo(() => {
    const sorted = [...filteredData].sort((a, b) => {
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
  }, [filteredData, sortField, sortDirection]);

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

  const handleColumnToggle = (key: keyof FinancialData) => {
    setColumns((prevColumns) =>
      prevColumns.map((col) =>
        col.key === key ? { ...col, visible: !col.visible } : col
      )
    );
  };

  const handleExportCSV = () => {
    const headers = visibleColumns.map((col) => col.label);

    const rows = sortedData.map((row) =>
      visibleColumns.map((col) => row[col.key])
    );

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
        <div className="flex gap-2 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search rows..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10 pr-10 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Settings size={16} />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Show/Hide Columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-64 overflow-y-auto p-2 space-y-2">
                {columns.map((column) => (
                  <div key={column.key} className="flex items-center gap-2">
                    <Checkbox
                      id={`col-${column.key}`}
                      checked={column.visible}
                      onCheckedChange={() => handleColumnToggle(column.key)}
                    />
                    <label
                      htmlFor={`col-${column.key}`}
                      className="text-sm font-medium cursor-pointer flex-1"
                    >
                      {column.label}
                    </label>
                  </div>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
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
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {visibleColumns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-3 font-semibold text-gray-700 cursor-pointer hover:bg-gray-100 ${
                    column.key === 'period' ? 'text-left' : 'text-right'
                  }`}
                  onClick={() => handleSort(column.key)}
                >
                  <div
                    className={`flex items-center gap-2 ${
                      column.key === 'period' ? 'justify-start' : 'justify-end'
                    }`}
                  >
                    {column.label}
                    <SortIcon field={column.key} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, idx) => (
              <tr
                key={idx}
                className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
              >
                {visibleColumns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3 ${
                      column.key === 'period'
                        ? 'font-medium text-gray-900'
                        : 'text-gray-700'
                    } ${
                      column.key === 'netIncome'
                        ? 'font-semibold text-emerald-600'
                        : ''
                    } ${column.key === 'period' ? 'text-left' : 'text-right'}`}
                  >
                    {column.formatter(row[column.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {searchQuery && (
            <>
              Found {sortedData.length} of {data.length} rows •{' '}
            </>
          )}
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
          <div className="flex gap-2">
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
