/**
 * Text diff utility for comparing note versions and highlighting changes
 */

export interface DiffSegment {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
}

export interface WordDiff {
  type: 'added' | 'removed' | 'unchanged';
  word: string;
}

/**
 * Simple word-level diff algorithm
 * Compares two texts and returns segments showing additions, removals, and unchanged text
 */
export const computeWordDiff = (oldText: string, newText: string): WordDiff[] => {
  const oldWords = oldText.split(/\s+/).filter(w => w.length > 0);
  const newWords = newText.split(/\s+/).filter(w => w.length > 0);

  const diffs: WordDiff[] = [];
  let oldIndex = 0;
  let newIndex = 0;

  // Simple diff algorithm: find longest common subsequence
  while (oldIndex < oldWords.length || newIndex < newWords.length) {
    if (oldIndex >= oldWords.length) {
      // All remaining words in new text are additions
      diffs.push({
        type: 'added',
        word: newWords[newIndex],
      });
      newIndex++;
    } else if (newIndex >= newWords.length) {
      // All remaining words in old text are removals
      diffs.push({
        type: 'removed',
        word: oldWords[oldIndex],
      });
      oldIndex++;
    } else if (oldWords[oldIndex] === newWords[newIndex]) {
      // Words match
      diffs.push({
        type: 'unchanged',
        word: oldWords[oldIndex],
      });
      oldIndex++;
      newIndex++;
    } else {
      // Find next matching word
      let oldFound = -1;
      let newFound = -1;

      // Look ahead in old text
      for (let i = oldIndex + 1; i < Math.min(oldIndex + 5, oldWords.length); i++) {
        if (oldWords[i] === newWords[newIndex]) {
          oldFound = i;
          break;
        }
      }

      // Look ahead in new text
      for (let i = newIndex + 1; i < Math.min(newIndex + 5, newWords.length); i++) {
        if (newWords[i] === oldWords[oldIndex]) {
          newFound = i;
          break;
        }
      }

      if (oldFound !== -1 && (newFound === -1 || oldFound - oldIndex <= newFound - newIndex)) {
        // Mark words between oldIndex and oldFound as removed
        while (oldIndex < oldFound) {
          diffs.push({
            type: 'removed',
            word: oldWords[oldIndex],
          });
          oldIndex++;
        }
      } else if (newFound !== -1) {
        // Mark words between newIndex and newFound as added
        while (newIndex < newFound) {
          diffs.push({
            type: 'added',
            word: newWords[newIndex],
          });
          newIndex++;
        }
      } else {
        // No match found, mark as changed
        diffs.push({
          type: 'removed',
          word: oldWords[oldIndex],
        });
        oldIndex++;
        diffs.push({
          type: 'added',
          word: newWords[newIndex],
        });
        newIndex++;
      }
    }
  }

  return diffs;
};

/**
 * Character-level diff for more granular comparison
 */
