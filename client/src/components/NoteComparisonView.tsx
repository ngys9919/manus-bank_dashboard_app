import React, { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  computeWordDiff,
  getDiffStats,
  getSentenceDiffs,
} from '@/lib/textDiff';
import '../styles/diff.css';

export interface NoteVersion {
  version: number;
  content: string;
  timestamp: number;
  formattedTime: string;
}

interface NoteComparisonViewProps {
  oldVersion: NoteVersion;
  newVersion: NoteVersion;
  onClose?: () => void;
}

/**
 * NoteComparisonView displays two versions of a note side-by-side with highlighted changes
 */
export const NoteComparisonView: React.FC<NoteComparisonViewProps> = ({
  oldVersion,
  newVersion,
  onClose,
}) => {
  const wordDiffs = useMemo(
    () => computeWordDiff(oldVersion.content, newVersion.content),
    [oldVersion.content, newVersion.content]
  );

  const sentenceDiffs = useMemo(
    () => getSentenceDiffs(oldVersion.content, newVersion.content),
    [oldVersion.content, newVersion.content]
  );

  const stats = useMemo(() => getDiffStats(wordDiffs), [wordDiffs]);

  const oldVersionDisplay = useMemo(() => {
    return sentenceDiffs
      .filter((s) => s.type !== 'added')
      .map((s) => s.sentence)
      .join(' ');
  }, [sentenceDiffs]);

  const newVersionDisplay = useMemo(() => {
    return sentenceDiffs
      .filter((s) => s.type !== 'removed')
      .map((s) => s.sentence)
      .join(' ');
  }, [sentenceDiffs]);

  return (
    <div className="note-comparison-container">
      <div className="comparison-header">
        <div className="header-title">
          <h3 className="text-lg font-semibold">Version History Comparison</h3>
          <p className="text-sm text-muted-foreground">
            Comparing {oldVersion.version} versions with {stats.wordsAdded} additions and{' '}
            {stats.wordsRemoved} removals
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Statistics Bar */}
      <div className="comparison-stats">
        <div className="stat-item">
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            {stats.wordsRemoved} removed
          </Badge>
        </div>
        <div className="stat-item">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            {stats.wordsAdded} added
          </Badge>
        </div>
        <div className="stat-item">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {stats.percentageChanged}% changed
          </Badge>
        </div>
      </div>

      {/* Side-by-side comparison */}
      <div className="comparison-content">
        {/* Old Version */}
        <div className="version-panel">
          <div className="version-header">
            <h4 className="font-medium">Version {oldVersion.version}</h4>
            <p className="text-xs text-muted-foreground">{oldVersion.formattedTime}</p>
          </div>
          <Card className="version-card">
            <div className="version-text">
              {oldVersionDisplay ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {oldVersionDisplay}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm italic">
                  (Content removed in newer version)
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* New Version */}
        <div className="version-panel">
          <div className="version-header">
            <h4 className="font-medium">Version {newVersion.version}</h4>
            <p className="text-xs text-muted-foreground">{newVersion.formattedTime}</p>
          </div>
          <Card className="version-card">
            <div className="version-text">
              {newVersionDisplay ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {newVersionDisplay}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm italic">
                  (New version is empty)
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Detailed Word-level Diff */}
      <div className="comparison-detailed">
        <h4 className="font-medium text-sm mb-3">Word-level Changes</h4>
        <Card className="diff-card">
          <div className="diff-content">
            {wordDiffs.map((diff, idx) => (
              <span
                key={idx}
                className={`diff-word ${diff.type === 'added' ? 'diff-added' : diff.type === 'removed' ? 'diff-removed' : 'diff-unchanged'}`}
              >
                {diff.word}{' '}
              </span>
            ))}
          </div>
        </Card>
      </div>

      {/* Change Summary */}
      <div className="comparison-summary">
        <div className="summary-item">
          <span className="label">Total Words:</span>
          <span className="value">{stats.wordsUnchanged + stats.wordsAdded + stats.wordsRemoved}</span>
        </div>
        <div className="summary-item">
          <span className="label">Unchanged:</span>
          <span className="value">{stats.wordsUnchanged}</span>
        </div>
        <div className="summary-item">
          <span className="label">Modified:</span>
          <span className="value">{stats.wordsAdded + stats.wordsRemoved}</span>
        </div>
      </div>
    </div>
  );
};

export default NoteComparisonView;
