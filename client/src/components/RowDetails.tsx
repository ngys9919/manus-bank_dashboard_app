import { ChevronDown } from 'lucide-react';
import type { FinancialData } from '@/lib/dataParser';
import { formatCurrency, formatPercent } from '@/lib/dataParser';

interface RowDetailsProps {
  data: FinancialData;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function RowDetails({ data, isExpanded, onToggle }: RowDetailsProps) {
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

              <div className="pt-4 border-t border-gray-300">
                <p className="text-xs text-gray-500">
                  Period: <span className="font-semibold text-gray-700">{data.period}</span>
                </p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
