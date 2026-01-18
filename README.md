# Bank Financial Dashboard

A comprehensive financial analysis dashboard built with React 19, Tailwind CSS 4, and Chart.js. This application provides detailed visualizations of bank financial performance metrics from 2020 to 2025, with advanced annotation capabilities including version history tracking, tagging, and audit trail management.

## 🎯 Features

### Core Dashboard
- **Interactive Financial Visualizations**: Chart.js-powered charts displaying revenue trends, expense analysis, net income, and financial ratios
- **Multi-Period Analysis**: View financial data across 24 quarters (2020 Q1 - 2025 Q4)
- **Comprehensive Financial Statements**: Income Statement, Balance Sheet, and Financial Ratios
- **Date Range Filtering**: Quick filters for Last Quarter, Last Year, Year-to-Date, or custom date ranges
- **Responsive Design**: Fully responsive layout optimized for desktop and tablet viewing

### Advanced Note Management
- **Note Annotations**: Add detailed annotations to any financial period with automatic version tracking
- **Version History**: Track all changes to notes with timestamps and complete revision history
- **Note Comparison**: Side-by-side comparison of note versions with word-level diff highlighting
- **Note Tagging**: Categorize notes with 10 predefined tags (Risk Assessment, Performance Review, Compliance, Liquidity, Profitability, Credit Quality, Operational, Regulatory, Market Analysis, Strategic)
- **Tag-Based Filtering**: Filter notes by single or multiple tags with OR/AND matching modes

### Export & Reporting
- **Note Export**: Export all notes with version history in PDF or Excel formats
- **Filtered Exports**: Export notes filtered by date range or keyword search
- **Audit Trail Reports**: Generate comprehensive audit reports showing all note modifications with timestamps and change summaries
- **Multi-Format Support**: Export as Excel, CSV, or PDF depending on use case

### Compliance & Governance
- **Audit Trail Tracking**: Automatic recording of all note creation, updates, deletions, and tag changes
- **Change Summaries**: Detailed tracking of content changes including character and word count modifications
- **Compliance Documentation**: Generate audit reports for regulatory and governance requirements
- **Complete History**: Maintain full audit trail for accountability and transparency

## 🛠️ Technology Stack

- **Frontend Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS 4 with custom design tokens
- **UI Components**: shadcn/ui component library
- **Charting**: Chart.js with responsive canvas rendering
- **Routing**: Wouter for client-side navigation
- **Build Tool**: Vite for fast development and optimized production builds
- **Export Libraries**: xlsx (Excel export), jsPDF (PDF generation)
- **State Management**: React hooks and context API

## 📦 Project Structure

```
bank_financial_dashboard/
├── client/
│   ├── public/
│   │   └── images/              # Static image assets
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   │   ├── DataTable.tsx    # Main financial data table with note management
│   │   │   ├── NoteExportButton.tsx
│   │   │   ├── NoteComparisonView.tsx
│   │   │   ├── NoteTagSelector.tsx
│   │   │   ├── AuditTrailExportButton.tsx
│   │   │   └── ...
│   │   ├── lib/                 # Utility functions and helpers
│   │   │   ├── notesManager.ts  # Note CRUD operations
│   │   │   ├── noteExport.ts    # Export functionality
│   │   │   ├── noteFilter.ts    # Note filtering logic
│   │   │   ├── textDiff.ts      # Version comparison algorithms
│   │   │   ├── tagManager.ts    # Tag management utilities
│   │   │   ├── auditTrail.ts    # Audit event tracking
│   │   │   └── ...
│   │   ├── pages/               # Page-level components
│   │   ├── contexts/            # React context providers
│   │   ├── hooks/               # Custom React hooks
│   │   ├── App.tsx              # Main application component
│   │   ├── main.tsx             # React entry point
│   │   └── index.css            # Global styles and design tokens
│   └── index.html
├── server/                       # Placeholder for backend integration
├── shared/                       # Shared types and constants
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm/pnpm
- Git for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ngys9919/manus-bank_dashboard_app.git
   cd manus-bank_dashboard_app
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Start the development server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:5173` (or the URL shown in terminal)

### Build for Production

```bash
pnpm build
# or
npm run build
```

The optimized production build will be created in the `dist/` directory.

## 📖 Usage Guide

### Viewing Financial Data
1. Use the **Date Range Filter** to select the time period you want to analyze
2. View financial metrics in the **Raw Data View** table
3. Scroll down to see **Income Statement**, **Balance Sheet**, and **Financial Ratios** sections
4. Charts update automatically based on selected date range

### Managing Notes
1. Click **Details** button on any row to expand and view period details
2. In the **Notes** section, add your annotations in the textarea
3. Click **Save Note** to save your annotation (automatically creates version history)
4. Use **Add Tags** to categorize your notes with relevant tags
5. Click **Version History** to view all previous versions
6. Use **Compare Versions** to see word-level changes between versions

### Exporting Data
1. **Export Notes**: Click "Export Notes" button to export all notes with version history
   - Choose "Export as PDF" or "Export as Excel"
   - Optionally use "Filter & Export" to filter by date range or keyword
2. **Export Audit Trail**: Click "Export Audit Trail" to generate compliance reports
   - Choose format: Excel, CSV, or PDF
   - Reports include action summary and detailed event log

### Filtering & Searching
- **Search Notes**: Use the "Search across all saved notes" input to find notes by keyword
- **Filter by Tags**: Click "Filter Tags" to show only notes with specific tags
- **Date Filtering**: Use the Date Filter button to restrict search to specific date ranges

## 🎨 Design Features

- **Modern UI**: Clean, professional interface with intuitive navigation
- **Color-Coded Tags**: Visual distinction for different note categories
- **Responsive Charts**: Interactive Chart.js visualizations that adapt to screen size
- **Accessible Components**: Built with accessibility best practices using shadcn/ui
- **Dark/Light Theme Support**: Tailwind CSS design tokens for consistent theming

## 📊 Data Structure

### Note Object
```typescript
interface RowNote {
  id: string;
  rowId: string;
  content: string;
  versions: NoteVersion[];
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

interface NoteVersion {
  version: number;
  content: string;
  timestamp: number;
}
```

### Audit Event
```typescript
interface AuditEvent {
  id: string;
  rowId: string;
  action: 'create' | 'update' | 'delete' | 'tag_added' | 'tag_removed';
  timestamp: number;
  previousContent?: string;
  newContent?: string;
  changesSummary: string;
}
```

## 🔄 Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** and test locally
   ```bash
   pnpm dev
   ```

3. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add your descriptive commit message"
   ```

4. **Push to GitHub**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Create a Pull Request** on GitHub

## 🐛 Known Limitations

- PDF export functionality may require additional configuration in some environments
- Chart.js visualizations are optimized for modern browsers (Chrome, Firefox, Safari, Edge)
- Large datasets (100+ notes) may impact performance on lower-end devices

## 🚧 Future Enhancements

- Backend integration for persistent data storage
- User authentication and multi-user collaboration
- Real-time collaborative annotations
- Advanced analytics and reporting dashboard
- Mobile app version
- API integration for live financial data feeds

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request with improvements, bug fixes, or new features.

## 📧 Support

For issues, questions, or suggestions, please open an issue on the GitHub repository.

---

**Built with ❤️ using React, Tailwind CSS, and Chart.js**

**Last Updated:** January 2026
