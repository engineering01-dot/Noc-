import React, { useState } from 'react';
import { NOCRecord, AUTHORITIES_LIST, AuthorityKey } from '../types/noc';
import { Sparkles, Copy, Check, X, FileText, Send, AlertTriangle, ShieldCheck, Printer } from 'lucide-react';

interface AiNocReportModalProps {
  nocs: NOCRecord[];
  onClose: () => void;
  onOpenPrintView: () => void;
}

export const AiNocReportModal: React.FC<AiNocReportModalProps> = ({ nocs, onClose, onOpenPrintView }) => {
  const [copied, setCopied] = useState(false);

  const todayStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const total = nocs.length;
  const approved = nocs.filter((n) => n.overallStatus === 'Approved').length;
  const inProgress = nocs.filter((n) => n.overallStatus === 'In Progress').length;
  const critical = nocs.filter((n) => n.overallStatus === 'Critical Delay' || n.overallStatus === 'Rejected').length;

  // Authorities with delays
  const authWaitCounts: Record<string, number> = {};
  nocs.forEach((n) => {
    AUTHORITIES_LIST.forEach((a) => {
      const st = n.authorities[a.key]?.status;
      if (st === 'Under Review' || st === 'Rejected' || st === 'Conditional') {
        authWaitCounts[a.label] = (authWaitCounts[a.label] || 0) + 1;
      }
    });
  });

  const topBottlenecks = Object.entries(authWaitCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const criticalProjects = nocs.filter((n) => n.overallStatus === 'Critical Delay' || n.overallStatus === 'Rejected');

  const generatedReportText = `📋 DAILY INFRASTRUCTURE NOC PROGRESS BRIEFING
Date: ${todayStr}
Prepared by: NOC Engineering Department

📊 EXECUTIVE SUMMARY METRICS:
• Active Infrastructure Projects Tracked: ${total}
• Fully Cleared NOC Master Certificates: ${approved} (${total > 0 ? Math.round((approved / total) * 100) : 0}%)
• Submittals In Review / Progress: ${inProgress}
• Critical Bottleneck Projects: ${critical}

🚨 KEY AUTHORITY DELAYS & BOTTLENECK DEPARTMENTS:
${topBottlenecks.length > 0 ? topBottlenecks.map(([auth, cnt]) => `• ${auth}: ${cnt} project(s) pending clearance`).join('\n') : '• None reported today.'}

⚠️ CRITICAL ACTION REQUIRED PROJECTS:
${criticalProjects.length > 0 ? criticalProjects.map((p) => `• [${p.nocNumber}] ${p.project} - Client: ${p.client}\n  Remarks: ${p.generalRemarks || 'Pending critical objection resolution'}`).join('\n\n') : '• All projects currently on schedule.'}

✅ NEXT STEPS & DAILY RECOMMENDED ACTIONS:
1. Conduct technical alignment meeting with DUSUP and Etihad Rail regarding protection slab specifications.
2. Follow up on RTA ROW master certificate releases for in-progress canal and highway utility crossings.
3. Verify updated traffic diversion permits for night shift work.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedReportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-8 text-slate-100">
        
        {/* Header */}
        <div className="p-5 bg-indigo-950/80 border-b border-indigo-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Daily NOC Executive AI Briefing</h2>
              <p className="text-xs text-indigo-300/80">Auto-generated daily status overview for management & client updates</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          <div className="relative">
            <textarea
              readOnly
              rows={14}
              value={generatedReportText}
              className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-indigo-100 leading-relaxed focus:outline-none"
            ></textarea>

            <button
              onClick={handleCopy}
              className="absolute top-3 right-3 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Briefing Text'}</span>
            </button>
          </div>

          <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Ready for email submittal or team WhatsApp updates.</span>
            </div>

            <button
              onClick={() => {
                onClose();
                onOpenPrintView();
              }}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print 1-Page Summary PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
