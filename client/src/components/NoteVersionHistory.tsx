import { useState } from 'react';
import { getNoteVersionHistory, revertNoteToVersion } from '@/lib/notesManager';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, RotateCcw, GitCompare } from 'lucide-react';
import NoteVersionSelector from '@/components/NoteVersionSelector';
import type { NoteVersion } from '@/components/NoteComparisonView';

interface NoteVersionHistoryProps {
  period: string;
  onRevert?: () => void;
}

export default function NoteVersionHistory({ period, onRevert }: NoteVersionHistoryProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const versions = getNoteVersionHistory(period);

  const handleRevert = (versionNumber: number) => {
    revertNoteToVersion(period, versionNumber);
    onRevert?.();
  };

  if (versions.length === 0) {
    return null;
  }

  // Convert versions to NoteVersion format for comparison
  const noteVersions: NoteVersion[] = versions.map((v) => ({
    version: v.version,
    content: v.content,
    timestamp: v.timestamp,
    formattedTime: new Date(v.timestamp).toLocaleString(),
  }));

  if (showComparison) {
    return (
      <div className="mt-4 border-t pt-4">
        <button
          onClick={() => setShowComparison(false)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-3"
        >
          <ChevronUp size={16} />
          Back to Version History
        </button>
        <NoteVersionSelector versions={noteVersions} onClose={() => setShowComparison(false)} />
      </div>
    );
  }

  return (
    <div className="mt-4 border-t pt-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Version History ({versions.length} versions)
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-3">
          {versions.length > 1 && (
            <Button
              onClick={() => setShowComparison(true)}
              variant="outline"
              className="w-full gap-2 mb-2"
            >
              <GitCompare size={16} />
              Compare Versions
            </Button>
          )}
          {versions.map((version, index) => (
            <div
              key={index}
              className="flex items-start justify-between gap-3 p-3 bg-muted rounded-lg text-sm"
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium text-foreground">
                  Version {version.version}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {new Date(version.timestamp).toLocaleString()}
                </div>
                <div className="text-sm text-foreground mt-2 line-clamp-2">
                  {version.content}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleRevert(version.version)}
                className="flex-shrink-0 gap-1"
              >
                <RotateCcw size={14} />
                Revert
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
