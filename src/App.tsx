import React, { useState, useEffect } from 'react';
import { NOCRecord, AuthorityKey, AuthorityStatus } from './types/noc';
import { INITIAL_NOC_DATA } from './data/sampleNocData';
import { Navbar } from './components/Navbar';
import { DashboardStats } from './components/DashboardStats';
import { NocTable } from './components/NocTable';
import { NocDetailModal } from './components/NocDetailModal';
import { NocFormModal } from './components/NocFormModal';
import { UploadDailyModal } from './components/UploadDailyModal';
import { PrintOnePageView } from './components/PrintOnePageView';
import { AiNocReportModal } from './components/AiNocReportModal';
import { exportNocsToCsv } from './utils/csvParser';
import { CheckCircle2, AlertCircle, Sparkles, Printer, FileUp, X } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'noc_tracker_data_v1';

export default function App() {
  const [nocs, setNocs] = useState<NOCRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved NOC data:', e);
    }
    return INITIAL_NOC_DATA;
  });

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals state
  const [selectedNoc, setSelectedNoc] = useState<NOCRecord | null>(null);
  const [editingNoc, setEditingNoc] = useState<NOCRecord | null>(null);
  const [showNewNocModal, setShowNewNocModal] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showPrintView, setShowPrintView] = useState<boolean>(false);
  const [showAiReportModal, setShowAiReportModal] = useState<boolean>(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save to local storage whenever nocs change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nocs));
    } catch (e) {
      console.error('Failed to save NOC data:', e);
    }
  }, [nocs]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Quick update single authority status from table or detail modal
  const handleQuickUpdateAuthority = (
    nocId: string,
    authKey: AuthorityKey,
    newStatus: AuthorityStatus,
    refNo?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];

    setNocs((prevNocs) =>
      prevNocs.map((noc) => {
        if (noc.id === nocId) {
          const prevStatus = noc.authorities[authKey]?.status || 'Pending Submission';
          const updatedAuthorities = {
            ...noc.authorities,
            [authKey]: {
              ...noc.authorities[authKey],
              status: newStatus,
              refNo: refNo || noc.authorities[authKey]?.refNo,
              updatedDate: today,
            },
          };

          const newLog = {
            id: `h-quick-${Date.now()}`,
            timestamp: `${today} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            author: 'NOC Engineer',
            authorityKey: authKey,
            previousStatus: prevStatus,
            newStatus,
            comment: `Quick updated clearance status to ${newStatus}${refNo ? ` [Ref: ${refNo}]` : ''}`,
          };

          const updatedNoc = {
            ...noc,
            authorities: updatedAuthorities,
            lastUpdated: today,
            history: [newLog, ...noc.history],
          };

          // Update selected NOC if currently open in detail modal
          if (selectedNoc?.id === nocId) {
            setSelectedNoc(updatedNoc);
          }

          return updatedNoc;
        }
        return noc;
      })
    );

    showToast(`Updated ${authKey.toUpperCase()} status to ${newStatus}`);
  };

  // Detailed authority status update with remarks
  const handleDetailedAuthorityUpdate = (
    nocId: string,
    authKey: AuthorityKey,
    newStatus: AuthorityStatus,
    refNo: string,
    remarks: string,
    authorName: string
  ) => {
    const today = new Date().toISOString().split('T')[0];

    setNocs((prevNocs) =>
      prevNocs.map((noc) => {
        if (noc.id === nocId) {
          const prevStatus = noc.authorities[authKey]?.status || 'Pending Submission';
          const updatedAuthorities = {
            ...noc.authorities,
            [authKey]: {
              status: newStatus,
              refNo: refNo || noc.authorities[authKey]?.refNo,
              remarks: remarks || noc.authorities[authKey]?.remarks,
              updatedDate: today,
            },
          };

          const newLog = {
            id: `h-detail-${Date.now()}`,
            timestamp: `${today} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            author: authorName || 'NOC Coordinator',
            authorityKey: authKey,
            previousStatus: prevStatus,
            newStatus,
            comment: remarks ? `${newStatus}: ${remarks}` : `Updated status to ${newStatus}`,
          };

          const updatedNoc = {
            ...noc,
            authorities: updatedAuthorities,
            lastUpdated: today,
            history: [newLog, ...noc.history],
          };

          if (selectedNoc?.id === nocId) {
            setSelectedNoc(updatedNoc);
          }

          return updatedNoc;
        }
        return noc;
      })
    );

    showToast(`Authority status updated successfully.`);
  };

  // Save new or edited NOC record
  const handleSaveNocRecord = (savedRecord: NOCRecord) => {
    setNocs((prev) => {
      const exists = prev.some((n) => n.id === savedRecord.id);
      if (exists) {
        return prev.map((n) => (n.id === savedRecord.id ? savedRecord : n));
      }
      return [savedRecord, ...prev];
    });

    setEditingNoc(null);
    setShowNewNocModal(false);
    showToast(`Saved NOC project "${savedRecord.nocNumber}".`);
  };

  // Handle daily CSV upload application
  const handleApplyDailyUpdates = (updatedNocs: NOCRecord[], updateCount: number, summaryMessage: string) => {
    setNocs(updatedNocs);
    setShowUploadModal(false);
    showToast(`Successfully applied daily status updates for ${updateCount} record(s).`);
  };

  // Handle CSV export
  const handleExportCsv = () => {
    const csvStr = exportNocsToCsv(filteredNocs);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NOC_Status_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported NOC report to CSV file.');
  };

  // Reset to original sample data
  const handleResetSampleData = () => {
    if (window.confirm('Reset NOC tracker to default sample infrastructure data?')) {
      setNocs(INITIAL_NOC_DATA);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      showToast('Reset data to default sample infrastructure NOC records.');
    }
  };

  // Filter NOCs by Search and Status
  const filteredNocs = nocs.filter((noc) => {
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !query ||
      noc.nocNumber.toLowerCase().includes(query) ||
      noc.projectCode.toLowerCase().includes(query) ||
      noc.project.toLowerCase().includes(query) ||
      noc.client.toLowerCase().includes(query) ||
      noc.location.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === 'ALL' ||
      noc.overallStatus === statusFilter ||
      (statusFilter === 'Critical Delay' && noc.overallStatus === 'Rejected');

    return matchesSearch && matchesStatus;
  });

  // If Printable One-Page View is active
  if (showPrintView) {
    return (
      <PrintOnePageView
        nocs={filteredNocs}
        onClose={() => setShowPrintView(false)}
        filterTitle={statusFilter === 'ALL' ? 'All Infrastructure Projects' : `${statusFilter} Projects`}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500 selection:text-white pb-12">
      
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onOpenUploadModal={() => setShowUploadModal(true)}
        onOpenNewNocModal={() => {
          setEditingNoc(null);
          setShowNewNocModal(true);
        }}
        onExportCsv={handleExportCsv}
        onOpenPrintView={() => setShowPrintView(true)}
        onOpenAiReportModal={() => setShowAiReportModal(true)}
        onResetSampleData={handleResetSampleData}
      />

      {/* Main Dashboard Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        
        {/* Quick Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <span>Dubai & Regional Infrastructure NOC Clearing Matrix</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                20 Authorities
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Track daily submittal clearances across DEWA, RTA, DM, Etihad Rail, Telecom, Gas & Utility Departments.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowUploadModal(true)}
              className="px-3.5 py-2 bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>Daily CSV Status Upload</span>
            </button>

            <button
              onClick={() => setShowPrintView(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>One-Click 1-Page PDF</span>
            </button>
          </div>
        </div>

        {/* Dashboard Metrics */}
        <DashboardStats nocs={nocs} onSelectStatusFilter={setStatusFilter} />

        {/* NOC Master Table */}
        <NocTable
          nocs={filteredNocs}
          onSelectNoc={(noc) => setSelectedNoc(noc)}
          onQuickUpdateAuthority={handleQuickUpdateAuthority}
          onEditNoc={(noc) => {
            setEditingNoc(noc);
            setShowNewNocModal(true);
          }}
        />

      </main>

      {/* Modals */}
      {selectedNoc && (
        <NocDetailModal
          noc={selectedNoc}
          onClose={() => setSelectedNoc(null)}
          onUpdateAuthorityStatus={handleDetailedAuthorityUpdate}
          onPrintSingleNoc={(singleNoc) => {
            setSelectedNoc(null);
            setShowPrintView(true);
          }}
        />
      )}

      {showNewNocModal && (
        <NocFormModal
          existingNoc={editingNoc}
          onClose={() => {
            setShowNewNocModal(false);
            setEditingNoc(null);
          }}
          onSave={handleSaveNocRecord}
        />
      )}

      {showUploadModal && (
        <UploadDailyModal
          currentNocs={nocs}
          onClose={() => setShowUploadModal(false)}
          onApplyUpdates={handleApplyDailyUpdates}
        />
      )}

      {showAiReportModal && (
        <AiNocReportModal
          nocs={filteredNocs}
          onClose={() => setShowAiReportModal(false)}
          onOpenPrintView={() => setShowPrintView(true)}
        />
      )}

    </div>
  );
}
