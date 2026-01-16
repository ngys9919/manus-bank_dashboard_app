import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { FileText, Download } from 'lucide-react';
import {
  exportAuditTrailAsExcel,
  exportAuditTrailAsCSV,
  exportAuditTrailAsPDF,
} from '@/lib/auditTrailExport';

interface AuditTrailExportButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  showLabel?: boolean;
}

/**
 * AuditTrailExportButton Component
 * Provides options to export audit trail in multiple formats
 */
export const AuditTrailExportButton: React.FC<AuditTrailExportButtonProps> = ({
  variant = 'default',
  size = 'default',
  showLabel = false,
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      exportAuditTrailAsExcel();
    } catch (error) {
      console.error('Error exporting audit trail as Excel:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      exportAuditTrailAsCSV();
    } catch (error) {
      console.error('Error exporting audit trail as CSV:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportAuditTrailAsPDF();
    } catch (error) {
      console.error('Error exporting audit trail as PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          disabled={isExporting}
          className="gap-2"
        >
          <FileText className="h-4 w-4" />
          {showLabel && 'Export Audit Trail'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Export Audit Trail Report</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleExportExcel} disabled={isExporting}>
          <Download className="mr-2 h-4 w-4" />
          <span>Export as Excel</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleExportCSV} disabled={isExporting}>
          <Download className="mr-2 h-4 w-4" />
          <span>Export as CSV</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleExportPDF} disabled={isExporting}>
          <Download className="mr-2 h-4 w-4" />
          <span>Export as PDF</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AuditTrailExportButton;
