import React, { useMemo } from 'react';
import { getAuditEventsForPeriod, getAuditStatistics, AuditEvent } from '@/lib/auditTrail';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AuditTrailViewerProps {
  period?: string;
  showStatistics?: boolean;
}

/**
 * Format timestamp to readable date string
 */
const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Format action type to readable label
 */
const formatAction = (action: string): string => {
  return action
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Get badge color based on action type
 */
const getActionBadgeColor = (action: string): string => {
  switch (action) {
    case 'create':
      return 'bg-green-100 text-green-800';
    case 'update':
      return 'bg-blue-100 text-blue-800';
    case 'revert':
      return 'bg-yellow-100 text-yellow-800';
    case 'delete':
      return 'bg-red-100 text-red-800';
    case 'tag_added':
      return 'bg-cyan-100 text-cyan-800';
    case 'tag_removed':
      return 'bg-gray-100 text-gray-800';
    case 'export':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

/**
 * AuditTrailViewer Component
 * Displays audit trail events for a specific period or all events
 */
export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({
  period,
  showStatistics = true,
}) => {
  const events = useMemo(() => {
    if (period) {
      return getAuditEventsForPeriod(period);
    }
    return [];
  }, [period]);

  const statistics = useMemo(() => {
    return showStatistics ? getAuditStatistics() : null;
  }, [showStatistics]);

  if (!period) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Select a period to view audit trail</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showStatistics && statistics && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Audit Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-600">Total Events</p>
                <p className="text-2xl font-bold">{statistics.totalEvents}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Periods with Activity</p>
                <p className="text-2xl font-bold">{statistics.periodsWithActivity}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Audit Events for {period}</CardTitle>
          <CardDescription>{events.length} event(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <p className="text-sm text-gray-500">No audit events recorded for this period</p>
          ) : (
            <div className="space-y-3">
              {events.map((event, index) => (
                <div
                  key={event.id}
                  className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={getActionBadgeColor(event.action)}>
                          {formatAction(event.action)}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatDate(event.timestamp)}
                        </span>
                      </div>
                      {event.changesSummary && (
                        <p className="text-sm text-gray-700 mb-2">{event.changesSummary}</p>
                      )}
                      {event.metadata && (
                        <div className="text-xs text-gray-600 space-y-1">
                          <p>
                            Content: {event.metadata.characterCount} characters,{' '}
                            {event.metadata.wordCount} words
                          </p>
                        </div>
                      )}
                      {event.tagsChanged && (
                        <div className="text-xs mt-2">
                          {event.tagsChanged.added.length > 0 && (
                            <p className="text-green-700">
                              Tags added: {event.tagsChanged.added.join(', ')}
                            </p>
                          )}
                          {event.tagsChanged.removed.length > 0 && (
                            <p className="text-red-700">
                              Tags removed: {event.tagsChanged.removed.join(', ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditTrailViewer;
