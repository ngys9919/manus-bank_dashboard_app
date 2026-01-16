import { getAllNotes, RowNote, NoteVersion } from './notesManager';
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';

/**
 * Format timestamp to readable date string
 */
const formatTimestamp = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
};

/**
 * Export all notes with version history as Excel
 */
export const exportNotesAsExcel = (filename: string = 'notes_with_history.xlsx') => {
  try {
    const allNotes = getAllNotes();
    
    if (Object.keys(allNotes).length === 0) {
      alert('No notes to export');
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Summary of all notes (current versions)
    const summaryData = Object.entries(allNotes).map(([period, noteData]) => ({
      'Period': period,
      'Current Note': noteData.note,
      'Last Updated': formatTimestamp(noteData.timestamp),
      'Total Versions': noteData.versions?.length || 0
    }));

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    summarySheet['!cols'] = [
      { wch: 12 }, // Period
      { wch: 40 }, // Current Note
      { wch: 20 }, // Last Updated
      { wch: 14 }  // Total Versions
    ];
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Notes Summary');

    // Sheet 2: Complete version history for each period
    const historyRows: any[] = [];
    Object.entries(allNotes).forEach(([period, noteData]) => {
      // Add current version
      historyRows.push({
        'Period': period,
        'Version': 'Current',
        'Content': noteData.note,
        'Date Modified': formatTimestamp(noteData.timestamp),
        'Version Number': noteData.versions?.length || 0
      });

      // Add all previous versions in reverse chronological order
      if (noteData.versions && noteData.versions.length > 0) {
        const reversedVersions = [...noteData.versions].reverse();
        reversedVersions.forEach((version, index) => {
          historyRows.push({
            'Period': period,
            'Version': `v${version.version}`,
            'Content': version.content,
            'Date Modified': formatTimestamp(version.timestamp),
            'Version Number': version.version
          });
        });
      }
    });

    const historySheet = XLSX.utils.json_to_sheet(historyRows);
    historySheet['!cols'] = [
      { wch: 12 }, // Period
      { wch: 10 }, // Version
      { wch: 50 }, // Content
      { wch: 20 }, // Date Modified
      { wch: 14 }  // Version Number
    ];
    XLSX.utils.book_append_sheet(workbook, historySheet, 'Version History');

    // Sheet 3: Statistics
    const stats = Object.entries(allNotes).map(([period, noteData]) => ({
      'Period': period,
      'First Note Created': formatTimestamp(noteData.timestamp - (noteData.versions?.reduce((sum, v) => sum + 1, 0) || 0) * 60000),
      'Last Modified': formatTimestamp(noteData.timestamp),
      'Total Edits': (noteData.versions?.length || 0) + 1,
      'Current Note Length': noteData.note.length
    }));

    const statsSheet = XLSX.utils.json_to_sheet(stats);
    statsSheet['!cols'] = [
      { wch: 12 }, // Period
      { wch: 20 }, // First Note Created
      { wch: 20 }, // Last Modified
      { wch: 12 }, // Total Edits
      { wch: 18 }  // Current Note Length
    ];
    XLSX.utils.book_append_sheet(workbook, statsSheet, 'Statistics');

    // Write file
    XLSX.writeFile(workbook, filename);
  } catch (error) {
    console.error('Error exporting notes to Excel:', error);
    throw new Error('Failed to export notes to Excel');
  }
};

/**
 * Export all notes with version history as PDF
 */
export const exportNotesAsPDF = async (filename: string = 'notes_with_history.pdf') => {
  try {
    const allNotes = getAllNotes();
    
    if (Object.keys(allNotes).length === 0) {
      alert('No notes to export');
      return;
    }

    // Create HTML content for PDF
    const htmlContent = createNotesHTMLContent(allNotes);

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
    await (html2pdf() as any).set(pdfOptions).from(htmlContent).save();
  } catch (error) {
    console.error('Error exporting notes to PDF:', error);
    throw new Error('Failed to export notes to PDF');
  }
};

/**
 * Create HTML content for notes PDF export
 */
const createNotesHTMLContent = (allNotes: Record<string, RowNote>): HTMLElement => {
  const wrapper = document.createElement('div');
  wrapper.style.fontFamily = 'Arial, sans-serif';
  wrapper.style.padding = '20px';
  wrapper.style.lineHeight = '1.6';
  wrapper.style.color = '#333';

  // Header
  const header = document.createElement('div');
  header.style.marginBottom = '30px';
  header.style.borderBottom = '3px solid #10b981';
  header.style.paddingBottom = '15px';

  const title = document.createElement('h1');
  title.textContent = 'Notes & Version History Report';
  title.style.margin = '0 0 10px 0';
  title.style.fontSize = '28px';
  title.style.color = '#1a1a1a';

  const reportDate = document.createElement('p');
  reportDate.textContent = `Report Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`;
  reportDate.style.margin = '0';
  reportDate.style.fontSize = '12px';
  reportDate.style.color = '#666';

  const totalNotes = document.createElement('p');
  totalNotes.textContent = `Total Periods with Notes: ${Object.keys(allNotes).length}`;
  totalNotes.style.margin = '5px 0 0 0';
  totalNotes.style.fontSize = '12px';
  totalNotes.style.color = '#666';

  header.appendChild(title);
  header.appendChild(reportDate);
  header.appendChild(totalNotes);
  wrapper.appendChild(header);

  // Notes content
  Object.entries(allNotes).forEach(([period, noteData], index) => {
    const periodSection = document.createElement('div');
    periodSection.style.marginBottom = '30px';
    periodSection.style.pageBreakInside = 'avoid';
    periodSection.style.borderLeft = '4px solid #10b981';
    periodSection.style.paddingLeft = '15px';

    // Period header
    const periodHeader = document.createElement('h2');
    periodHeader.textContent = `Period: ${period}`;
    periodHeader.style.margin = '0 0 10px 0';
    periodHeader.style.fontSize = '18px';
    periodHeader.style.color = '#10b981';

    periodSection.appendChild(periodHeader);

    // Current note
    const currentSection = document.createElement('div');
    currentSection.style.marginBottom = '15px';

    const currentTitle = document.createElement('h3');
    currentTitle.textContent = 'Current Note';
    currentTitle.style.margin = '0 0 8px 0';
    currentTitle.style.fontSize = '14px';
    currentTitle.style.color = '#333';
    currentTitle.style.fontWeight = 'bold';

    const currentContent = document.createElement('p');
    currentContent.textContent = noteData.note;
    currentContent.style.margin = '0 0 5px 0';
    currentContent.style.fontSize = '12px';
    currentContent.style.backgroundColor = '#f0fdf4';
    currentContent.style.padding = '10px';
    currentContent.style.borderRadius = '4px';
    currentContent.style.whiteSpace = 'pre-wrap';
    currentContent.style.wordWrap = 'break-word';

    const currentDate = document.createElement('p');
    currentDate.textContent = `Last Updated: ${formatTimestamp(noteData.timestamp)}`;
    currentDate.style.margin = '0';
    currentDate.style.fontSize = '11px';
    currentDate.style.color = '#666';
    currentDate.style.fontStyle = 'italic';

    currentSection.appendChild(currentTitle);
    currentSection.appendChild(currentContent);
    currentSection.appendChild(currentDate);
    periodSection.appendChild(currentSection);

    // Version history
    if (noteData.versions && noteData.versions.length > 0) {
      const historySection = document.createElement('div');
      historySection.style.marginTop = '15px';

      const historyTitle = document.createElement('h3');
      historyTitle.textContent = `Version History (${noteData.versions.length} previous versions)`;
      historyTitle.style.margin = '0 0 10px 0';
      historyTitle.style.fontSize = '14px';
      historyTitle.style.color = '#333';
      historyTitle.style.fontWeight = 'bold';

      historySection.appendChild(historyTitle);

      // Display versions in reverse order (newest first)
      const reversedVersions = [...noteData.versions].reverse();
      reversedVersions.forEach((version) => {
        const versionDiv = document.createElement('div');
        versionDiv.style.marginBottom = '12px';
        versionDiv.style.paddingBottom = '12px';
        versionDiv.style.borderBottom = '1px solid #e5e7eb';

        const versionHeader = document.createElement('p');
        versionHeader.textContent = `Version ${version.version} - ${formatTimestamp(version.timestamp)}`;
        versionHeader.style.margin = '0 0 5px 0';
        versionHeader.style.fontSize = '11px';
        versionHeader.style.color = '#666';
        versionHeader.style.fontWeight = 'bold';

        const versionContent = document.createElement('p');
        versionContent.textContent = version.content;
        versionContent.style.margin = '0';
        versionContent.style.fontSize = '11px';
        versionContent.style.backgroundColor = '#f9fafb';
        versionContent.style.padding = '8px';
        versionContent.style.borderRadius = '3px';
        versionContent.style.whiteSpace = 'pre-wrap';
        versionContent.style.wordWrap = 'break-word';

        versionDiv.appendChild(versionHeader);
        versionDiv.appendChild(versionContent);
        historySection.appendChild(versionDiv);
      });

      periodSection.appendChild(historySection);
    }

    wrapper.appendChild(periodSection);

    // Add page break between periods (except for the last one)
    if (index < Object.keys(allNotes).length - 1) {
      const pageBreak = document.createElement('div');
      pageBreak.style.pageBreakAfter = 'always';
      pageBreak.style.height = '0';
      wrapper.appendChild(pageBreak);
    }
  });

  // Footer
  const footer = document.createElement('div');
  footer.style.marginTop = '40px';
  footer.style.paddingTop = '15px';
  footer.style.borderTop = '1px solid #ddd';
  footer.style.fontSize = '10px';
  footer.style.color = '#999';
  footer.style.textAlign = 'center';
  footer.textContent = 'This report contains confidential financial annotations. © Bank Financial Dashboard';

  wrapper.appendChild(footer);

  return wrapper;
};

/**
 * Export notes for a specific period with all versions
 */
export const exportPeriodNotesAsExcel = (period: string, filename?: string) => {
  try {
    const allNotes = getAllNotes();
    const noteData = allNotes[period];

    if (!noteData) {
      alert(`No notes found for period ${period}`);
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Current note
    const currentSheet = XLSX.utils.json_to_sheet([{
      'Period': period,
      'Current Note': noteData.note,
      'Last Updated': formatTimestamp(noteData.timestamp),
      'Total Versions': noteData.versions?.length || 0
    }]);
    currentSheet['!cols'] = [
      { wch: 12 },
      { wch: 50 },
      { wch: 20 },
      { wch: 14 }
    ];
    XLSX.utils.book_append_sheet(workbook, currentSheet, 'Current');

    // Sheet 2: Version history
    if (noteData.versions && noteData.versions.length > 0) {
      const historyData = noteData.versions.map(version => ({
        'Version': version.version,
        'Content': version.content,
        'Date': formatTimestamp(version.timestamp)
      }));

      const historySheet = XLSX.utils.json_to_sheet(historyData);
      historySheet['!cols'] = [
        { wch: 10 },
        { wch: 50 },
        { wch: 20 }
      ];
      XLSX.utils.book_append_sheet(workbook, historySheet, 'History');
    }

    const finalFilename = filename || `notes_${period}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, finalFilename);
  } catch (error) {
    console.error('Error exporting period notes to Excel:', error);
    throw new Error('Failed to export period notes to Excel');
  }
};

/**
 * Export notes for a specific period with all versions as PDF
 */
export const exportPeriodNotesAsPDF = async (period: string, filename?: string) => {
  try {
    const allNotes = getAllNotes();
    const noteData = allNotes[period];

    if (!noteData) {
      alert(`No notes found for period ${period}`);
      return;
    }

    const htmlContent = createPeriodNotesHTMLContent(period, noteData);

    const pdfOptions = {
      margin: 10 as any,
      filename: filename || `notes_${period}_${new Date().toISOString().split('T')[0]}.pdf`,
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

    await (html2pdf() as any).set(pdfOptions).from(htmlContent).save();
  } catch (error) {
    console.error('Error exporting period notes to PDF:', error);
    throw new Error('Failed to export period notes to PDF');
  }
};

/**
 * Create HTML content for period notes PDF export
 */
const createPeriodNotesHTMLContent = (period: string, noteData: RowNote): HTMLElement => {
  const wrapper = document.createElement('div');
  wrapper.style.fontFamily = 'Arial, sans-serif';
  wrapper.style.padding = '20px';
  wrapper.style.lineHeight = '1.6';
  wrapper.style.color = '#333';

  // Header
  const header = document.createElement('div');
  header.style.marginBottom = '30px';
  header.style.borderBottom = '3px solid #10b981';
  header.style.paddingBottom = '15px';

  const title = document.createElement('h1');
  title.textContent = `Notes for Period: ${period}`;
  title.style.margin = '0 0 10px 0';
  title.style.fontSize = '28px';
  title.style.color = '#1a1a1a';

  const reportDate = document.createElement('p');
  reportDate.textContent = `Report Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`;
  reportDate.style.margin = '0';
  reportDate.style.fontSize = '12px';
  reportDate.style.color = '#666';

  const versionCount = document.createElement('p');
  versionCount.textContent = `Total Versions: ${(noteData.versions?.length || 0) + 1}`;
  versionCount.style.margin = '5px 0 0 0';
  versionCount.style.fontSize = '12px';
  versionCount.style.color = '#666';

  header.appendChild(title);
  header.appendChild(reportDate);
  header.appendChild(versionCount);
  wrapper.appendChild(header);

  // Current note
  const currentSection = document.createElement('div');
  currentSection.style.marginBottom = '30px';

  const currentTitle = document.createElement('h2');
  currentTitle.textContent = 'Current Note';
  currentTitle.style.margin = '0 0 10px 0';
  currentTitle.style.fontSize = '18px';
  currentTitle.style.color = '#10b981';

  const currentContent = document.createElement('p');
  currentContent.textContent = noteData.note;
  currentContent.style.margin = '0 0 10px 0';
  currentContent.style.fontSize = '13px';
  currentContent.style.backgroundColor = '#f0fdf4';
  currentContent.style.padding = '15px';
  currentContent.style.borderRadius = '4px';
  currentContent.style.whiteSpace = 'pre-wrap';
  currentContent.style.wordWrap = 'break-word';

  const currentDate = document.createElement('p');
  currentDate.textContent = `Last Updated: ${formatTimestamp(noteData.timestamp)}`;
  currentDate.style.margin = '0';
  currentDate.style.fontSize = '12px';
  currentDate.style.color = '#666';
  currentDate.style.fontStyle = 'italic';

  currentSection.appendChild(currentTitle);
  currentSection.appendChild(currentContent);
  currentSection.appendChild(currentDate);
  wrapper.appendChild(currentSection);

  // Version history
  if (noteData.versions && noteData.versions.length > 0) {
    const historySection = document.createElement('div');

    const historyTitle = document.createElement('h2');
    historyTitle.textContent = `Version History (${noteData.versions.length} previous versions)`;
    historyTitle.style.margin = '0 0 20px 0';
    historyTitle.style.fontSize = '18px';
    historyTitle.style.color = '#10b981';

    historySection.appendChild(historyTitle);

    const reversedVersions = [...noteData.versions].reverse();
    reversedVersions.forEach((version, index) => {
      const versionDiv = document.createElement('div');
      versionDiv.style.marginBottom = '20px';
      versionDiv.style.paddingBottom = '20px';
      versionDiv.style.borderBottom = '1px solid #e5e7eb';

      const versionHeader = document.createElement('h3');
      versionHeader.textContent = `Version ${version.version}`;
      versionHeader.style.margin = '0 0 5px 0';
      versionHeader.style.fontSize = '14px';
      versionHeader.style.color = '#333';

      const versionDate = document.createElement('p');
      versionDate.textContent = `Created: ${formatTimestamp(version.timestamp)}`;
      versionDate.style.margin = '0 0 10px 0';
      versionDate.style.fontSize = '12px';
      versionDate.style.color = '#666';
      versionDate.style.fontStyle = 'italic';

      const versionContent = document.createElement('p');
      versionContent.textContent = version.content;
      versionContent.style.margin = '0';
      versionContent.style.fontSize = '12px';
      versionContent.style.backgroundColor = '#f9fafb';
      versionContent.style.padding = '12px';
      versionContent.style.borderRadius = '3px';
      versionContent.style.whiteSpace = 'pre-wrap';
      versionContent.style.wordWrap = 'break-word';

      versionDiv.appendChild(versionHeader);
      versionDiv.appendChild(versionDate);
      versionDiv.appendChild(versionContent);
      historySection.appendChild(versionDiv);

      // Add page break between versions if there are many
      if (index < reversedVersions.length - 1 && reversedVersions.length > 3) {
        const pageBreak = document.createElement('div');
        pageBreak.style.pageBreakAfter = 'always';
        pageBreak.style.height = '0';
        historySection.appendChild(pageBreak);
      }
    });

    wrapper.appendChild(historySection);
  }

  // Footer
  const footer = document.createElement('div');
  footer.style.marginTop = '40px';
  footer.style.paddingTop = '15px';
  footer.style.borderTop = '1px solid #ddd';
  footer.style.fontSize = '10px';
  footer.style.color = '#999';
  footer.style.textAlign = 'center';
  footer.textContent = 'This report contains confidential financial annotations. © Bank Financial Dashboard';

  wrapper.appendChild(footer);

  return wrapper;
};

/**
 * Export filtered notes with version history as Excel
 */
export const exportFilteredNotesAsExcel = (
  filteredNotes: Record<string, RowNote>,
  filename: string = 'filtered_notes_export.xlsx',
  filterOptions?: any
) => {
  try {
    if (Object.keys(filteredNotes).length === 0) {
      alert('No notes match the selected filters');
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Summary of filtered notes (current versions)
    const summaryData = Object.entries(filteredNotes).map(([period, noteData]) => ({
      'Period': period,
      'Current Note': noteData.note,
      'Last Updated': formatTimestamp(noteData.timestamp),
      'Total Versions': noteData.versions?.length || 0
    }));

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    summarySheet['!cols'] = [
      { wch: 12 }, // Period
      { wch: 40 }, // Current Note
      { wch: 20 }, // Last Updated
      { wch: 14 }  // Total Versions
    ];
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Notes Summary');

    // Sheet 2: Complete version history for each period
    const historyRows: any[] = [];
    Object.entries(filteredNotes).forEach(([period, noteData]) => {
      // Add current version
      historyRows.push({
        'Period': period,
        'Version': 'Current',
        'Content': noteData.note,
        'Date Modified': formatTimestamp(noteData.timestamp),
        'Version Number': noteData.versions?.length || 0
      });

      // Add all previous versions in reverse chronological order
      if (noteData.versions && noteData.versions.length > 0) {
        const reversedVersions = [...noteData.versions].reverse();
        reversedVersions.forEach((version, index) => {
          historyRows.push({
            'Period': period,
            'Version': `v${version.version}`,
            'Content': version.content,
            'Date Modified': formatTimestamp(version.timestamp),
            'Version Number': version.version
          });
        });
      }
    });

    const historySheet = XLSX.utils.json_to_sheet(historyRows);
    historySheet['!cols'] = [
      { wch: 12 }, // Period
      { wch: 10 }, // Version
      { wch: 50 }, // Content
      { wch: 20 }, // Date Modified
      { wch: 14 }  // Version Number
    ];
    XLSX.utils.book_append_sheet(workbook, historySheet, 'Version History');

    // Sheet 3: Statistics
    const stats = Object.entries(filteredNotes).map(([period, noteData]) => ({
      'Period': period,
      'First Note Created': formatTimestamp(noteData.timestamp - (noteData.versions?.reduce((sum, v) => sum + 1, 0) || 0) * 60000),
      'Last Modified': formatTimestamp(noteData.timestamp),
      'Total Edits': (noteData.versions?.length || 0) + 1,
      'Current Note Length': noteData.note.length
    }));

    const statsSheet = XLSX.utils.json_to_sheet(stats);
    statsSheet['!cols'] = [
      { wch: 12 }, // Period
      { wch: 20 }, // First Note Created
      { wch: 20 }, // Last Modified
      { wch: 12 }, // Total Edits
      { wch: 18 }  // Current Note Length
    ];
    XLSX.utils.book_append_sheet(workbook, statsSheet, 'Statistics');

    // Sheet 4: Filter Information
    const filterInfo = [[
      'Filter Applied',
      filterOptions?.keyword ? `Keyword: ${filterOptions.keyword}` : 'No keyword filter',
    ], [
      'Date Range',
      filterOptions?.startDate && filterOptions?.endDate
        ? `${new Date(filterOptions.startDate).toLocaleDateString()} to ${new Date(filterOptions.endDate).toLocaleDateString()}`
        : 'No date range filter',
    ], [
      'Export Date',
      new Date().toLocaleString(),
    ], [
      'Total Notes Exported',
      Object.keys(filteredNotes).length,
    ]];

    const filterSheet = XLSX.utils.aoa_to_sheet(filterInfo);
    filterSheet['!cols'] = [{ wch: 20 }, { wch: 50 }];
    XLSX.utils.book_append_sheet(workbook, filterSheet, 'Filter Info');

    // Write file
    XLSX.writeFile(workbook, filename);
  } catch (error) {
    console.error('Error exporting filtered notes to Excel:', error);
    throw new Error('Failed to export filtered notes to Excel');
  }
};

/**
 * Export filtered notes with version history as PDF
 */
export const exportFilteredNotesAsPDF = async (
  filteredNotes: Record<string, RowNote>,
  filename: string = 'filtered_notes_export.pdf',
  filterOptions?: any
) => {
  try {
    if (Object.keys(filteredNotes).length === 0) {
      alert('No notes match the selected filters');
      return;
    }

    // Create HTML content for PDF
    const htmlContent = createFilteredNotesHTMLContent(filteredNotes, filterOptions);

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
    await (html2pdf() as any).set(pdfOptions).from(htmlContent).save();
  } catch (error) {
    console.error('Error exporting filtered notes to PDF:', error);
    throw new Error('Failed to export filtered notes to PDF');
  }
};

/**
 * Create HTML content for filtered notes PDF export
 */
const createFilteredNotesHTMLContent = (
  filteredNotes: Record<string, RowNote>,
  filterOptions?: any
): HTMLElement => {
  const wrapper = document.createElement('div');
  wrapper.style.fontFamily = 'Arial, sans-serif';
  wrapper.style.padding = '20px';
  wrapper.style.lineHeight = '1.6';
  wrapper.style.color = '#333';

  // Header
  const header = document.createElement('div');
  header.style.marginBottom = '30px';
  header.style.borderBottom = '3px solid #10b981';
  header.style.paddingBottom = '15px';

  const title = document.createElement('h1');
  title.textContent = 'Filtered Notes & Version History Report';
  title.style.margin = '0 0 10px 0';
  title.style.fontSize = '28px';
  title.style.color = '#1a1a1a';

  const reportDate = document.createElement('p');
  reportDate.textContent = `Report Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`;
  reportDate.style.margin = '0';
  reportDate.style.fontSize = '12px';
  reportDate.style.color = '#666';

  const totalNotes = document.createElement('p');
  totalNotes.textContent = `Total Periods with Notes: ${Object.keys(filteredNotes).length}`;
  totalNotes.style.margin = '5px 0 0 0';
  totalNotes.style.fontSize = '12px';
  totalNotes.style.color = '#666';

  header.appendChild(title);
  header.appendChild(reportDate);
  header.appendChild(totalNotes);

  // Filter info section
  if (filterOptions) {
    const filterSection = document.createElement('div');
    filterSection.style.marginTop = '15px';
    filterSection.style.padding = '12px';
    filterSection.style.backgroundColor = '#eff6ff';
    filterSection.style.borderLeft = '4px solid #3b82f6';
    filterSection.style.borderRadius = '4px';

    const filterTitle = document.createElement('p');
    filterTitle.textContent = 'Applied Filters:';
    filterTitle.style.margin = '0 0 8px 0';
    filterTitle.style.fontSize = '12px';
    filterTitle.style.fontWeight = 'bold';
    filterTitle.style.color = '#1e40af';

    const filterDetails = document.createElement('p');
    const filterParts: string[] = [];
    if (filterOptions.keyword) {
      filterParts.push(`Keyword: "${filterOptions.keyword}"`);
    }
    if (filterOptions.startDate && filterOptions.endDate) {
      const start = new Date(filterOptions.startDate).toLocaleDateString();
      const end = new Date(filterOptions.endDate).toLocaleDateString();
      filterParts.push(`Date Range: ${start} to ${end}`);
    }
    filterDetails.textContent = filterParts.length > 0 ? filterParts.join(' | ') : 'No filters applied';
    filterDetails.style.margin = '0';
    filterDetails.style.fontSize = '11px';
    filterDetails.style.color = '#1e40af';

    filterSection.appendChild(filterTitle);
    filterSection.appendChild(filterDetails);
    header.appendChild(filterSection);
  }

  wrapper.appendChild(header);

  // Notes content
  Object.entries(filteredNotes).forEach(([period, noteData], index) => {
    const periodSection = document.createElement('div');
    periodSection.style.marginBottom = '30px';
    periodSection.style.pageBreakInside = 'avoid';
    periodSection.style.borderLeft = '4px solid #10b981';
    periodSection.style.paddingLeft = '15px';

    // Period header
    const periodHeader = document.createElement('h2');
    periodHeader.textContent = `Period: ${period}`;
    periodHeader.style.margin = '0 0 10px 0';
    periodHeader.style.fontSize = '18px';
    periodHeader.style.color = '#10b981';

    periodSection.appendChild(periodHeader);

    // Current note
    const currentSection = document.createElement('div');
    currentSection.style.marginBottom = '15px';

    const currentTitle = document.createElement('h3');
    currentTitle.textContent = 'Current Note';
    currentTitle.style.margin = '0 0 8px 0';
    currentTitle.style.fontSize = '14px';
    currentTitle.style.color = '#333';
    currentTitle.style.fontWeight = 'bold';

    const currentContent = document.createElement('p');
    currentContent.textContent = noteData.note;
    currentContent.style.margin = '0 0 5px 0';
    currentContent.style.fontSize = '12px';
    currentContent.style.backgroundColor = '#f0fdf4';
    currentContent.style.padding = '10px';
    currentContent.style.borderRadius = '4px';
    currentContent.style.whiteSpace = 'pre-wrap';
    currentContent.style.wordWrap = 'break-word';

    const currentDate = document.createElement('p');
    currentDate.textContent = `Last Updated: ${formatTimestamp(noteData.timestamp)}`;
    currentDate.style.margin = '0';
    currentDate.style.fontSize = '11px';
    currentDate.style.color = '#666';
    currentDate.style.fontStyle = 'italic';

    currentSection.appendChild(currentTitle);
    currentSection.appendChild(currentContent);
    currentSection.appendChild(currentDate);
    periodSection.appendChild(currentSection);

    // Version history
    if (noteData.versions && noteData.versions.length > 0) {
      const historySection = document.createElement('div');
      historySection.style.marginTop = '15px';

      const historyTitle = document.createElement('h3');
      historyTitle.textContent = `Version History (${noteData.versions.length} previous versions)`;
      historyTitle.style.margin = '0 0 10px 0';
      historyTitle.style.fontSize = '14px';
      historyTitle.style.color = '#333';
      historyTitle.style.fontWeight = 'bold';

      historySection.appendChild(historyTitle);

      // Display versions in reverse order (newest first)
      const reversedVersions = [...noteData.versions].reverse();
      reversedVersions.forEach((version) => {
        const versionDiv = document.createElement('div');
        versionDiv.style.marginBottom = '12px';
        versionDiv.style.paddingBottom = '12px';
        versionDiv.style.borderBottom = '1px solid #e5e7eb';

        const versionHeader = document.createElement('p');
        versionHeader.textContent = `Version ${version.version} - ${formatTimestamp(version.timestamp)}`;
        versionHeader.style.margin = '0 0 5px 0';
        versionHeader.style.fontSize = '11px';
        versionHeader.style.color = '#666';
        versionHeader.style.fontWeight = 'bold';

        const versionContent = document.createElement('p');
        versionContent.textContent = version.content;
        versionContent.style.margin = '0';
        versionContent.style.fontSize = '11px';
        versionContent.style.backgroundColor = '#f9fafb';
        versionContent.style.padding = '8px';
        versionContent.style.borderRadius = '3px';
        versionContent.style.whiteSpace = 'pre-wrap';
        versionContent.style.wordWrap = 'break-word';

        versionDiv.appendChild(versionHeader);
        versionDiv.appendChild(versionContent);
        historySection.appendChild(versionDiv);
      });

      periodSection.appendChild(historySection);
    }

    wrapper.appendChild(periodSection);

    // Add page break between periods (except for the last one)
    if (index < Object.keys(filteredNotes).length - 1) {
      const pageBreak = document.createElement('div');
      pageBreak.style.pageBreakAfter = 'always';
      pageBreak.style.height = '0';
      wrapper.appendChild(pageBreak);
    }
  });

  // Footer
  const footer = document.createElement('div');
  footer.style.marginTop = '40px';
  footer.style.paddingTop = '15px';
  footer.style.borderTop = '1px solid #ddd';
  footer.style.fontSize = '10px';
  footer.style.color = '#999';
  footer.style.textAlign = 'center';
  footer.textContent = 'This report contains confidential financial annotations. © Bank Financial Dashboard';

  wrapper.appendChild(footer);

  return wrapper;
};

/**
 * Generate filename for note exports
 */
export const generateNoteExportFilename = (format: 'pdf' | 'xlsx', period?: string): string => {
  const timestamp = new Date().toISOString().split('T')[0];
  const periodPart = period ? `_${period}` : '';
  const extension = format;
  return `notes_export${periodPart}_${timestamp}.${extension}`;
};
