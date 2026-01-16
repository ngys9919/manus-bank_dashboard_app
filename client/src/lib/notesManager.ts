/**
 * Notes Manager - Handles persistent storage and retrieval of user annotations with version history
 * Uses localStorage to persist notes and their version history across browser sessions
 */

const NOTES_STORAGE_KEY = 'bank_dashboard_notes';
const NOTES_HISTORY_KEY = 'bank_dashboard_notes_history';

export interface NoteVersion {
  version: number;
  content: string;
  timestamp: number;
}

export interface RowNote {
  period: string;
  note: string;
  timestamp: number;
  versions?: NoteVersion[];
  tags?: string[];
}

/**
 * Get all stored notes
 */
export const getAllNotes = (): Record<string, RowNote> => {
  try {
    const stored = localStorage.getItem(NOTES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error retrieving notes:', error);
    return {};
  }
};

/**
 * Get note for a specific period
 */
export const getNoteForPeriod = (period: string): string => {
  const notes = getAllNotes();
  return notes[period]?.note || '';
};

/**
 * Get timestamp for a specific period's note
 */
export const getNoteTimestamp = (period: string): number | null => {
  const notes = getAllNotes();
  return notes[period]?.timestamp || null;
};

/**
 * Get version history for a specific period's note
 */
export const getNoteVersionHistory = (period: string): NoteVersion[] => {
  const notes = getAllNotes();
  return notes[period]?.versions || [];
};

/**
 * Save or update note for a period with version tracking
 */
export const saveNote = (period: string, note: string): void => {
  try {
    const notes = getAllNotes();
    const currentNote = notes[period];
    
    // Initialize versions array if it doesn't exist
    if (!notes[period]) {
      notes[period] = {
        period,
        note,
        timestamp: Date.now(),
        versions: [],
      };
    } else {
      // Store current version in history before updating
      if (!notes[period].versions) {
        notes[period].versions = [];
      }
      
      // Add current version to history
      notes[period].versions!.push({
        version: notes[period].versions!.length + 1,
        content: notes[period].note,
        timestamp: notes[period].timestamp,
      });
      
      // Update current note
      notes[period].note = note;
      notes[period].timestamp = Date.now();
    }
    
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error saving note:', error);
  }
};

/**
 * Revert note to a specific version
 */
export const revertNoteToVersion = (period: string, versionNumber: number): void => {
  try {
    const notes = getAllNotes();
    if (!notes[period] || !notes[period].versions) {
      console.error('No version history found for this period');
      return;
    }

    const version = notes[period].versions!.find(v => v.version === versionNumber);
    if (!version) {
      console.error('Version not found');
      return;
    }

    // Store current version in history before reverting
    if (!notes[period].versions) {
      notes[period].versions = [];
    }
    
    notes[period].versions!.push({
      version: notes[period].versions!.length + 1,
      content: notes[period].note,
      timestamp: notes[period].timestamp,
    });

    // Revert to the selected version
    notes[period].note = version.content;
    notes[period].timestamp = Date.now();

    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error reverting note:', error);
  }
};

/**
 * Delete note for a period
 */
export const deleteNote = (period: string): void => {
  try {
    const notes = getAllNotes();
    delete notes[period];
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error deleting note:', error);
  }
};

/**
 * Clear all notes
 */
export const clearAllNotes = (): void => {
  try {
    localStorage.removeItem(NOTES_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing notes:', error);
  }
};
