import React from 'react';
import { NOCRecord, AUTHORITIES_LIST, AuthorityKey } from '../types/noc';
import { ShieldCheck, Clock, AlertOctagon, FileCheck, Layers, AlertTriangle } from 'lucide-react';

interface DashboardStatsProps {
  nocs: NOCRecord[];
  onSelectStatusFilter: (status: string) => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ nocs, onSelectStatusFilter }) => {
  const total = nocs.length;
  const approved = nocs.filter((n) => n.overallStatus === 'Approved').length;
  const inProgress = nocs.filter((n) => n.overallStatus === 'In Progress').length;
  const critical = nocs.filter((n) => n.overallStatus === 'Critical Delay' || n.overallStatus === 'Rejected').length;

  // Calculate total clearance percentage across all NOCs
  let totalApplicable = 0;
  let totalApprovedCount = 0;

  // Track pending/review counts per authority to identify bottlenecks
  const authorityWaitCounts: Record<AuthorityKey, number> = {} as any;
  AUTHORITIES_LIST.forEach((a) => (authorityWaitCounts[a.key] = 0));

  nocs.forEach((noc) => {
    AUTHORITIES_LIST.forEach((auth) => {
      const detail = noc.authorities[auth.key];
      if (detail && detail.status !== 'N/A') {
        totalApplicable++;
        if (detail.status === 'Approved') {
          totalApprovedCount++;
        } else if (detail.status === 'Under Review' || detail.status === 'Rejected' || detail.status === 'Pending Submission') {
          authorityWaitCounts[auth.key] = (authorityWaitCounts[auth.key] || 0) + 1;
        }
      }
    });
  });

  const overallClearancePct = totalApplicable > 0 ? Math.round((totalApprovedCount / totalApplicable) * 100) : 0;

  // Find top 3 bottleneck authorities
  const sortedBottlenecks = AUTHORITIES_LIST.map((a) => ({
    meta: a,
    count: authorityWaitCounts[a.key] || 0,
  }))
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      
      {/* Total NOCs */}
      <div
        onClick={() => onSelectStatusFilter('ALL')}
        className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Projects</span>
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
            <Layers className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-white">{total}</span>
          <span className="text-xs text-slate-400">NOC Tracks</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Across infrastructure corridor sectors</p>
      </div>

      {/* Approved NOCs */}
      <div
        onClick={() => onSelectStatusFilter('Approved')}
        className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Fully Cleared</span>
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-emerald-400">{approved}</span>
          <span className="text-xs text-emerald-500/80 font-medium">({total > 0 ? Math.round((approved / total) * 100) : 0}%)</span>
        </div>
        <p className="mt-1 text-[11px] text-emerald-400/80">All authority NOCs issued</p>
      </div>

      {/* In Progress NOCs */}
      <div
        onClick={() => onSelectStatusFilter('In Progress')}
        className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">In Progress</span>
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-amber-400">{inProgress}</span>
          <span className="text-xs text-slate-400">Pending reviews</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Submittals under authority review</p>
      </div>

      {/* Critical Bottlenecks */}
      <div
        onClick={() => onSelectStatusFilter('Critical Delay')}
        className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Critical Delays</span>
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 group-hover:scale-110 transition-transform">
            <AlertOctagon className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-rose-400">{critical}</span>
          <span className="text-xs text-rose-400/80 font-medium">Requires action</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Objections or site holds</p>
      </div>

      {/* Authority Progress Meter & Bottlenecks */}
      <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>Matrix Completion</span>
            <span className="text-blue-400 font-bold">{overallClearancePct}%</span>
          </div>
          <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden mt-1.5">
            <div
              className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${overallClearancePct}%` }}
            ></div>
          </div>
        </div>

        <div className="mt-2 pt-2 border-t border-slate-700/60">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Key Authority Bottlenecks</span>
          <div className="flex flex-wrap gap-1">
            {sortedBottlenecks.map((b) => (
              <span
                key={b.meta.key}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-700/80 text-amber-300 rounded text-[10px] border border-slate-600"
                title={`${b.meta.label}: ${b.count} project(s) pending`}
              >
                <AlertTriangle className="w-2.5 h-2.5 text-amber-400" />
                <span>{b.meta.shortLabel}</span>
                <span className="font-bold text-white bg-slate-800 px-1 rounded text-[9px]">{b.count}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
