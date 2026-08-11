import React from 'react';
import { NOCRecord, AUTHORITIES_LIST } from '../types/noc';
import { Printer, ArrowLeft, Download, CheckCircle2, AlertTriangle, Clock, XCircle, FileText } from 'lucide-react';

interface PrintOnePageViewProps {
  nocs: NOCRecord[];
  onClose: () => void;
  filterTitle?: string;
}

export const PrintOnePageView: React.FC<PrintOnePageViewProps> = ({ nocs, onClose, filterTitle = 'All Projects Summary' }) => {
  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Calculate overall metrics
  const totalNocs = nocs.length;
  const fullyApproved = nocs.filter((n) => n.overallStatus === 'Approved').length;
  const inProgress = nocs.filter((n) => n.overallStatus === 'In Progress').length;
  const critical = nocs.filter((n) => n.overallStatus === 'Critical Delay' || n.overallStatus === 'Rejected').length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 print:p-0 print:bg-white print:text-black">
      {/* Top action bar (Hidden when printing) */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">One-Page Landscape NOC Printable View</h1>
            <p className="text-xs text-slate-400">Optimized for A4/A3 Landscape PDF generation or direct printing</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save to PDF
          </button>
        </div>
      </div>

      {/* The Printable Page Container */}
      <div className="max-w-[1400px] mx-auto bg-white text-slate-900 p-6 rounded-xl shadow-2xl print:shadow-none print:rounded-none print:p-2 border border-slate-200 print:border-none print:max-w-none">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-4 mb-4">
          <div className="flex justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-700 text-white font-black flex items-center justify-center rounded text-sm print:bg-black">
                  NOC
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight text-slate-900 print:text-black">
                    INFRASTRUCTURE NOC STATUS TRACKER SHEET
                  </h2>
                  <p className="text-xs text-slate-600 font-medium">
                    Daily Authority Clearance Summary Report | Scope: {filterTitle}
                  </p>
                </div>
              </div>
            </div>

            <div className="text-right text-xs text-slate-700 space-y-1">
              <div><span className="font-bold text-slate-900">DATE:</span> {todayStr}</div>
              <div><span className="font-bold text-slate-900">PREPARED BY:</span> NOC Engineering Section</div>
              <div><span className="font-bold text-slate-900">TOTAL RECORDS:</span> {totalNocs} Projects</div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs border border-slate-300 rounded p-1.5 bg-slate-50 print:bg-white">
            <div className="border-r border-slate-300">
              <span className="text-slate-500 font-semibold uppercase block text-[10px]">Total NOCs</span>
              <span className="font-bold text-slate-900 text-sm">{totalNocs}</span>
            </div>
            <div className="border-r border-slate-300">
              <span className="text-slate-500 font-semibold uppercase block text-[10px]">Fully Cleared</span>
              <span className="font-bold text-emerald-700 text-sm">{fullyApproved}</span>
            </div>
            <div className="border-r border-slate-300">
              <span className="text-slate-500 font-semibold uppercase block text-[10px]">In Review</span>
              <span className="font-bold text-blue-700 text-sm">{inProgress}</span>
            </div>
            <div>
              <span className="text-slate-500 font-semibold uppercase block text-[10px]">Critical Bottlenecks</span>
              <span className="font-bold text-rose-700 text-sm">{critical}</span>
            </div>
          </div>
        </div>

        {/* Master NOC Grid Table - Engineered for 1-Page Landscape Fit */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[10px] border-collapse border border-slate-800">
            <thead>
              <tr className="bg-slate-800 text-white font-bold tracking-wider print:bg-slate-900">
                <th className="p-1 border border-slate-700 min-w-[80px]">NOC NUMBER</th>
                <th className="p-1 border border-slate-700 min-w-[70px]">PROJ CODE</th>
                <th className="p-1 border border-slate-700 min-w-[140px]">PROJECT</th>
                <th className="p-1 border border-slate-700 min-w-[90px]">CLIENT</th>
                <th className="p-1 border border-slate-700 min-w-[110px]">LOCATION</th>
                
                {/* 20 Authorities */}
                {AUTHORITIES_LIST.map((auth) => (
                  <th
                    key={auth.key}
                    className="p-1 border border-slate-700 text-center uppercase min-w-[36px] max-w-[48px] text-[9px] leading-tight"
                    title={auth.label}
                  >
                    {auth.shortLabel}
                  </th>
                ))}

                <th className="p-1 border border-slate-700 text-center min-w-[65px]">APPROVED STATUS</th>
                <th className="p-1 border border-slate-700 text-center min-w-[70px]">NOC STATUS</th>
              </tr>
            </thead>
            <tbody>
              {nocs.map((noc, idx) => {
                let approvedCount = 0;
                let applicableCount = 0;

                AUTHORITIES_LIST.forEach((auth) => {
                  const detail = noc.authorities[auth.key];
                  if (detail && detail.status !== 'N/A') {
                    applicableCount++;
                    if (detail.status === 'Approved') approvedCount++;
                  }
                });

                const pct = applicableCount > 0 ? Math.round((approvedCount / applicableCount) * 100) : 0;

                return (
                  <tr
                    key={noc.id}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50 print:bg-white'}
                  >
                    <td className="p-1 border border-slate-400 font-bold text-slate-900 whitespace-nowrap">
                      {noc.nocNumber}
                    </td>
                    <td className="p-1 border border-slate-400 font-mono text-slate-800 font-semibold whitespace-nowrap">
                      {noc.projectCode}
                    </td>
                    <td className="p-1 border border-slate-400 font-medium text-slate-900 line-clamp-2 max-w-[180px]">
                      {noc.project}
                    </td>
                    <td className="p-1 border border-slate-400 text-slate-800">{noc.client}</td>
                    <td className="p-1 border border-slate-400 text-slate-700 text-[9.5px] truncate max-w-[120px]">
                      {noc.location}
                    </td>

                    {/* Authority columns */}
                    {AUTHORITIES_LIST.map((auth) => {
                      const detail = noc.authorities[auth.key];
                      const status = detail?.status || 'Pending Submission';
                      
                      let badgeBg = 'bg-slate-100 text-slate-600 border-slate-300';
                      let letter = 'P';

                      if (status === 'Approved') {
                        badgeBg = 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold print:bg-emerald-200';
                        letter = 'APP';
                      } else if (status === 'Conditional') {
                        badgeBg = 'bg-amber-100 text-amber-900 border-amber-400 font-bold print:bg-amber-200';
                        letter = 'CND';
                      } else if (status === 'Under Review') {
                        badgeBg = 'bg-blue-100 text-blue-900 border-blue-400 font-bold print:bg-blue-200';
                        letter = 'REV';
                      } else if (status === 'Rejected') {
                        badgeBg = 'bg-rose-100 text-rose-900 border-rose-400 font-bold print:bg-rose-200';
                        letter = 'REJ';
                      } else if (status === 'N/A') {
                        badgeBg = 'bg-slate-100 text-slate-400 border-slate-200';
                        letter = '-';
                      }

                      return (
                        <td
                          key={auth.key}
                          className="p-0.5 border border-slate-300 text-center align-middle"
                          title={`${auth.label}: ${status} ${detail?.refNo ? `[Ref: ${detail.refNo}]` : ''}`}
                        >
                          <span
                            className={`inline-block w-full py-0.5 px-0.5 text-[8.5px] rounded border ${badgeBg} truncate font-mono`}
                          >
                            {letter}
                          </span>
                        </td>
                      );
                    })}

                    <td className="p-1 border border-slate-400 text-center font-bold font-mono text-slate-900">
                      {approvedCount}/{applicableCount}
                      <span className="block text-[8px] text-slate-500 font-normal">({pct}%)</span>
                    </td>

                    <td className="p-1 border border-slate-400 text-center align-middle">
                      <span
                        className={`inline-block px-1.5 py-0.5 text-[9px] font-bold rounded uppercase border ${
                          noc.overallStatus === 'Approved'
                            ? 'bg-emerald-700 text-white border-emerald-800'
                            : noc.overallStatus === 'Critical Delay' || noc.overallStatus === 'Rejected'
                            ? 'bg-rose-700 text-white border-rose-800'
                            : 'bg-amber-600 text-white border-amber-700'
                        }`}
                      >
                        {noc.overallStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Legend & Signature Block */}
        <div className="mt-4 border-t border-slate-400 pt-3 text-[10px] text-slate-700 flex justify-between items-end gap-4 print:pt-2">
          <div>
            <div className="font-bold text-slate-900 uppercase tracking-wider mb-1">AUTHORITY STATUS LEGEND:</div>
            <div className="flex flex-wrap gap-2 text-[9px]">
              <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-400 font-bold rounded">APP: Approved</span>
              <span className="px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-400 font-bold rounded">CND: Conditional</span>
              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-900 border border-blue-400 font-bold rounded">REV: Under Review</span>
              <span className="px-1.5 py-0.5 bg-rose-100 text-rose-900 border border-rose-400 font-bold rounded">REJ: Rejected / Objection</span>
              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 border border-slate-300 rounded">P: Pending Submittal</span>
              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-400 border border-slate-200 rounded">-: Not Applicable</span>
            </div>
          </div>

          <div className="flex gap-8 text-center text-slate-800 text-[10px]">
            <div>
              <div className="w-36 border-b border-slate-800 mb-1 h-6"></div>
              <span className="font-bold">NOC Engineer Signature</span>
            </div>
            <div>
              <div className="w-36 border-b border-slate-800 mb-1 h-6"></div>
              <span className="font-bold">Project Director Approval</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
