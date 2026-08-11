import React, { useState } from 'react';
import { NOCRecord, AUTHORITIES_LIST, AuthorityKey, AuthorityStatus } from '../types/noc';
import { X, CheckCircle2, Clock, AlertTriangle, XCircle, Minus, Plus, MessageSquare, History, Edit3, Printer, Building2, MapPin, Tag } from 'lucide-react';

interface NocDetailModalProps {
  noc: NOCRecord;
  onClose: () => void;
  onUpdateAuthorityStatus: (
    nocId: string,
    authKey: AuthorityKey,
    newStatus: AuthorityStatus,
    refNo: string,
    remarks: string,
    authorName: string
  ) => void;
  onPrintSingleNoc: (noc: NOCRecord) => void;
}

export const NocDetailModal: React.FC<NocDetailModalProps> = ({
  noc,
  onClose,
  onUpdateAuthorityStatus,
  onPrintSingleNoc,
}) => {
  const [selectedAuth, setSelectedAuth] = useState<AuthorityKey | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthorityStatus>('Approved');
  const [authRefNo, setAuthRefNo] = useState<string>('');
  const [authRemarks, setAuthRemarks] = useState<string>('');
  const [engineerName, setEngineerName] = useState<string>('Eng. NOC Coordinator');

  const openAuthEditor = (authKey: AuthorityKey) => {
    const existing = noc.authorities[authKey];
    setSelectedAuth(authKey);
    setAuthStatus(existing?.status || 'Pending Submission');
    setAuthRefNo(existing?.refNo || '');
    setAuthRemarks(existing?.remarks || '');
  };

  const handleSaveAuthUpdate = () => {
    if (selectedAuth) {
      onUpdateAuthorityStatus(noc.id, selectedAuth, authStatus, authRefNo, authRemarks, engineerName);
      setSelectedAuth(null);
    }
  };

  // Compute approved count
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
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full shadow-2xl overflow-hidden my-6 text-slate-100">
        
        {/* Header */}
        <div className="p-6 bg-slate-800/90 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-md">
                {noc.nocNumber}
              </span>
              <span className="font-mono text-xs text-slate-400">Code: {noc.projectCode}</span>
              <span className="text-xs text-slate-400">• Last Updated: {noc.lastUpdated}</span>
            </div>
            <h2 className="text-xl font-black text-white mt-1.5 line-clamp-1">{noc.project}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrintSingleNoc(noc)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Page</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/80 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Project Meta Cards */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/60 border border-slate-700/80 p-4 rounded-xl flex items-start gap-3">
              <Building2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Client Authority</span>
                <span className="text-sm font-bold text-white">{noc.client}</span>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/80 p-4 rounded-xl flex items-start gap-3">
              <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Location / Corridor</span>
                <span className="text-sm font-bold text-white">{noc.location}</span>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/80 p-4 rounded-xl flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Overall Clearances</span>
                <span className="text-xl font-black text-emerald-400">
                  {approvedCount} / {applicableCount} <span className="text-xs text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
              <span className="px-2.5 py-1 bg-slate-700 text-slate-200 rounded-md font-bold text-xs uppercase border border-slate-600">
                {noc.overallStatus}
              </span>
            </div>
          </div>

          {/* Remarks */}
          {noc.generalRemarks && (
            <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl text-xs text-slate-300 flex items-start gap-2.5">
              <MessageSquare className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-200">General NOC Remarks: </span>
                <span>{noc.generalRemarks}</span>
              </div>
            </div>
          )}

          {/* Authority Grid View */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-400" />
                20 Authority Clearance Departments
              </h3>
              <span className="text-xs text-slate-400">Click any authority card to update daily status</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {AUTHORITIES_LIST.map((auth) => {
                const detail = noc.authorities[auth.key] || { status: 'Pending Submission' };
                const isApproved = detail.status === 'Approved';
                const isConditional = detail.status === 'Conditional';
                const isReview = detail.status === 'Under Review';
                const isRejected = detail.status === 'Rejected';

                return (
                  <div
                    key={auth.key}
                    onClick={() => openAuthEditor(auth.key)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] flex flex-col justify-between ${
                      isApproved
                        ? 'bg-emerald-950/30 border-emerald-800/60 hover:bg-emerald-950/50'
                        : isConditional
                        ? 'bg-amber-950/30 border-amber-800/60 hover:bg-amber-950/50'
                        : isReview
                        ? 'bg-blue-950/30 border-blue-800/60 hover:bg-blue-950/50'
                        : isRejected
                        ? 'bg-rose-950/30 border-rose-800/60 hover:bg-rose-950/50'
                        : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-2">
                      <span className="text-xs font-bold text-slate-200 line-clamp-1">{auth.label}</span>
                      <Edit3 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </div>

                    <div className="space-y-1">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          isApproved
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : isConditional
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : isReview
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : isRejected
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {detail.status}
                      </span>

                      {detail.refNo && (
                        <span className="block text-[10px] font-mono text-slate-400 truncate">
                          Ref: {detail.refNo}
                        </span>
                      )}

                      {detail.remarks && (
                        <p className="text-[10px] text-slate-400 line-clamp-1 italic">{detail.remarks}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* History Activity Timeline */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              Daily Status History & Audit Log
            </h3>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
              {noc.history && noc.history.length > 0 ? (
                noc.history.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-xs space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-blue-400">{log.author}</span>
                      <span className="text-slate-500 font-mono">{log.timestamp}</span>
                    </div>
                    <p className="text-slate-300">{log.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No activity recorded yet.</p>
              )}
            </div>
          </div>

        </div>

        {/* Selected Authority Quick Editor Popup Modal */}
        {selectedAuth && (
          <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="font-bold text-white text-sm">
                  Update Clearance: {AUTHORITIES_LIST.find((a) => a.key === selectedAuth)?.label}
                </h4>
                <button onClick={() => setSelectedAuth(null)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Clearance Status</label>
                  <select
                    value={authStatus}
                    onChange={(e) => setAuthStatus(e.target.value as AuthorityStatus)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Conditional">Conditional Clearance</option>
                    <option value="Under Review">Under Review / Submitted</option>
                    <option value="Pending Submission">Pending Submission</option>
                    <option value="Rejected">Objection / Rejected</option>
                    <option value="N/A">Not Applicable (N/A)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Authority Ref / Tracking No.</label>
                  <input
                    type="text"
                    placeholder="e.g. DEWA-W-2026-8812"
                    value={authRefNo}
                    onChange={(e) => setAuthRefNo(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Comments / Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Add daily update remarks or condition details..."
                    value={authRemarks}
                    onChange={(e) => setAuthRemarks(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
                  ></textarea>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Engineer / Author Name</label>
                  <input
                    type="text"
                    value={engineerName}
                    onChange={(e) => setEngineerName(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setSelectedAuth(null)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAuthUpdate}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow"
                >
                  Save Status
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
