import React, { useState, useMemo } from 'react';
import NoteExportFilter from '@/components/NoteExportFilter';
import { AuditTrailExportButton } from '@/components/AuditTrailExportButton';
import { recordAuditEvent } from '@/lib/auditTrail';
import { ChevronUp, ChevronDown, Download, Settings, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import type { FinancialData } from '@/lib/dataParser';
import { formatCurrency, formatPercent } from '@/lib/dataParser';
import { exportAsCSV, exportAsExcel, exportAsJSON, generateFilename } from '@/lib/exportData';
import { saveNote, getNoteTimestamp, getNoteForPeriod, getAllNotes } from '@/lib/notesManager';
import NoteVersionHistory from '@/components/NoteVersionHistory';
import NoteExportButton from '@/components/NoteExportButton';
import { NoteTagSelector } from '@/components/NoteTagSelector';
import { NoteTagFilter } from '@/components/NoteTagFilter';

interface DataTableProps {
  data: FinancialData[];
}

type SortField = keyof FinancialData;
type SortDirection = 'asc' | 'desc';
type RowId = string;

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
  const [selectedRows, setSelectedRows] = useState<Set<RowId>>(new Set());
  const [expandedRowId, setExpandedRowId] = useState<RowId | null>(null);
  const [notes, setNotes] = useState<{ [key: string]: string }>({});
  const [noteTimestamps, setNoteTimestamps] = useState<{ [key: string]: string | number | null }>({});
  const [noteTags, setNoteTags] = useState<{ [key: string]: string[] }>({});
  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);
  const [filterMode, setFilterMode] = useState<'any' | 'all'>('any');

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

  const getRowId = (index: number): RowId => `row-${index}`;

  const allRowIds = useMemo(
    () => new Set(paginatedData.map((_, idx) => getRowId(startIndex + idx))),
    [paginatedData, startIndex]
  );

  const isAllSelected = useMemo(
    () => allRowIds.size > 0 && Array.from(allRowIds).every(id => selectedRows.has(id)),
    [allRowIds, selectedRows]
  );

  const isIndeterminate = useMemo(
    () => selectedRows.size > 0 && !isAllSelected,
    [selectedRows, isAllSelected]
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

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(Array.from(allRowIds)));
    }
  };

  const handleSelectRow = (rowId: RowId) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(rowId)) {
      newSelected.delete(rowId);
    } else {
      newSelected.add(rowId);
    }
    setSelectedRows(newSelected);
  };

  const handleExportSelected = () => {
    const selectedIndices = Array.from(selectedRows)
      .map(id => parseInt(id.split('-')[1]))
      .sort((a, b) => a - b);

    const selectedData = selectedIndices.map(idx => sortedData[idx]);
    const headers = visibleColumns.map((col) => col.label);

    const rows = selectedData.map((row) =>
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
    link.download = `financial-data-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    setSelectedRows(new Set());
  };

  const handleExportFormat = (format: 'csv' | 'xlsx' | 'json') => {
    const filename = generateFilename(format, data[0]?.period, data[data.length - 1]?.period);
    switch (format) {
      case 'csv':
        exportAsCSV(sortedData, filename);
        break;
      case 'xlsx':
        exportAsExcel(sortedData, filename);
        break;
      case 'json':
        exportAsJSON(sortedData, filename);
        break;
    }
  };

  const handleClearSelection = () => {
    setSelectedRows(new Set());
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
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold text-gray-900">Raw Data View</h3>
          {selectedRows.size > 0 && (
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-md">
              <span className="text-sm font-medium text-blue-900">
                {selectedRows.size} selected
              </span>
              <button
                onClick={handleClearSelection}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear
              </button>
            </div>
          )}
        </div>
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Download size={16} />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Format</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <button
                onClick={() => handleExportFormat('csv')}
                className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded cursor-pointer"
              >
                CSV (.csv)
              </button>
              <button
                onClick={() => handleExportFormat('xlsx')}
                className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded cursor-pointer"
              >
                Excel (.xlsx)
              </button>
              <button
                onClick={() => handleExportFormat('json')}
                className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded cursor-pointer"
              >
                JSON (.json)
              </button>
            </DropdownMenuContent>
          </DropdownMenu>
          {selectedRows.size > 0 && (
            <Button
              onClick={handleExportSelected}
              variant="default"
              size="sm"
              className="gap-2 bg-emerald-600 hover:bg-emerald-700"
            >
              <Download size={16} />
              Export Selected
            </Button>
          )}
          <NoteExportButton showLabel={true} />
          <AuditTrailExportButton showLabel={true} />
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 w-12">
                <Checkbox
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) {
                      (el as any).indeterminate = isIndeterminate;
                    }
                  }}
                  onCheckedChange={handleSelectAll}
                />
              </th>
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
              <th className="px-4 py-3 w-20 text-left font-semibold text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, idx) => {
              const rowId = getRowId(startIndex + idx);
              const isSelected = selectedRows.has(rowId);
              const isExpanded = expandedRowId === rowId;
              return (
                <React.Fragment key={idx}>
                  <tr
                    className={`border-b border-gray-200 transition-colors ${
                      isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-4 py-3 w-12">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleSelectRow(rowId)}
                      />
                    </td>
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
                    <td className="px-4 py-3 w-20">
                      <button
                        onClick={() =>
                          setExpandedRowId(isExpanded ? null : rowId)
                        }
                        className="text-blue-600 hover:text-blue-800 font-medium transition-colors text-sm"
                      >
                        {isExpanded ? 'Hide' : 'Details'}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-blue-50 border-b border-gray-200">
                      <td colSpan={visibleColumns.length + 2} className="px-4 py-6">
                        <div className="space-y-8">
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-300">
                              Income Statement
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Interest Income
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.interestIncome)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Non-Interest Income
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.nonInterestIncome)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Interest Expense
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.interestExpense)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Operating Expense
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.operatingExpense)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Provision for Losses
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.provisionForLosses)}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-300">
                              Balance Sheet
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Customer Deposits
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.customerDeposits)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Loans Outstanding
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.loansOutstanding)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Total Liabilities
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(row.totalLiabilities)}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-300">
                              Financial Ratios
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  ROA
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatPercent(row.roa)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  ROE
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatPercent(row.roe)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  NIM
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatPercent(row.nim)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Efficiency Ratio
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatPercent(row.efficiencyRatio)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Loan-to-Deposit Ratio
                                </p>
                                <p className="text-sm font-semibold text-gray-900">
                                  {formatPercent(row.loanToDepositRatio)}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-300">
                              Notes
                            </h4>
                            <div className="space-y-3">
                              <textarea
                                value={notes[rowId] || ''}
                                onChange={(e) => setNotes({...notes, [rowId]: e.target.value})}
                                placeholder="Add your annotations here..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-24 resize-none"
                              />
                              <NoteTagSelector
                                tags={noteTags[rowId] || []}
                                onTagsChange={(tags) => setNoteTags({...noteTags, [rowId]: tags})}
                              />
                              <div className="flex gap-2 items-center justify-between">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => {
                                      const previousNote = getNoteForPeriod(rowId);
                                      const newNote = notes[rowId] || '';
                                      saveNote(rowId, newNote);
                                      const timestamp = getNoteTimestamp(rowId);
                                      setNoteTimestamps({...noteTimestamps, [rowId]: timestamp || ''});
                                      const allNotesData = getAllNotes();
                                      if (allNotesData[rowId]) {
                                        allNotesData[rowId].tags = noteTags[rowId] || [];
                                        localStorage.setItem('bank_dashboard_notes', JSON.stringify(allNotesData));
                                      }
                                      recordAuditEvent(rowId, previousNote ? 'update' : 'create', previousNote, newNote);
                                    }}
                                    className="px-3 py-1.5 bg-emerald-600 text-white text-sm font-medium rounded hover:bg-emerald-700 transition-colors"
                                  >
                                    Save Note
                                  </button>
                                  <button
                                    onClick={() => {
                                      const previousNote = getNoteForPeriod(rowId);
                                      setNotes({...notes, [rowId]: ''});
                                      saveNote(rowId, '');
                                      setNoteTimestamps({...noteTimestamps, [rowId]: ''});
                                      recordAuditEvent(rowId, 'delete', previousNote, '');
                                    }}
                                    className="px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700 transition-colors"
                                  >
                                    Clear
                                  </button>
                                  <NoteExportButton period={rowId} variant="outline" size="sm" showLabel={true} />
                                </div>
                                {noteTimestamps[rowId] && (
                                  <p className="text-xs text-gray-500">
                                    Last saved: {String(noteTimestamps[rowId])}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-300">
                              Filter Notes by Tags
                            </h4>
                            <NoteTagFilter
                              selectedTags={selectedFilterTags}
                              onTagsChange={setSelectedFilterTags}
                              filterMode={filterMode}
                              onFilterModeChange={setFilterMode}
                            />
                          </div>
                          <NoteVersionHistory period={rowId} onRevert={() => {
                            const note = getNoteForPeriod(rowId);
                            setNotes({...notes, [rowId]: note});
                          }} />
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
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
