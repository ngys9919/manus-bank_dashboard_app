/**
 * Audit Trail Export - Generates detailed audit reports in PDF and Excel formats
 */

import { getAllAuditEventsSorted, getAuditStatistics, AuditEvent } from '@/lib/auditTrail';
import * as XLSX from 'xlsx';

/**
 * Format timestamp to readable date string
 */
const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Format action type to readable label
 */
const formatAction = (action: string): string => {
  return action
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Export audit trail as Excel
 */
export const exportAuditTrailAsExcel = (filename: string = `audit_trail_${new Date().toISOString().split('T')[0]}.xlsx`): void => {
  try {
    const events = getAllAuditEventsSorted();
    const statistics = getAuditStatistics();

    // Summary sheet
    const summaryData = [
      ['Audit Trail Report'],
      ['Export Date', new Date().toLocaleString()],
      ['Total Events', statistics.totalEvents],
      ['Periods with Activity', statistics.periodsWithActivity],
      ['First Event', statistics.firstEvent ? formatDate(statistics.firstEvent.timestamp) : 'N/A'],
      ['Last Event', statistics.lastEvent ? formatDate(statistics.lastEvent.timestamp) : 'N/A'],
      [],
      ['Action Summary'],
      ['Action', 'Count'],
      ...Object.entries(statistics.actionCounts).map(([action, count]) => [
        formatAction(action),
        count,
      ]),
    ];

    // Detailed events sheet
    const eventsData = [
      ['Audit Trail - Detailed Events'],
      ['Timestamp', 'Period', 'Action', 'Changes Summary', 'Content Length', 'Word Count', 'Tags Changed'],
      ...events.map(event => [
        formatDate(event.timestamp),
        event.period,
        formatAction(event.action),
        event.changesSummary || '',
        event.metadata?.contentLength || 0,
        event.metadata?.wordCount || 0,
        event.tagsChanged
          ? `Added: ${event.tagsChanged.added.join(', ') || 'None'} | Removed: ${event.tagsChanged.removed.join(', ') || 'None'}`
          : '',
      ]),
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Add sheets
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    const eventsSheet = XLSX.utils.aoa_to_sheet(eventsData);

    // Set column widths
    summarySheet['!cols'] = [{ wch: 25 }, { wch: 30 }];
    eventsSheet['!cols'] = [
      { wch: 20 },
      { wch: 12 },
      { wch: 15 },
      { wch: 30 },
      { wch: 15 },
      { wch: 12 },
      { wch: 40 },
    ];

    XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
    XLSX.utils.book_append_sheet(wb, eventsSheet, 'Detailed Events');

    // Write file
    XLSX.writeFile(wb, filename);
  } catch (error) {
    console.error('Error exporting audit trail as Excel:', error);
  }
};

/**
 * Export audit trail as CSV
 */
export const exportAuditTrailAsCSV = (filename: string = `audit_trail_${new Date().toISOString().split('T')[0]}.csv`): void => {
  try {
    const events = getAllAuditEventsSorted();

    const headers = [
      'Timestamp',
      'Period',
      'Action',
      'Changes Summary',
      'Content Length',
      'Word Count',
      'Tags Added',
      'Tags Removed',
    ];

    const rows = events.map(event => [
      formatDate(event.timestamp),
      event.period,
      formatAction(event.action),
      event.changesSummary || '',
      event.metadata?.contentLength || 0,
      event.metadata?.wordCount || 0,
      event.tagsChanged?.added.join('; ') || '',
      event.tagsChanged?.removed.join('; ') || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error exporting audit trail as CSV:', error);
  }
};

/**
 * Generate audit trail HTML report
 */
export const generateAuditTrailHTML = (): string => {
  const events = getAllAuditEventsSorted();
  const statistics = getAuditStatistics();

  const eventRows = events
    .map(
      event => `
    <tr>
      <td>${formatDate(event.timestamp)}</td>
      <td>${event.period}</td>
      <td><span class="badge">${formatAction(event.action)}</span></td>
      <td>${event.changesSummary || ''}</td>
      <td>${event.metadata?.contentLength || 0}</td>
      <td>${event.metadata?.wordCount || 0}</td>
    </tr>
  `
    )
    .join('');

  const actionRows = Object.entries(statistics.actionCounts)
    .map(
      ([action, count]) => `
    <tr>
      <td>${formatAction(action)}</td>
      <td>${count}</td>
    </tr>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Audit Trail Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
    .container { max-width: 1200px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; }
    h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 30px; }
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }
    .summary-card { background-color: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff; }
    .summary-card label { font-weight: bold; color: #666; }
    .summary-card value { display: block; font-size: 18px; color: #333; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background-color: #007bff; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #ddd; }
    tr:hover { background-color: #f5f5f5; }
    .badge { display: inline-block; padding: 4px 8px; border-radius: 3px; font-size: 12px; font-weight: bold; }
    .badge-create { background-color: #28a745; color: white; }
    .badge-update { background-color: #007bff; color: white; }
    .badge-revert { background-color: #ffc107; color: black; }
    .badge-delete { background-color: #dc3545; color: white; }
    .badge-tag_added { background-color: #17a2b8; color: white; }
    .badge-tag_removed { background-color: #6c757d; color: white; }
    .badge-export { background-color: #6f42c1; color: white; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Audit Trail Report</h1>
    <p>Generated on ${new Date().toLocaleString()}</p>
    
    <h2>Summary Statistics</h2>
    <div class="summary">
      <div class="summary-card">
        <label>Total Events</label>
        <value>${statistics.totalEvents}</value>
      </div>
      <div class="summary-card">
        <label>Periods with Activity</label>
        <value>${statistics.periodsWithActivity}</value>
      </div>
      <div class="summary-card">
        <label>Date Range</label>
        <value>${statistics.firstEvent ? formatDate(statistics.firstEvent.timestamp) : 'N/A'} to ${statistics.lastEvent ? formatDate(statistics.lastEvent.timestamp) : 'N/A'}</value>
      </div>
    </div>

    <h2>Action Summary</h2>
    <table>
      <thead>
        <tr>
          <th>Action</th>
          <th>Count</th>
        </tr>
      </thead>
      <tbody>
        ${actionRows}
      </tbody>
    </table>

    <h2>Detailed Audit Events</h2>
    <table>
      <thead>
        <tr>
          <th>Timestamp</th>
          <th>Period</th>
          <th>Action</th>
          <th>Changes Summary</th>
          <th>Content Length</th>
          <th>Word Count</th>
        </tr>
      </thead>
      <tbody>
        ${eventRows}
      </tbody>
    </table>

    <div class="footer">
      <p>This audit trail report is generated for compliance and governance purposes.</p>
      <p>For questions or concerns, please contact your system administrator.</p>
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Export audit trail as PDF (using HTML to PDF conversion)
 */
export const exportAuditTrailAsPDF = async (filename: string = `audit_trail_${new Date().toISOString().split('T')[0]}.pdf`): Promise<void> => {
  try {
    const html = generateAuditTrailHTML();
    
    // Create a temporary container
    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.display = 'none';
    document.body.appendChild(container);

    // Use html2pdf if available, otherwise fall back to printing
    if ((window as any).html2pdf) {
      const element = container.querySelector('.container');
      (window as any).html2pdf().set({ margin: 10, filename }).from(element).save();
    } else {
      // Fallback: export as HTML
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename.replace('.pdf', '.html');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    document.body.removeChild(container);
  } catch (error) {
    console.error('Error exporting audit trail as PDF:', error);
  }
};
