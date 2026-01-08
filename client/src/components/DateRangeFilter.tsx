import { useState, useMemo, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FinancialData } from '@/lib/dataParser';

interface DateRangeFilterProps {
  data: FinancialData[];
  onFilterChange: (startIndex: number, endIndex: number) => void;
}

export default function DateRangeFilter({
  data,
  onFilterChange,
}: DateRangeFilterProps) {
  const [startYear, setStartYear] = useState(2020);
  const [startQuarter, setStartQuarter] = useState('Q1');
  const [endYear, setEndYear] = useState(2025);
  const [endQuarter, setEndQuarter] = useState('Q4');

  // Extract unique years and quarters from data
  const years = useMemo(() => {
    const uniqueYears = new Set(data.map((d) => d.year));
    return Array.from(uniqueYears).sort();
  }, [data]);

  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

  // Find indices based on selected date range
  const startIndex = useMemo(() => {
    return data.findIndex(
      (d) => d.year === startYear && d.quarter === startQuarter
    );
  }, [data, startYear, startQuarter]);

  const endIndex = useMemo(() => {
    const idx = data.findIndex(
      (d) => d.year === endYear && d.quarter === endQuarter
    );
    return idx === -1 ? data.length - 1 : idx;
  }, [data, endYear, endQuarter]);

  // Trigger callback when filter changes
  const handleFilterChange = () => {
    if (startIndex !== -1) {
      onFilterChange(startIndex, endIndex);
    }
  };

  const handleStartYearChange = (year: number) => {
    setStartYear(year);
  };

  const handleStartQuarterChange = (quarter: string) => {
    setStartQuarter(quarter);
  };

  const handleEndYearChange = (year: number) => {
    setEndYear(year);
  };

  const handleEndQuarterChange = (quarter: string) => {
    setEndQuarter(quarter);
  };

  // Call filter change whenever selections change
  useEffect(() => {
    handleFilterChange();
  }, [startYear, startQuarter, endYear, endQuarter]);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Filter by Date Range
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Start Year */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Year
          </label>
          <div className="relative">
            <select
              value={startYear}
              onChange={(e) => handleStartYearChange(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 appearance-none cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
          </div>
        </div>

        {/* Start Quarter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Quarter
          </label>
          <div className="relative">
            <select
              value={startQuarter}
              onChange={(e) => handleStartQuarterChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 appearance-none cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {quarters.map((quarter) => (
                <option key={quarter} value={quarter}>
                  {quarter}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
          </div>
        </div>

        {/* End Year */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Year
          </label>
          <div className="relative">
            <select
              value={endYear}
              onChange={(e) => handleEndYearChange(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 appearance-none cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
          </div>
        </div>

        {/* End Quarter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Quarter
          </label>
          <div className="relative">
            <select
              value={endQuarter}
              onChange={(e) => handleEndQuarterChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 appearance-none cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {quarters.map((quarter) => (
                <option key={quarter} value={quarter}>
                  {quarter}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
          </div>
        </div>
      </div>

      {/* Filter Info */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          Showing data from <span className="font-semibold">{startYear} {startQuarter}</span> to{' '}
          <span className="font-semibold">{endYear} {endQuarter}</span> ({endIndex - startIndex + 1} quarters)
        </p>
      </div>
    </div>
  );
}
