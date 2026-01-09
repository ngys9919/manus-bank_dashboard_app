import html2pdf from 'html2pdf.js';
import type { FinancialData } from './dataParser';

export interface PDFExportOptions {
  filename?: string;
  title?: string;
  dateRange?: string;
  includeCharts?: boolean;
}

export async function exportDashboardToPDF(
  element: HTMLElement,
  options: PDFExportOptions = {}
) {
  const {
    filename = 'financial-dashboard.pdf',
    title = 'Financial Dashboard Report',
    dateRange = '',
    includeCharts = true,
  } = options;

  try {
    // Clone the element to avoid modifying the original
    const clonedElement = element.cloneNode(true) as HTMLElement;

    // Remove unnecessary elements from the PDF
    const elementsToRemove = clonedElement.querySelectorAll(
      '.no-print, button, [data-no-print]'
    );
    elementsToRemove.forEach((el) => el.remove());

    // Create a wrapper with header
    const wrapper = document.createElement('div');
    wrapper.style.padding = '20px';
    wrapper.style.fontFamily = 'Arial, sans-serif';

    // Add header
    const header = document.createElement('div');
    header.style.marginBottom = '30px';
    header.style.borderBottom = '2px solid #1a1a1a';
    header.style.paddingBottom = '15px';

    const titleEl = document.createElement('h1');
    titleEl.textContent = title;
    titleEl.style.margin = '0 0 10px 0';
    titleEl.style.fontSize = '28px';
    titleEl.style.color = '#1a1a1a';

    const dateEl = document.createElement('p');
    dateEl.textContent = `Report Generated: ${new Date().toLocaleDateString()} | ${dateRange}`;
    dateEl.style.margin = '0';
    dateEl.style.fontSize = '12px';
    dateEl.style.color = '#666';

    header.appendChild(titleEl);
    header.appendChild(dateEl);
    wrapper.appendChild(header);

    // Add content
    wrapper.appendChild(clonedElement);

    // Add footer
    const footer = document.createElement('div');
    footer.style.marginTop = '30px';
    footer.style.paddingTop = '15px';
    footer.style.borderTop = '1px solid #ddd';
    footer.style.fontSize = '10px';
    footer.style.color = '#999';
    footer.style.textAlign = 'center';
    footer.textContent =
      'This report contains confidential financial information. © Bank Financial Dashboard';

    wrapper.appendChild(footer);

    // Configure PDF options
    const pdfOptions = {
      margin: 10 as any,
      filename: filename,
      image: { type: 'jpeg' as any, quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
      },
      jsPDF: {
        orientation: 'portrait' as any,
        unit: 'mm',
        format: 'a4',
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    // Generate PDF
    await (html2pdf() as any).set(pdfOptions).from(wrapper).save();

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF report');
  }
}

export function generatePDFFilename(
  dateRange: string,
  timestamp: boolean = true
): string {
  let filename = 'financial-dashboard';

  if (dateRange) {
    filename += `-${dateRange.replace(/\s+/g, '-')}`;
  }

  if (timestamp) {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    filename += `-${dateStr}`;
  }

  return `${filename}.pdf`;
}
