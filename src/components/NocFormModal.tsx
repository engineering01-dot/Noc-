import React, { useState } from 'react';
import { NOCRecord, AUTHORITIES_LIST, AuthorityKey, AuthorityStatus, OverallNocStatus } from '../types/noc';
import { X, Save, Plus } from 'lucide-react';

interface NocFormModalProps {
  existingNoc?: NOCRecord | null;
  onClose: () => void;
  onSave: (noc: NOCRecord) => void;
}

export const NocFormModal: React.FC<NocFormModalProps> = ({ existingNoc, onClose, onSave }) => {
  const [nocNumber, setNocNumber] = useState(existingNoc?.nocNumber || `NOC/2026/${Math.floor(1000 + Math.random() * 9000)}`);
  const [projectCode, setProjectCode] = useState(existingNoc?.projectCode || `PROJ-${Math.floor(100 + Math.random() * 900)}`);
  const [project, setProject] = useState(existingNoc?.project || '');
  const [client, setClient] = useState(existingNoc?.client || 'Roads & Transport Authority (RTA)');
  const [location, setLocation] = useState(existingNoc?.location || '');
  const [overallStatus, setOverallStatus] = useState<OverallNocStatus>(existingNoc?.overallStatus || 'In Progress');
  const [generalRemarks, setGeneralRemarks] = useState(existingNoc?.generalRemarks || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!project.trim() || !client.trim()) return;

    const today = new Date().toISOString().split('T')[0];

    // Build default authorities map if new
    const initialAuthorities: Record<AuthorityKey, { status: AuthorityStatus; refNo?: string; remarks?: string }> = {} as any;
    AUTHORITIES_LIST.forEach((a) => {
      initialAuthorities[a.key] = existingNoc?.authorities[a.key] || {
        status: 'Pending Submission',
      };
    });

    const savedRecord: NOCRecord = {
      id: existingNoc?.id || `noc-${Date.now()}`,
      nocNumber: nocNumber.trim(),
      projectCode: projectCode.trim(),
      project: project.trim(),
      client: client.trim(),
      location: location.trim(),
      authorities: initialAuthorities,
      overallStatus,
      lastUpdated: today,
      generalRemarks: generalRemarks.trim(),
      history: existingNoc?.history || [
        {
          id: `h-create-${Date.now()}`,
          timestamp: `${today} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          author: 'NOC Engineer',
          authorityKey: 'OVERALL',
          newStatus: overallStatus,
          comment: 'Initial NOC tracking record created.',
        },
      ],
    };

    onSave(savedRecord);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 text-slate-100">
        
        {/* Header */}
        <div className="p-5 bg-slate-800/80 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <Plus className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">
              {existingNoc ? 'Edit Infrastructure NOC Record' : 'Register New NOC Infrastructure Project'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">NOC Number *</label>
              <input
                type="text"
                required
                value={nocNumber}
                onChange={(e) => setNocNumber(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Project Code *</label>
              <input
                type="text"
                required
                value={projectCode}
                onChange={(e) => setProjectCode(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Project Title / Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Sheikh Zayed Road Corridor Utility Diversion & Underpass Construction"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Client Authority *</label>
              <input
                type="text"
                required
                placeholder="e.g. RTA / Dubai Holding / DM"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Location / Zone *</label>
              <input
                type="text"
                required
                placeholder="e.g. Sheikh Zayed Road Km 18 to 22"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Overall NOC Status</label>
            <select
              value={overallStatus}
              onChange={(e) => setOverallStatus(e.target.value as OverallNocStatus)}
              className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
            >
              <option value="In Progress">In Progress</option>
              <option value="Approved">Approved</option>
              <option value="Conditional">Conditional Clearance</option>
              <option value="Critical Delay">Critical Delay</option>
              <option value="Pending Submission">Pending Submission</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">General Remarks / Notes</label>
            <textarea
              rows={3}
              placeholder="Enter initial remarks regarding NOC submittal status or critical authority priorities..."
              value={generalRemarks}
              onChange={(e) => setGeneralRemarks(e.target.value)}
              className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
            ></textarea>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save NOC Record</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
