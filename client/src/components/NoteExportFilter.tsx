import React, { useState, useEffect } from 'react';
import { X, Search, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  getFilteredNotesCount,
  getFilterSummaryText,
  getNotesByKeywordAndDateRange,
  NoteFilterOptions,
} from '@/lib/noteFilter';
import { RowNote } from '@/lib/notesManager';

interface NoteExportFilterProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilter: (filteredNotes: Record<string, RowNote>, filterOptions: NoteFilterOptions) => void;
  onExportPDF?: () => void;
  onExportExcel?: () => void;
}

export default function NoteExportFilter({
  isOpen,
  onClose,
  onApplyFilter,
  onExportPDF,
  onExportExcel,
}: NoteExportFilterProps) {
  const [keyword, setKeyword] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeVersions, setIncludeVersions] = useState(false);
  const [filteredCount, setFilteredCount] = useState(0);
  const [filterSummary, setFilterSummary] = useState('');

  // Set default date range to current year
  useEffect(() => {
    if (isOpen && !startDate && !endDate) {
      const today = new Date();
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      const endOfYear = new Date(today.getFullYear(), 11, 31);

      setStartDate(startOfYear.toISOString().split('T')[0]);
      setEndDate(endOfYear.toISOString().split('T')[0]);
    }
  }, [isOpen]);

  // Update filtered count and summary when filters change
  useEffect(() => {
    const options: NoteFilterOptions = {
      keyword: keyword || undefined,
      startDate: startDate ? new Date(startDate).getTime() : undefined,
      endDate: endDate ? new Date(endDate).getTime() : undefined,
      includeVersionHistory: includeVersions,
    };

    const count = getFilteredNotesCount(options);
    setFilteredCount(count);
    setFilterSummary(getFilterSummaryText(options));
  }, [keyword, startDate, endDate, includeVersions]);

  const handleApplyFilter = () => {
    const filterOptions: NoteFilterOptions = {
      keyword: keyword || undefined,
      startDate: startDate ? new Date(startDate).getTime() : undefined,
      endDate: endDate ? new Date(endDate).getTime() : undefined,
      includeVersionHistory: includeVersions,
    };

    let filteredNotes: Record<string, RowNote> = {};

    if (keyword && startDate && endDate) {
      filteredNotes = getNotesByKeywordAndDateRange(
        keyword,
        new Date(startDate),
        new Date(endDate),
        includeVersions
      );
    } else if (keyword) {
      const { getNotesByKeyword } = require('@/lib/noteFilter');
      filteredNotes = getNotesByKeyword(keyword, includeVersions);
    } else if (startDate && endDate) {
      const { getNotesByDateRange } = require('@/lib/noteFilter');
      filteredNotes = getNotesByDateRange(
        new Date(startDate),
        new Date(endDate)
      );
    } else {
      const { getAllNotes } = require('@/lib/notesManager');
      filteredNotes = getAllNotes();
    }

    onApplyFilter(filteredNotes, filterOptions);
    onClose();
  };

  const handleClearFilters = () => {
    setKeyword('');
    setStartDate('');
    setEndDate('');
    setIncludeVersions(false);
  };

  const handleReset = () => {
    handleClearFilters();
    const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const endOfYear = new Date(today.getFullYear(), 11, 31);

    setStartDate(startOfYear.toISOString().split('T')[0]);
    setEndDate(endOfYear.toISOString().split('T')[0]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Filter Notes Before Export</DialogTitle>
          <DialogDescription>
            Refine your note selection using keywords and date ranges
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Keyword Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              <Search className="w-4 h-4 inline mr-2" />
              Search by Keyword
            </label>
            <input
              type="text"
              placeholder="e.g., 'revenue', 'performance', 'risk'..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-xs text-gray-500">
              Leave empty to include all notes
            </p>
          </div>

          {/* Date Range Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              <Calendar className="w-4 h-4 inline mr-2" />
              Date Range
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Filters notes by their last modification date
            </p>
          </div>

          {/* Include Version History */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="includeVersions"
              checked={includeVersions}
              onChange={(e) => setIncludeVersions(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label
              htmlFor="includeVersions"
              className="text-sm font-medium text-gray-700 cursor-pointer"
            >
              Include previous versions in keyword search
            </label>
          </div>

          {/* Filter Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-900">
              <strong>Filter Summary:</strong> {filterSummary}
            </p>
            <p className="text-sm text-blue-800 mt-1">
              <strong>Notes to Export:</strong> {filteredCount} note
              {filteredCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <DialogFooter className="flex gap-2 justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClearFilters}
              className="text-gray-600"
            >
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="text-gray-600"
            >
              Reset
            </Button>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleApplyFilter}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Apply Filter & Export
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
