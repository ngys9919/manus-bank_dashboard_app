import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { exportDashboardToPDF, generatePDFFilename } from '@/lib/pdfExport';

interface ExportButtonProps {
  dashboardRef: React.RefObject<HTMLDivElement>;
  dateRange: string;
}

export default function ExportButton({
  dashboardRef,
  dateRange,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!dashboardRef.current) {
      toast.error('Dashboard content not found');
      return;
    }

    setIsExporting(true);

    try {
      const filename = generatePDFFilename(dateRange, true);

      await exportDashboardToPDF(dashboardRef.current, {
        filename,
        title: 'Financial Dashboard Report',
        dateRange,
        includeCharts: true,
      });

      toast.success('PDF exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      variant="outline"
      size="sm"
      className="gap-2 no-print"
    >
      {isExporting ? (
        <>
          <Loader2 size={16} className="animate-spin" />
          Exporting...
        </>
      ) : (
        <>
          <Download size={16} />
          Export PDF
        </>
      )}
    </Button>
  );
}
