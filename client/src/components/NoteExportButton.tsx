import React, { useState } from 'react';
import { Download, FileText, Table2 } from 'lucide-react';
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
} from '@/lib/noteExport';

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
          {showLabel && (period ? 'Export Note' : 'Export Notes')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>
          Export {period ? `Notes (${period})` : 'All Notes'} with History
        </DropdownMenuLabel>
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
