import React from 'react';
import { FileUp, Plus, Download, Printer, Sparkles, ShieldCheck, Search, Filter, RefreshCw } from 'lucide-react';

interface NavbarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  onOpenUploadModal: () => void;
  onOpenNewNocModal: () => void;
  onExportCsv: () => void;
  onOpenPrintView: () => void;
  onOpenAiReportModal: () => void;
  onResetSampleData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onOpenUploadModal,
  onOpenNewNocModal,
  onExportCsv,
  onOpenPrintView,
  onOpenAiReportModal,
  onResetSampleData,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Brand & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-black text-lg shadow-lg shadow-blue-500/20 text-white">
                NOC
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight text-white">Infrastructure NOC Tracker</h1>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-900/60 text-blue-300 border border-blue-700/50">
                    Live NOC Suite
                  </span>
                </div>
                <p className="text-xs text-slate-400">Daily Authority Clearance Matrix & Executive Print Engine</p>
              </div>
            </div>

            {/* Mobile Actions Toggle / Helper */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                onClick={onOpenPrintView}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
                title="Print 1-Page Summary"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenUploadModal}
                className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors"
                title="Upload Daily Updates"
              >
                <FileUp className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-1 max-w-xl items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by NOC #, Project Code, Client, or Location..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-800/90 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="relative min-w-[140px]">
              <select
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
                className="w-full py-2 pl-3 pr-8 bg-slate-800 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All NOC Statuses</option>
                <option value="Approved">Approved</option>
                <option value="In Progress">In Progress</option>
                <option value="Conditional">Conditional</option>
                <option value="Critical Delay">Critical Delay</option>
                <option value="Pending Submission">Pending Submission</option>
              </select>
              <Filter className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={onOpenUploadModal}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
              title="Upload Daily Update CSV/Excel"
            >
              <FileUp className="w-4 h-4" />
              <span>Upload Daily Update</span>
            </button>

            <button
              onClick={onOpenNewNocModal}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New NOC</span>
            </button>

            <button
              onClick={onExportCsv}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-all cursor-pointer"
              title="Export Current NOCs to CSV"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onOpenAiReportModal}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 border border-indigo-700/60 text-xs font-semibold rounded-lg transition-all cursor-pointer"
              title="AI Daily Executive Summary"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Daily Brief</span>
            </button>

            <button
              onClick={onOpenPrintView}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              title="One-Click Printable PDF View"
            >
              <Printer className="w-4 h-4" />
              <span>Print 1-Page PDF</span>
            </button>

            <button
              onClick={onResetSampleData}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors ml-1"
              title="Reset Sample NOC Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
