import React, { useState } from 'react';
import { Download, FileText, Table2, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  exportNotesAsExcel,
  exportNotesAsPDF,
  exportPeriodNotesAsExcel,
  exportPeriodNotesAsPDF,
  generateNoteExportFilename,
  exportFilteredNotesAsExcel,
  exportFilteredNotesAsPDF,
} from '@/lib/noteExport';
import NoteExportFilter from './NoteExportFilter';
import { RowNote } from '@/lib/notesManager';
import { NoteFilterOptions } from '@/lib/noteFilter';

interface NoteExportButtonProps {
  period?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  showLabel?: boolean;
}

export default function NoteExportButton({
  period,
  variant = 'outline',
  size = 'sm',
  showLabel = true,
}: NoteExportButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [pendingExportFormat, setPendingExportFormat] = useState<'pdf' | 'excel' | null>(null);

  const handleExportPDF = async () => {
    try {
      setIsLoading(true);
      if (period) {
        await exportPeriodNotesAsPDF(
          period,
          generateNoteExportFilename('pdf', period)
        );
      } else {
        await exportNotesAsPDF(generateNoteExportFilename('pdf'));
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export notes as PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportExcel = () => {
    try {
      setIsLoading(true);
      if (period) {
        exportPeriodNotesAsExcel(
          period,
          generateNoteExportFilename('xlsx', period)
        );
      } else {
        exportNotesAsExcel(generateNoteExportFilename('xlsx'));
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export notes as Excel');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenFilterDialog = (format: 'pdf' | 'excel') => {
    setPendingExportFormat(format);
    setIsFilterDialogOpen(true);
  };

  const handleApplyFilter = async (
    filteredNotes: Record<string, RowNote>,
    filterOptions: NoteFilterOptions
  ) => {
    try {
      setIsLoading(true);

      if (pendingExportFormat === 'pdf') {
        await exportFilteredNotesAsPDF(
          filteredNotes,
          generateNoteExportFilename('pdf'),
          filterOptions
        );
      } else if (pendingExportFormat === 'excel') {
        exportFilteredNotesAsExcel(
          filteredNotes,
          generateNoteExportFilename('xlsx'),
          filterOptions
        );
      }

      setIsFilterDialogOpen(false);
      setPendingExportFormat(null);
    } catch (error) {
      console.error('Filtered export failed:', error);
      alert('Failed to export filtered notes');
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show filter option for period-specific exports
  if (period) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size={size}
            disabled={isLoading}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            {showLabel && 'Export Note'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>Export Notes ({period})</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleExportPDF} disabled={isLoading}>
            <FileText className="w-4 h-4 mr-2" />
            <span>Export as PDF</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleExportExcel} disabled={isLoading}>
            <Table2 className="w-4 h-4 mr-2" />
            <span>Export as Excel</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size={size}
            disabled={isLoading}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            {showLabel && 'Export Notes'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Export All Notes with History</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs font-normal text-gray-600 py-2">
            Without Filters
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={handleExportPDF} disabled={isLoading}>
            <FileText className="w-4 h-4 mr-2" />
            <span>Export as PDF</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleExportExcel} disabled={isLoading}>
            <Table2 className="w-4 h-4 mr-2" />
            <span>Export as Excel</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs font-normal text-gray-600 py-2">
            With Filters
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => handleOpenFilterDialog('pdf')}
            disabled={isLoading}
          >
            <Filter className="w-4 h-4 mr-2" />
            <span>Filter & Export as PDF</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleOpenFilterDialog('excel')}
            disabled={isLoading}
          >
            <Filter className="w-4 h-4 mr-2" />
            <span>Filter & Export as Excel</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <NoteExportFilter
        isOpen={isFilterDialogOpen}
        onClose={() => {
          setIsFilterDialogOpen(false);
          setPendingExportFormat(null);
        }}
        onApplyFilter={handleApplyFilter}
      />
    </>
  );
}
