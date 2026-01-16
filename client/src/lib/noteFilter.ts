import { getAllNotes, RowNote } from './notesManager';

export interface NoteFilterOptions {
  keyword?: string;
  startDate?: number; // timestamp
  endDate?: number; // timestamp
  includeVersionHistory?: boolean;
}

export interface FilteredNoteData {
  period: string;
  note: RowNote;
  matchedVersions?: number[]; // version numbers that matched the keyword
}

/**
 * Filter notes by keyword (searches in current note and all versions)
 */
export const filterNotesByKeyword = (
  keyword: string,
  includeVersions: boolean = false
): FilteredNoteData[] => {
  const allNotes = getAllNotes();
  const searchTerm = keyword.toLowerCase().trim();

  if (!searchTerm) {
    return Object.entries(allNotes).map(([period, note]) => ({
      period,
      note,
    }));
  }

  const results: FilteredNoteData[] = [];

  Object.entries(allNotes).forEach(([period, noteData]) => {
    const currentNoteMatches = noteData.note
      .toLowerCase()
      .includes(searchTerm);

    let matchedVersions: number[] = [];
    if (includeVersions && noteData.versions) {
      matchedVersions = noteData.versions
        .filter((v) => v.content.toLowerCase().includes(searchTerm))
        .map((v) => v.version);
    }

    if (currentNoteMatches || matchedVersions.length > 0) {
      results.push({
        period,
        note: noteData,
        matchedVersions: matchedVersions.length > 0 ? matchedVersions : undefined,
      });
    }
  });

  return results;
};

/**
 * Filter notes by date range
 */
export const filterNotesByDateRange = (
  startDate: Date,
  endDate: Date
): FilteredNoteData[] => {
  const allNotes = getAllNotes();
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  const results: FilteredNoteData[] = [];

  Object.entries(allNotes).forEach(([period, noteData]) => {
    // Check if the note's last update is within the date range
    if (noteData.timestamp >= startTime && noteData.timestamp <= endTime) {
      results.push({
        period,
        note: noteData,
      });
    }
  });

  return results;
};

/**
 * Filter notes by both keyword and date range
 */
export const filterNotesByKeywordAndDateRange = (
  keyword: string,
  startDate: Date,
  endDate: Date,
  includeVersions: boolean = false
): FilteredNoteData[] => {
  const keywordFiltered = filterNotesByKeyword(keyword, includeVersions);
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  return keywordFiltered.filter((item) => {
    return (
      item.note.timestamp >= startTime && item.note.timestamp <= endTime
    );
  });
};

/**
 * Get notes for a specific date range only
 */
export const getNotesByDateRange = (
  startDate: Date,
  endDate: Date
): Record<string, RowNote> => {
  const filtered = filterNotesByDateRange(startDate, endDate);
  const result: Record<string, RowNote> = {};

  filtered.forEach((item) => {
    result[item.period] = item.note;
  });

  return result;
};

/**
 * Get notes matching a keyword only
 */
export const getNotesByKeyword = (
  keyword: string,
  includeVersions: boolean = false
): Record<string, RowNote> => {
  const filtered = filterNotesByKeyword(keyword, includeVersions);
  const result: Record<string, RowNote> = {};

  filtered.forEach((item) => {
    result[item.period] = item.note;
  });

  return result;
};

/**
 * Get notes matching both keyword and date range
 */
export const getNotesByKeywordAndDateRange = (
  keyword: string,
  startDate: Date,
  endDate: Date,
  includeVersions: boolean = false
): Record<string, RowNote> => {
  const filtered = filterNotesByKeywordAndDateRange(
    keyword,
    startDate,
    endDate,
    includeVersions
  );
  const result: Record<string, RowNote> = {};

  filtered.forEach((item) => {
    result[item.period] = item.note;
  });

  return result;
};

/**
 * Get count of notes matching filters
 */
export const getFilteredNotesCount = (
  options: NoteFilterOptions
): number => {
  let results: FilteredNoteData[] = [];

  if (options.keyword && options.startDate && options.endDate) {
    results = filterNotesByKeywordAndDateRange(
      options.keyword,
      new Date(options.startDate),
      new Date(options.endDate),
      options.includeVersionHistory
    );
  } else if (options.keyword) {
    results = filterNotesByKeyword(
      options.keyword,
      options.includeVersionHistory
    );
  } else if (options.startDate && options.endDate) {
    results = filterNotesByDateRange(
      new Date(options.startDate),
      new Date(options.endDate)
    );
  } else {
    results = Object.entries(getAllNotes()).map(([period, note]) => ({
      period,
      note,
    }));
  }

  return results.length;
};

/**
 * Format date for display
 */
export const formatDateForDisplay = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

/**
 * Get date range label for export filename
 */
export const getDateRangeLabel = (startDate?: Date, endDate?: Date): string => {
  if (!startDate || !endDate) {
    return 'all-periods';
  }

  const start = startDate.toISOString().split('T')[0];
  const end = endDate.toISOString().split('T')[0];
  return `${start}_to_${end}`;
};

/**
 * Get filter summary text
 */
export const getFilterSummaryText = (options: NoteFilterOptions): string => {
  const parts: string[] = [];

  if (options.keyword) {
    parts.push(`keyword: "${options.keyword}"`);
  }

  if (options.startDate && options.endDate) {
    const start = new Date(options.startDate).toLocaleDateString('en-US');
    const end = new Date(options.endDate).toLocaleDateString('en-US');
    parts.push(`date range: ${start} to ${end}`);
  }

  if (parts.length === 0) {
    return 'No filters applied';
  }

  return `Filtered by ${parts.join(' and ')}`;
};
