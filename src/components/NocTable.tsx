import React, { useState } from 'react';
import { NOCRecord, AUTHORITIES_LIST, AuthorityKey, AuthorityStatus } from '../types/noc';
import { CheckCircle2, Clock, AlertTriangle, XCircle, Minus, Edit3, Eye, MoreHorizontal, ArrowUpDown, ShieldAlert, Calendar } from 'lucide-react';

interface NocTableProps {
  nocs: NOCRecord[];
  onSelectNoc: (noc: NOCRecord) => void;
  onQuickUpdateAuthority: (nocId: string, authKey: AuthorityKey, newStatus: AuthorityStatus, refNo?: string) => void;
  onEditNoc: (noc: NOCRecord) => void;
}

export const NocTable: React.FC<NocTableProps> = ({ nocs, onSelectNoc, onQuickUpdateAuthority, onEditNoc }) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [editingCell, setEditingCell] = useState<{ nocId: string; authKey: AuthorityKey } | null>(null);
  const [quickRefNo, setQuickRefNo] = useState<string>('');

  // Filter authorities by category if selected
  const filteredAuthorities = AUTHORITIES_LIST.filter((a) => {
    if (categoryFilter === 'ALL') return true;
    return a.category === categoryFilter;
  });

  const getStatusBadge = (status: AuthorityStatus, refNo?: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center justify-center gap-1 w-full py-1 px-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-[11px] font-bold hover:bg-emerald-500/20 transition-colors">
            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">Approved</span>
          </span>
        );
      case 'Conditional':
        return (
          <span className="inline-flex items-center justify-center gap-1 w-full py-1 px-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded text-[11px] font-bold hover:bg-amber-500/20 transition-colors">
            <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="truncate">Conditional</span>
          </span>
        );
      case 'Under Review':
        return (
          <span className="inline-flex items-center justify-center gap-1 w-full py-1 px-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded text-[11px] font-bold hover:bg-blue-500/20 transition-colors">
            <Clock className="w-3 h-3 text-blue-400 shrink-0" />
            <span className="truncate">In Review</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center justify-center gap-1 w-full py-1 px-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded text-[11px] font-bold hover:bg-rose-500/20 transition-colors">
            <XCircle className="w-3 h-3 text-rose-400 shrink-0" />
            <span className="truncate">Objection</span>
          </span>
        );
      case 'N/A':
        return (
          <span className="inline-flex items-center justify-center gap-1 w-full py-1 px-1.5 bg-slate-800 text-slate-500 border border-slate-700 rounded text-[11px] font-medium">
            <Minus className="w-3 h-3 shrink-0" />
            <span>N/A</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center justify-center gap-1 w-full py-1 px-1.5 bg-slate-800 text-slate-400 border border-slate-700/80 rounded text-[11px] font-medium hover:bg-slate-700/60 transition-colors">
            <Clock className="w-3 h-3 text-slate-500 shrink-0" />
            <span className="truncate">Pending</span>
          </span>
        );
    }
  };

  const getOverallStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-md font-bold text-xs uppercase tracking-wide inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Approved
          </span>
        );
      case 'Critical Delay':
      case 'Rejected':
        return (
          <span className="px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-md font-bold text-xs uppercase tracking-wide inline-flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            Critical Delay
          </span>
        );
      case 'Conditional':
        return (
          <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-md font-bold text-xs uppercase tracking-wide inline-flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Conditional
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/40 rounded-md font-bold text-xs uppercase tracking-wide inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            In Progress
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden mb-8">
      {/* Table Header Control Strip */}
      <div className="p-4 bg-slate-800/90 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Authority Department Views:</span>
          <div className="flex flex-wrap gap-1">
            {['ALL', 'Utilities', 'RTA & Transport', 'Environment & DM', 'Telecom & Energy'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat === 'ALL' ? 'All Authorities (20)' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          Showing <span className="font-bold text-white">{nocs.length}</span> active NOC project record(s)
        </div>
      </div>

      {/* Main Table Wrapper with Horizontal Scroll */}
      <div className="overflow-x-auto max-h-[650px]">
        <table className="w-full text-left border-collapse">
          <thead>
            {/* Dark Blue Header styled like user uploaded image */}
            <tr className="bg-[#1e293b] text-slate-100 text-xs font-bold uppercase tracking-wider border-b-2 border-slate-700 sticky top-0 z-20 shadow-md">
              
              {/* Frozen Sticky Columns */}
              <th className="p-3 border-r border-slate-700/80 min-w-[130px] bg-[#1e293b] sticky left-0 z-30 shadow-r">
                NOC NUMBER
              </th>
              <th className="p-3 border-r border-slate-700/80 min-w-[110px] bg-[#1e293b] sticky left-[130px] z-30 shadow-r">
                PROJECT CODE
              </th>
              <th className="p-3 border-r border-slate-700/80 min-w-[220px] bg-[#1e293b] sticky left-[240px] z-30 shadow-r">
                PROJECT
              </th>
              
              <th className="p-3 border-r border-slate-700/80 min-w-[130px]">CLIENT</th>
              <th className="p-3 border-r border-slate-700/80 min-w-[150px]">LOCATION</th>

              {/* Dynamic Authority Headers from image */}
              {filteredAuthorities.map((auth) => (
                <th
                  key={auth.key}
                  className="p-2 border-r border-slate-700/80 text-center min-w-[110px] max-w-[130px] bg-[#1e293b] hover:bg-slate-700/80 transition-colors"
                  title={auth.label}
                >
                  <div className="text-[10px] font-extrabold leading-snug line-clamp-2 uppercase tracking-tight text-blue-200">
                    {auth.label}
                  </div>
                </th>
              ))}

              <th className="p-3 border-r border-slate-700/80 text-center min-w-[120px] bg-[#1e293b]">
                APPROVED STATUS
              </th>
              <th className="p-3 border-r border-slate-700/80 text-center min-w-[130px] bg-[#1e293b]">
                NOC STATUS
              </th>
              <th className="p-3 text-center min-w-[90px] bg-[#1e293b]">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800 text-xs">
            {nocs.length === 0 ? (
              <tr>
                <td colSpan={27} className="p-12 text-center text-slate-400">
                  <div className="max-w-md mx-auto space-y-2">
                    <Clock className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="font-medium text-slate-300">No NOC projects matched your search filter.</p>
                    <p className="text-xs text-slate-500">Try adjusting your search terms or status dropdown filter.</p>
                  </div>
                </td>
              </tr>
            ) : (
              nocs.map((noc, idx) => {
                // Calculate Approved vs Applicable authorities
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
                    className={`hover:bg-slate-800/60 transition-colors group ${
                      idx % 2 === 0 ? 'bg-slate-900/90' : 'bg-slate-900/40'
                    }`}
                  >
                    {/* Frozen Sticky Columns */}
                    <td
                      onClick={() => onSelectNoc(noc)}
                      className="p-3 border-r border-slate-800 font-bold text-blue-400 hover:text-blue-300 cursor-pointer sticky left-0 bg-slate-900 group-hover:bg-slate-800/90 z-10 font-mono shadow-r whitespace-nowrap"
                    >
                      {noc.nocNumber}
                    </td>

                    <td
                      onClick={() => onSelectNoc(noc)}
                      className="p-3 border-r border-slate-800 font-mono text-slate-300 cursor-pointer sticky left-[130px] bg-slate-900 group-hover:bg-slate-800/90 z-10 shadow-r whitespace-nowrap"
                    >
                      {noc.projectCode}
                    </td>

                    <td
                      onClick={() => onSelectNoc(noc)}
                      className="p-3 border-r border-slate-800 font-semibold text-slate-200 cursor-pointer sticky left-[240px] bg-slate-900 group-hover:bg-slate-800/90 z-10 shadow-r line-clamp-2 max-w-[220px]"
                      title={noc.project}
                    >
                      {noc.project}
                    </td>

                    <td className="p-3 border-r border-slate-800/80 text-slate-300 font-medium">
                      {noc.client}
                    </td>

                    <td className="p-3 border-r border-slate-800/80 text-slate-400 text-[11px] truncate max-w-[150px]" title={noc.location}>
                      {noc.location}
                    </td>

                    {/* Authority status cells */}
                    {filteredAuthorities.map((auth) => {
                      const detail = noc.authorities[auth.key] || { status: 'Pending Submission' };
                      const isEditingThis = editingCell?.nocId === noc.id && editingCell?.authKey === auth.key;

                      return (
                        <td
                          key={auth.key}
                          className="p-1 border-r border-slate-800/80 text-center relative group/cell"
                        >
                          {isEditingThis ? (
                            <div className="absolute inset-0 z-30 p-1 bg-slate-800 border-2 border-blue-500 rounded-lg shadow-xl flex flex-col justify-center gap-1 min-w-[120px]">
                              <select
                                defaultValue={detail.status}
                                onChange={(e) => {
                                  onQuickUpdateAuthority(noc.id, auth.key, e.target.value as AuthorityStatus, quickRefNo);
                                  setEditingCell(null);
                                }}
                                className="w-full text-[10px] bg-slate-900 text-white border border-slate-600 rounded px-1 py-0.5"
                              >
                                <option value="Approved">Approved</option>
                                <option value="Conditional">Conditional</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Pending Submission">Pending</option>
                                <option value="Rejected">Rejected</option>
                                <option value="N/A">N/A</option>
                              </select>
                              <button
                                onClick={() => setEditingCell(null)}
                                className="text-[9px] bg-slate-700 text-slate-300 rounded px-1 py-0.5 hover:bg-slate-600"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => {
                                setEditingCell({ nocId: noc.id, authKey: auth.key });
                                setQuickRefNo(detail.refNo || '');
                              }}
                              className="cursor-pointer transition-transform hover:scale-105"
                              title={`Click to quick update ${auth.label}\nCurrent Status: ${detail.status}${detail.refNo ? `\nRef #: ${detail.refNo}` : ''}`}
                            >
                              {getStatusBadge(detail.status, detail.refNo)}
                              {detail.refNo && (
                                <span className="block text-[9px] text-slate-400 font-mono truncate max-w-[100px] mx-auto mt-0.5">
                                  {detail.refNo}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}

                    {/* Approved Status Count & % */}
                    <td className="p-3 border-r border-slate-800 text-center font-bold text-slate-200">
                      <div className="flex flex-col items-center">
                        <span className="font-mono text-xs text-white">
                          {approvedCount} / {applicableCount}
                        </span>
                        <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 90 ? 'bg-emerald-400' : pct >= 50 ? 'bg-amber-400' : 'bg-rose-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                        <span className="text-[9.5px] text-slate-400 font-semibold mt-0.5">{pct}% Cleared</span>
                      </div>
                    </td>

                    {/* Overall NOC Status */}
                    <td className="p-3 border-r border-slate-800 text-center">
                      {getOverallStatusBadge(noc.overallStatus)}
                    </td>

                    {/* Actions */}
                    <td className="p-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onSelectNoc(noc)}
                          className="p-1.5 text-blue-400 hover:text-white hover:bg-blue-600/30 rounded transition-colors"
                          title="View NOC Details & Daily History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditNoc(noc)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
                          title="Edit NOC Record"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