export const computeCharDiff = (oldText: string, newText: string): DiffSegment[] => {
  const segments: DiffSegment[] = [];
  let oldIdx = 0;
  let newIdx = 0;

  // Find common prefix
  while (oldIdx < oldText.length && newIdx < newText.length && oldText[oldIdx] === newText[newIdx]) {
    oldIdx++;
    newIdx++;
  }

  if (oldIdx > 0) {
    segments.push({
      type: 'unchanged',
      text: oldText.substring(0, oldIdx),
    });
  }

  // Find common suffix
  let oldEnd = oldText.length;
  let newEnd = newText.length;

  while (oldEnd > oldIdx && newEnd > newIdx && oldText[oldEnd - 1] === newText[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }

  // Process middle part
  const oldMiddle = oldText.substring(oldIdx, oldEnd);
  const newMiddle = newText.substring(newIdx, newEnd);

  if (oldMiddle.length > 0) {
    segments.push({
      type: 'removed',
      text: oldMiddle,
    });
  }

  if (newMiddle.length > 0) {
    segments.push({
      type: 'added',
      text: newMiddle,
    });
  }

  // Add common suffix
  if (oldEnd < oldText.length) {
    segments.push({
      type: 'unchanged',
      text: oldText.substring(oldEnd),
    });
  }

  return segments;
};

/**
 * Format diff segments for display with HTML
 */
export const formatDiffAsHTML = (diffs: WordDiff[]): string => {
  return diffs
    .map((diff) => {
      switch (diff.type) {
        case 'added':
          return `<span class="diff-added">${escapeHTML(diff.word)}</span>`;
        case 'removed':
          return `<span class="diff-removed">${escapeHTML(diff.word)}</span>`;
        case 'unchanged':
          return escapeHTML(diff.word);
      }
    })
    .join(' ');
};

/**
 * Escape HTML special characters
 */
export const escapeHTML = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

/**
 * Get summary statistics about changes
 */
export interface DiffStats {
  wordsAdded: number;
  wordsRemoved: number;
  wordsUnchanged: number;
  percentageChanged: number;
}

export const getDiffStats = (diffs: WordDiff[]): DiffStats => {
  const stats = {
    wordsAdded: 0,
    wordsRemoved: 0,
    wordsUnchanged: 0,
    percentageChanged: 0,
  };

  diffs.forEach((diff) => {
    switch (diff.type) {
      case 'added':
        stats.wordsAdded++;
        break;
      case 'removed':
        stats.wordsRemoved++;
        break;
      case 'unchanged':
        stats.wordsUnchanged++;
        break;
    }
  });

  const total = stats.wordsAdded + stats.wordsRemoved + stats.wordsUnchanged;
  stats.percentageChanged = total > 0
    ? Math.round(((stats.wordsAdded + stats.wordsRemoved) / total) * 100)
    : 0;

  return stats;
};

/**
 * Highlight differences in a sentence-by-sentence comparison
 */
export const getSentenceDiffs = (oldText: string, newText: string): Array<{
  type: 'added' | 'removed' | 'unchanged';
  sentence: string;
}> => {
  const oldSentences = oldText.match(/[^.!?]+[.!?]+/g) || [];
  const newSentences = newText.match(/[^.!?]+[.!?]+/g) || [];

  const diffs: Array<{
    type: 'added' | 'removed' | 'unchanged';
    sentence: string;
  }> = [];

  let oldIdx = 0;
  let newIdx = 0;

  while (oldIdx < oldSentences.length || newIdx < newSentences.length) {
    if (oldIdx >= oldSentences.length) {
      diffs.push({
        type: 'added',
        sentence: newSentences[newIdx],
      });
      newIdx++;
    } else if (newIdx >= newSentences.length) {
      diffs.push({
        type: 'removed',
        sentence: oldSentences[oldIdx],
      });
      oldIdx++;
    } else if (oldSentences[oldIdx].trim() === newSentences[newIdx].trim()) {
      diffs.push({
        type: 'unchanged',
        sentence: oldSentences[oldIdx],
      });
      oldIdx++;
      newIdx++;
    } else {
      // Simple heuristic: if sentences are similar, mark as unchanged
      const similarity = calculateSimilarity(
        oldSentences[oldIdx],
        newSentences[newIdx]
      );
      if (similarity > 0.7) {
        diffs.push({
          type: 'unchanged',
          sentence: oldSentences[oldIdx],
        });
        oldIdx++;
        newIdx++;
      } else {
        diffs.push({
          type: 'removed',
          sentence: oldSentences[oldIdx],
        });
        oldIdx++;
      }
    }
  }

  return diffs;
};

/**
 * Calculate similarity between two strings (0-1)
 */
export const calculateSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) {
    return 1.0;
  }

  const editDistance = getEditDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
};

/**
 * Calculate Levenshtein distance between two strings
 */
export const getEditDistance = (str1: string, str2: string): number => {
  const costs: number[] = [];

  for (let i = 0; i <= str1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= str2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (str1.charAt(i - 1) !== str2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) {
      costs[str2.length] = lastValue;
    }
  }

  return costs[str2.length];
};
