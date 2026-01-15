import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { searchNotes, formatTimestamp } from '@/lib/noteSearch';
import type { NoteSearchResult } from '@/lib/noteSearch';

interface NoteSearchPanelProps {
  onSelectPeriod?: (period: string) => void;
}

export default function NoteSearchPanel({ onSelectPeriod }: NoteSearchPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<NoteSearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const searchResults = searchNotes(query);
      setResults(searchResults);
      setHasSearched(true);
    } else {
      setResults([]);
      setHasSearched(false);
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    setResults([]);
    setHasSearched(false);
  };

  const handleSelectResult = (period: string) => {
    if (onSelectPeriod) {
      onSelectPeriod(period);
    }
  };

  return (
    <div className="w-full bg-white rounded-lg border border-border p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-5 h-5 text-muted-foreground" />
        <h3 className="text-lg font-semibold">Search Notes</h3>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Search across all saved notes..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pr-10"
          />
          {searchQuery && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {hasSearched && (
        <div className="mt-4">
          {results.length > 0 ? (
            <div>
              <p className="text-sm text-muted-foreground mb-3">
                Found {results.length} note{results.length !== 1 ? 's' : ''} with "{searchQuery}"
              </p>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {results.map((result) => (
                  <div
                    key={result.period}
                    className="p-3 bg-secondary rounded-lg border border-border hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => handleSelectResult(result.period)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-sm">{result.period}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatTimestamp(result.timestamp)}
                        </p>
                      </div>
                      <span className="inline-block bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                        {result.matchCount} match{result.matchCount !== 1 ? 'es' : ''}
                      </span>
                    </div>
                    <p className="text-sm text-foreground line-clamp-2">
                      {result.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No notes found containing "{searchQuery}"
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Try searching for different keywords
              </p>
            </div>
          )}
        </div>
      )}

      {!hasSearched && (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">Enter a keyword to search across all saved notes</p>
        </div>
      )}
    </div>
  );
}
