import type { FinancialData } from './dataParser';

export interface DateRange {
  startYear: number;
  startQuarter: string;
  endYear: number;
  endQuarter: string;
}

/**
 * Calculate the last year's date range (4 quarters back from the latest quarter)
 */
export function getLastYearRange(data: FinancialData[]): DateRange | null {
  if (data.length < 5) return null;

  const latestData = data[data.length - 1];
  const latestYear = latestData.year;
  const latestQuarter = latestData.quarter;

  // Get the same quarter from last year
  const lastYearData = data.find(
    (d) => d.year === latestYear - 1 && d.quarter === latestQuarter
  );

  if (!lastYearData) return null;

  return {
    startYear: latestYear - 1,
    startQuarter: latestQuarter,
    endYear: latestYear,
    endQuarter: latestQuarter,
  };
}

/**
 * Calculate the last quarter's date range (single quarter)
 */
export function getLastQuarterRange(data: FinancialData[]): DateRange | null {
  if (data.length < 2) return null;

  const latestData = data[data.length - 1];
  const previousData = data[data.length - 2];

  return {
    startYear: previousData.year,
    startQuarter: previousData.quarter,
    endYear: previousData.year,
    endQuarter: previousData.quarter,
  };
}

/**
 * Calculate Year-to-Date range (from Q1 of current year to latest quarter)
 */
export function getYearToDateRange(data: FinancialData[]): DateRange | null {
  if (data.length === 0) return null;

  const latestData = data[data.length - 1];
  const latestYear = latestData.year;

  // Find Q1 of the current year
  const q1Data = data.find((d) => d.year === latestYear && d.quarter === 'Q1');

  if (!q1Data) return null;

  return {
    startYear: latestYear,
    startQuarter: 'Q1',
    endYear: latestYear,
    endQuarter: latestData.quarter,
  };
}

/**
 * Get all data (full range)
 */
export function getAllDataRange(data: FinancialData[]): DateRange | null {
  if (data.length === 0) return null;

  const firstData = data[0];
  const lastData = data[data.length - 1];

  return {
    startYear: firstData.year,
    startQuarter: firstData.quarter,
    endYear: lastData.year,
    endQuarter: lastData.quarter,
  };
}

/**
 * Find the indices for a given date range
 */
export function findDateRangeIndices(
  data: FinancialData[],
  range: DateRange
): { startIndex: number; endIndex: number } | null {
  const startIndex = data.findIndex(
    (d) => d.year === range.startYear && d.quarter === range.startQuarter
  );

  const endIndex = data.findIndex(
    (d) => d.year === range.endYear && d.quarter === range.endQuarter
  );

  if (startIndex === -1 || endIndex === -1) return null;

  return { startIndex, endIndex };
}
