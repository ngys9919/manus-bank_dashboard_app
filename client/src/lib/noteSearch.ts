import { getAllNotes, getNoteTimestamp } from './notesManager';

export interface NoteSearchResult {
  period: string;
  note: string;
  timestamp: number;
  matchCount: number;
}

/**
 * Search across all saved notes for a specific keyword with optional date range filtering
 * @param keyword - The search term to find in notes
 * @param startDate - Optional start date for filtering notes
 * @param endDate - Optional end date for filtering notes
 * @returns Array of matching notes with their periods and match counts
 */
export function searchNotes(
  keyword: string,
  startDate?: Date,
  endDate?: Date
): NoteSearchResult[] {
  if (!keyword.trim()) {
    return [];
  }

  const results: NoteSearchResult[] = [];
  const searchTerm = keyword.toLowerCase();
  const allNotes = getAllNotes();
  
  // Search through all stored notes
  for (const [period, noteData] of Object.entries(allNotes)) {
    if (noteData && noteData.note) {
      const noteText = noteData.note.toLowerCase();
      const matchCount = (noteText.match(new RegExp(searchTerm, 'g')) || []).length;
      
      if (matchCount > 0) {
        // Check if note is within the date range (if specified)
        if (startDate || endDate) {
          const noteDate = new Date(noteData.timestamp);
          
          if (startDate && noteDate < startDate) {
            continue;
          }
          
          if (endDate && noteDate > endDate) {
            continue;
          }
        }

        results.push({
          period,
          note: noteData.note,
          timestamp: noteData.timestamp,
          matchCount,
        });
      }
    }
  }
  
  // Sort by match count (descending) and then by period (descending)
  results.sort((a, b) => {
    if (b.matchCount !== a.matchCount) {
      return b.matchCount - a.matchCount;
    }
    return b.period.localeCompare(a.period);
  });
  
  return results;
}

/**
 * Highlight search term in note text
 * @param text - The note text
 * @param keyword - The search term to highlight
 * @returns HTML string with highlighted matches
 */
export function highlightMatches(text: string, keyword: string): string {
  if (!keyword.trim()) {
    return text;
  }
  
  const regex = new RegExp(`(${keyword})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

/**
 * Format timestamp to readable date string
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
