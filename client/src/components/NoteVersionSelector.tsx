import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NoteComparisonView, NoteVersion } from './NoteComparisonView';

interface NoteVersionSelectorProps {
  versions: NoteVersion[];
  onClose?: () => void;
}

/**
 * NoteVersionSelector allows users to select two versions to compare
 */
export const NoteVersionSelector: React.FC<NoteVersionSelectorProps> = ({
  versions,
  onClose,
}) => {
  const [oldVersionIdx, setOldVersionIdx] = useState(
    Math.max(0, versions.length - 2)
  );
  const [newVersionIdx, setNewVersionIdx] = useState(versions.length - 1);
  const [showComparison, setShowComparison] = useState(false);

  if (versions.length < 2) {
    return (
      <Card className="p-4 bg-amber-50 border-amber-200">
        <p className="text-sm text-amber-800">
          Only one version available. Create additional versions to compare changes.
        </p>
      </Card>
    );
  }

  const oldVersion = versions[oldVersionIdx];
  const newVersion = versions[newVersionIdx];

  // Ensure old version is actually older than new version
  const isValidSelection = oldVersionIdx < newVersionIdx;

  if (showComparison && isValidSelection) {
    return (
      <NoteComparisonView
        oldVersion={oldVersion}
        newVersion={newVersion}
        onClose={() => setShowComparison(false)}
      />
    );
  }

  return (
    <div className="version-selector-container space-y-4">
      <div className="selector-header">
        <h4 className="font-semibold text-base">Compare Versions</h4>
        <p className="text-sm text-muted-foreground">
          Select two versions to see what changed
        </p>
      </div>

      {/* Version Selection Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Old Version Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">From Version</label>
          <Select
            value={oldVersionIdx.toString()}
            onValueChange={(val) => setOldVersionIdx(parseInt(val))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {versions.map((v, idx) => (
                <SelectItem key={idx} value={idx.toString()}>
                  <div className="flex items-center gap-2">
                    <span>Version {v.version}</span>
                    {idx === versions.length - 1 && (
                      <Badge variant="secondary" className="text-xs">
                        Latest
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {oldVersion.formattedTime}
          </p>
        </div>

        {/* New Version Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">To Version</label>
          <Select
            value={newVersionIdx.toString()}
            onValueChange={(val) => setNewVersionIdx(parseInt(val))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {versions.map((v, idx) => (
                <SelectItem key={idx} value={idx.toString()}>
                  <div className="flex items-center gap-2">
                    <span>Version {v.version}</span>
                    {idx === versions.length - 1 && (
                      <Badge variant="secondary" className="text-xs">
                        Latest
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {newVersion.formattedTime}
          </p>
        </div>
      </div>

      {/* Version Info Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3 bg-muted">
          <p className="text-xs font-medium text-muted-foreground">From</p>
          <p className="text-sm font-semibold mt-1">
            {oldVersion.content.split(' ').length} words
          </p>
        </Card>
        <Card className="p-3 bg-muted">
          <p className="text-xs font-medium text-muted-foreground">To</p>
          <p className="text-sm font-semibold mt-1">
            {newVersion.content.split(' ').length} words
          </p>
        </Card>
      </div>

      {/* Error Message */}
      {!isValidSelection && (
        <Card className="p-3 bg-red-50 border-red-200">
          <p className="text-sm text-red-800">
            Please select an older version as "From" and a newer version as "To"
          </p>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <Button
          onClick={() => setShowComparison(true)}
          disabled={!isValidSelection}
          className="flex-1"
        >
          Compare Versions
        </Button>
        {onClose && (
          <Button variant="outline" onClick={onClose} className="flex-1">
            Close
          </Button>
        )}
      </div>

      {/* Version Timeline */}
      <div className="mt-4 pt-4 border-t">
        <p className="text-xs font-medium text-muted-foreground mb-3">
          Version Timeline
        </p>
        <div className="space-y-2">
          {versions.map((v, idx) => (
            <div
              key={idx}
              className={`p-2 rounded text-xs cursor-pointer transition-colors ${
                idx === oldVersionIdx
                  ? 'bg-blue-50 border border-blue-200'
                  : idx === newVersionIdx
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-muted hover:bg-muted/80'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">Version {v.version}</span>
                {idx === versions.length - 1 && (
                  <Badge variant="secondary" className="text-xs">
                    Latest
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">{v.formattedTime}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NoteVersionSelector;
