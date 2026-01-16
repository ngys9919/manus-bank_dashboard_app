/**
 * Tag Manager - Handles tag management, predefined tags, and tag-related utilities
 */

export const PREDEFINED_TAGS = [
  { id: 'risk-assessment', label: 'Risk Assessment', color: '#ef4444' },
  { id: 'performance-review', label: 'Performance Review', color: '#3b82f6' },
  { id: 'compliance', label: 'Compliance', color: '#8b5cf6' },
  { id: 'liquidity', label: 'Liquidity', color: '#06b6d4' },
  { id: 'profitability', label: 'Profitability', color: '#10b981' },
  { id: 'credit-quality', label: 'Credit Quality', color: '#f59e0b' },
  { id: 'operational', label: 'Operational', color: '#ec4899' },
  { id: 'regulatory', label: 'Regulatory', color: '#6366f1' },
  { id: 'market-analysis', label: 'Market Analysis', color: '#14b8a6' },
  { id: 'strategic', label: 'Strategic', color: '#84cc16' },
];

export interface Tag {
  id: string;
  label: string;
  color: string;
}

/**
 * Get tag by ID
 */
export const getTagById = (tagId: string): Tag | undefined => {
  return PREDEFINED_TAGS.find(tag => tag.id === tagId);
};

/**
 * Get all predefined tags
 */
export const getAllTags = (): Tag[] => {
  return PREDEFINED_TAGS;
};

/**
 * Get tag color by ID
 */
export const getTagColor = (tagId: string): string => {
  const tag = getTagById(tagId);
  return tag?.color || '#gray-500';
};

/**
 * Get tag label by ID
 */
export const getTagLabel = (tagId: string): string => {
  const tag = getTagById(tagId);
  return tag?.label || tagId;
};

/**
 * Filter tags by search term
 */
export const filterTagsBySearch = (searchTerm: string): Tag[] => {
  if (!searchTerm.trim()) {
    return PREDEFINED_TAGS;
  }
  
  const lowerSearch = searchTerm.toLowerCase();
  return PREDEFINED_TAGS.filter(tag =>
    tag.label.toLowerCase().includes(lowerSearch) ||
    tag.id.toLowerCase().includes(lowerSearch)
  );
};

/**
 * Validate if a tag ID exists
 */
export const isValidTag = (tagId: string): boolean => {
  return PREDEFINED_TAGS.some(tag => tag.id === tagId);
};

/**
 * Get tags from note
 */
export const getNoteTags = (tags?: string[]): Tag[] => {
  if (!tags || tags.length === 0) {
    return [];
  }
  
  return tags
    .map(tagId => getTagById(tagId))
    .filter((tag): tag is Tag => tag !== undefined);
};

/**
 * Add tag to note's tag list
 */
export const addTagToNote = (currentTags: string[] | undefined, tagId: string): string[] => {
  const tags = currentTags || [];
  if (!tags.includes(tagId) && isValidTag(tagId)) {
    return [...tags, tagId];
  }
  return tags;
};

/**
 * Remove tag from note's tag list
 */
export const removeTagFromNote = (currentTags: string[] | undefined, tagId: string): string[] => {
  const tags = currentTags || [];
  return tags.filter(t => t !== tagId);
};

/**
 * Toggle tag in note's tag list
 */
export const toggleTagInNote = (currentTags: string[] | undefined, tagId: string): string[] => {
  const tags = currentTags || [];
  if (tags.includes(tagId)) {
    return removeTagFromNote(tags, tagId);
  }
  return addTagToNote(tags, tagId);
};
