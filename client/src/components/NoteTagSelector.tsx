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
import { Tags, X } from 'lucide-react';
import { getAllTags, getNoteTags, toggleTagInNote } from '@/lib/tagManager';

interface NoteTagSelectorProps {
  tags?: string[];
  onTagsChange: (tags: string[]) => void;
  disabled?: boolean;
}

/**
 * NoteTagSelector Component
 * Allows users to add and remove tags from notes
 * Displays selected tags as badges with remove buttons
 */
export const NoteTagSelector: React.FC<NoteTagSelectorProps> = ({
  tags = [],
  onTagsChange,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const allTags = getAllTags();
  const selectedTags = getNoteTags(tags);

  const handleTagToggle = (tagId: string) => {
    const newTags = toggleTagInNote(tags, tagId);
    onTagsChange(newTags);
  };

  const handleRemoveTag = (tagId: string) => {
    const newTags = tags.filter(t => t !== tagId);
    onTagsChange(newTags);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={disabled}
              className="gap-2"
            >
              <Tags className="h-4 w-4" />
              Add Tags
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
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
                  {tags.includes(tag.id) && (
                    <span className="text-xs font-semibold">✓</span>
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {selectedTags.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {selectedTags.length} tag{selectedTags.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTags.map((tag) => (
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
                aria-label={`Remove ${tag.label} tag`}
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
