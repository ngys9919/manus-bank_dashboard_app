import { ChevronDown, Save, Trash2, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { FinancialData } from '@/lib/dataParser';
import { formatCurrency, formatPercent } from '@/lib/dataParser';
import { getNoteForPeriod, saveNote, deleteNote, getNoteTimestamp } from '@/lib/notesManager';

interface RowDetailsProps {
  data: FinancialData;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function RowDetails({ data, isExpanded, onToggle }: RowDetailsProps) {
  const [noteText, setNoteText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [noteTimestamp, setNoteTimestamp] = useState<number | null>(null);

  useEffect(() => {
    // Load note and timestamp when component mounts or data changes
    const savedNote = getNoteForPeriod(data.period);
    const timestamp = getNoteTimestamp(data.period);
    setNoteText(savedNote);
    setNoteTimestamp(timestamp);
  }, [data.period]);

  const handleSaveNote = () => {
    setIsSaving(true);
    saveNote(data.period, noteText);
    setNoteTimestamp(Date.now());
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleDeleteNote = () => {
    deleteNote(data.period);
    setNoteText('');
    setNoteTimestamp(null);
  };

  const formatTimestamp = (timestamp: number | null): string => {
    if (!timestamp) return 'No saved notes';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const detailSections = [
    {
      title: 'Income Statement',
      items: [
        { label: 'Interest Income', value: data.interestIncome, format: 'currency' },
        { label: 'Non-Interest Income', value: data.nonInterestIncome, format: 'currency' },
        { label: 'Total Revenue', value: data.totalRevenue, format: 'currency' },
        { label: 'Interest Expense', value: data.interestExpense, format: 'currency' },
        { label: 'Operating Expense', value: data.operatingExpense, format: 'currency' },
        { label: 'Provision for Losses', value: data.provisionForLosses, format: 'currency' },
        { label: 'Total Expenses', value: data.totalExpenses, format: 'currency' },
        { label: 'Net Income', value: data.netIncome, format: 'currency', highlight: true },
      ],
    },
    {
      title: 'Balance Sheet',
      items: [
        { label: 'Total Assets', value: data.totalAssets, format: 'currency' },
        { label: 'Customer Deposits', value: data.customerDeposits, format: 'currency' },
        { label: 'Loans Outstanding', value: data.loansOutstanding, format: 'currency' },
        { label: 'Total Liabilities', value: data.totalLiabilities, format: 'currency' },
        { label: 'Shareholders Equity', value: data.shareholdersEquity, format: 'currency', highlight: true },
      ],
    },
    {
      title: 'Financial Ratios & Metrics',
      items: [
        { label: 'Return on Assets (ROA)', value: data.roa, format: 'percent' },
        { label: 'Return on Equity (ROE)', value: data.roe, format: 'percent' },
        { label: 'Net Interest Margin (NIM)', value: data.nim, format: 'percent' },
        { label: 'Efficiency Ratio', value: data.efficiencyRatio, format: 'percent' },
        { label: 'Loan-to-Deposit Ratio', value: data.loanToDepositRatio, format: 'percent' },
      ],
    },
  ];

  const formatValue = (value: number, format: string) => {
    if (format === 'currency') {
      return formatCurrency(value);
    }
    if (format === 'percent') {
      return formatPercent(value);
    }
    return value.toString();
  };

  return (
    <>
      <tr className="border-b border-gray-200">
        <td colSpan={100} className="px-4 py-3">
          <button
            onClick={onToggle}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            <ChevronDown
              size={18}
              className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
            {isExpanded ? 'Hide Details' : 'Show Details'}
          </button>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-blue-50 border-b border-gray-200">
          <td colSpan={100} className="px-4 py-6">
            <div className="space-y-8">
              {detailSections.map((section) => (
                <div key={section.title}>
                  <h4 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-300">
                    {section.title}
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {section.items.map((item) => (
                      <div key={item.label} className="space-y-1">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                          {item.label}
                        </p>
                        <p
                          className={`text-sm font-semibold ${
                            item.highlight
                              ? 'text-emerald-600'
                              : 'text-gray-900'
                          }`}
                        >
                          {formatValue(item.value, item.format)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="pt-6 border-t border-gray-300 space-y-4">
                <div>
                  <p className="text-xs text-gray-500">
                    Period: <span className="font-semibold text-gray-700">{data.period}</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-semibold text-gray-900">
                      📝 Add Notes
                    </label>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={14} />
                      <span>{formatTimestamp(noteTimestamp)}</span>
                    </div>
                  </div>
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add your annotations, observations, or comments about this quarter..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                    rows={3}
                  />
                  <div className="flex gap-2 justify-end">
                    {noteText && (
                      <button
                        onClick={handleDeleteNote}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 size={14} />
                        Clear
                      </button>
                    )}
                    <button
                      onClick={handleSaveNote}
                      disabled={isSaving}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 rounded-md transition-colors"
                    >
                      <Save size={14} />
                      {isSaving ? 'Saving...' : 'Save Note'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
