/**
 * Audit Trail Manager - Tracks and records all note modifications for compliance and governance
 * Maintains detailed records of who changed what and when
 */

const AUDIT_TRAIL_KEY = 'bank_dashboard_audit_trail';

export type AuditAction = 'create' | 'update' | 'revert' | 'delete' | 'tag_added' | 'tag_removed' | 'export';

export interface AuditEvent {
  id: string;
  period: string;
  action: AuditAction;
  timestamp: number;
  previousContent?: string;
  newContent?: string;
  changesSummary?: string;
  tagsChanged?: {
    added: string[];
    removed: string[];
  };
  metadata?: {
    contentLength?: number;
    wordCount?: number;
    characterCount?: number;
  };
}

export interface AuditTrail {
  [period: string]: AuditEvent[];
}

/**
 * Get all audit events
 */
export const getAllAuditEvents = (): AuditTrail => {
  try {
    const stored = localStorage.getItem(AUDIT_TRAIL_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error retrieving audit trail:', error);
    return {};
  }
};

/**
 * Get audit events for a specific period
 */
export const getAuditEventsForPeriod = (period: string): AuditEvent[] => {
  const trail = getAllAuditEvents();
  return trail[period] || [];
};

/**
 * Calculate word count
 */
const getWordCount = (text: string): number => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

/**
 * Generate change summary
 */
const generateChangeSummary = (previousContent?: string, newContent?: string): string => {
  if (!previousContent && newContent) {
    return `Created note with ${newContent.length} characters`;
  }
  if (previousContent && !newContent) {
    return `Deleted note (was ${previousContent.length} characters)`;
  }
  if (previousContent && newContent) {
    const charDiff = newContent.length - previousContent.length;
    const charSymbol = charDiff > 0 ? '+' : '';
    const wordDiff = getWordCount(newContent) - getWordCount(previousContent);
    const wordSymbol = wordDiff > 0 ? '+' : '';
    return `Updated: ${charSymbol}${charDiff} chars, ${wordSymbol}${wordDiff} words`;
  }
  return 'No changes';
};

/**
 * Record an audit event
 */
export const recordAuditEvent = (
  period: string,
  action: AuditAction,
  previousContent?: string,
  newContent?: string,
  tagsChanged?: { added: string[]; removed: string[] }
): void => {
  try {
    const trail = getAllAuditEvents();
    
    if (!trail[period]) {
      trail[period] = [];
    }

    const event: AuditEvent = {
      id: `${period}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      period,
      action,
      timestamp: Date.now(),
      previousContent,
      newContent,
      changesSummary: generateChangeSummary(previousContent, newContent),
      tagsChanged,
      metadata: {
        contentLength: newContent?.length || 0,
        wordCount: newContent ? getWordCount(newContent) : 0,
        characterCount: newContent?.length || 0,
      },
    };

    trail[period].push(event);
    localStorage.setItem(AUDIT_TRAIL_KEY, JSON.stringify(trail));
  } catch (error) {
    console.error('Error recording audit event:', error);
  }
};

/**
 * Get all audit events across all periods sorted by timestamp (newest first)
 */
export const getAllAuditEventsSorted = (): AuditEvent[] => {
  const trail = getAllAuditEvents();
  const allEvents: AuditEvent[] = [];
  
  Object.values(trail).forEach(events => {
    allEvents.push(...events);
  });
  
  return allEvents.sort((a, b) => b.timestamp - a.timestamp);
};

/**
 * Get audit events for a date range
 */
export const getAuditEventsByDateRange = (startDate: Date, endDate: Date): AuditEvent[] => {
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();
  
  return getAllAuditEventsSorted().filter(
    event => event.timestamp >= startTime && event.timestamp <= endTime
  );
};

/**
 * Get audit events by action type
 */
export const getAuditEventsByAction = (action: AuditAction): AuditEvent[] => {
  return getAllAuditEventsSorted().filter(event => event.action === action);
};

/**
 * Get audit statistics
 */
export const getAuditStatistics = () => {
  const allEvents = getAllAuditEventsSorted();
  const actionCounts: Record<AuditAction, number> = {
    create: 0,
    update: 0,
    revert: 0,
    delete: 0,
    tag_added: 0,
    tag_removed: 0,
    export: 0,
  };

  allEvents.forEach(event => {
    actionCounts[event.action]++;
  });

  return {
    totalEvents: allEvents.length,
    actionCounts,
    firstEvent: allEvents[allEvents.length - 1],
    lastEvent: allEvents[0],
    periodsWithActivity: new Set(allEvents.map(e => e.period)).size,
  };
};

/**
 * Clear audit trail
 */
export const clearAuditTrail = (): void => {
  try {
    localStorage.removeItem(AUDIT_TRAIL_KEY);
  } catch (error) {
    console.error('Error clearing audit trail:', error);
  }
};

/**
 * Export audit trail as JSON
 */
export const exportAuditTrailAsJSON = (filename: string = 'audit_trail.json'): void => {
  try {
    const trail = getAllAuditEvents();
    const statistics = getAuditStatistics();
    
    const exportData = {
      exportDate: new Date().toISOString(),
      statistics,
      auditTrail: trail,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exporting audit trail:', error);
  }
};
