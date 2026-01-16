import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Filter, X } from 'lucide-react';
import { getAllTags, getNoteTags } from '@/lib/tagManager';

interface NoteTagFilterProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  filterMode?: 'any' | 'all';
  onFilterModeChange?: (mode: 'any' | 'all') => void;
}

/**
 * NoteTagFilter Component
 * Allows users to filter notes by one or more tags
 * Supports 'any' (OR) and 'all' (AND) filter modes
 */
export const NoteTagFilter: React.FC<NoteTagFilterProps> = ({
  selectedTags = [],
  onTagsChange,
  filterMode = 'any',
  onFilterModeChange,
}) => {
  const allTags = getAllTags();
  const selectedTagObjects = getNoteTags(selectedTags);

  const handleTagToggle = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      onTagsChange(selectedTags.filter(t => t !== tagId));
    } else {
      onTagsChange([...selectedTags, tagId]);
    }
  };

  const handleRemoveTag = (tagId: string) => {
    onTagsChange(selectedTags.filter(t => t !== tagId));
  };

  const handleClearAll = () => {
    onTagsChange([]);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="h-4 w-4" />
              Filter Tags
              {selectedTags.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {selectedTags.length}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {selectedTags.length > 0 && (
              <>
                <DropdownMenuItem onClick={handleClearAll} className="cursor-pointer">
                  <span className="text-sm">Clear all filters</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}

            {onFilterModeChange && (
              <>
                <DropdownMenuItem
                  onClick={() => onFilterModeChange('any')}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={filterMode === 'any'}
                      onChange={() => {}}
                      className="cursor-pointer"
                    />
                    <span className="text-sm">Match any tag (OR)</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onFilterModeChange('all')}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={filterMode === 'all'}
                      onChange={() => {}}
                      className="cursor-pointer"
                    />
                    <span className="text-sm">Match all tags (AND)</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}

            {allTags.map((tag) => (
              <DropdownMenuItem
                key={tag.id}
                onClick={() => handleTagToggle(tag.id)}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-2 w-full">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className="flex-1">{tag.label}</span>
                  {selectedTags.includes(tag.id) && (
                    <span className="text-xs font-semibold">✓</span>
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {selectedTags.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {filterMode === 'all' ? 'All' : 'Any'} of {selectedTags.length} tag
            {selectedTags.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTagObjects.map((tag) => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="gap-1 pl-2"
              style={{
                backgroundColor: `${tag.color}20`,
                color: tag.color,
                borderColor: tag.color,
              }}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: tag.color }}
              />
              {tag.label}
              <button
                onClick={() => handleRemoveTag(tag.id)}
                className="ml-1 hover:opacity-70"
                aria-label={`Remove ${tag.label} filter`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};
