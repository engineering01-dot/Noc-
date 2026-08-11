import React, { useState } from 'react';
import { NOCRecord } from '../types/noc';
import { parseCsvDailyUpdates, generateSampleCsvTemplate } from '../utils/csvParser';
import { Upload, FileText, Download, CheckCircle2, AlertCircle, X, Layers, RefreshCw } from 'lucide-react';

interface UploadDailyModalProps {
  currentNocs: NOCRecord[];
  onClose: () => void;
  onApplyUpdates: (updatedNocs: NOCRecord[], updateCount: number, summaryMessage: string) => void;
}

export const UploadDailyModal: React.FC<UploadDailyModalProps> = ({ currentNocs, onClose, onApplyUpdates }) => {
  const [pastedText, setPastedText] = useState<string>('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<{ updatedNocs: NOCRecord[]; updateCount: number; summaryMessage: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const handleFileUpload = (file: File) => {
    setFileName(file.name);
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        setPastedText(text);
        runParser(text);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read uploaded file.');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const runParser = (text: string) => {
    try {
      setErrorMsg(null);
      if (!text.trim()) {
        setParsedPreview(null);
        return;
      }
      const result = parseCsvDailyUpdates(text, currentNocs);
      setParsedPreview({
        updatedNocs: result.updatedNocs,
        updateCount: result.updateCount,
        summaryMessage: result.logSummary,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error parsing CSV daily update data.');
      setParsedPreview(null);
    }
  };

  const handleDownloadSampleTemplate = () => {
    const csvContent = generateSampleCsvTemplate();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NOC_Daily_Update_Template_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmApply = () => {
    if (parsedPreview) {
      onApplyUpdates(parsedPreview.updatedNocs, parsedPreview.updateCount, parsedPreview.summaryMessage);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-8 text-slate-100">
        
        {/* Modal Header */}
        <div className="p-5 bg-slate-800/80 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Upload Daily NOC Status Updates</h2>
              <p className="text-xs text-slate-400">Import CSV or Excel status sheet to bulk update authority clearances</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/80 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">

          {/* Download Sample Template Banner */}
          <div className="bg-blue-950/40 border border-blue-800/60 p-4 rounded-xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-blue-400 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-blue-200">Need the standard daily update format?</h4>
                <p className="text-[11px] text-blue-300/80">Download the pre-formatted CSV template with all 20 authority columns.</p>
              </div>
            </div>
            <button
              onClick={handleDownloadSampleTemplate}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Template
            </button>
          </div>

          {/* Drag & Drop File Upload Box */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
              isDragOver
                ? 'border-emerald-500 bg-emerald-500/10'
                : fileName
                ? 'border-emerald-600/60 bg-slate-800/60'
                : 'border-slate-700 bg-slate-800/30 hover:border-slate-600'
            }`}
          >
            <input
              type="file"
              accept=".csv,.txt"
              id="csvFileInput"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileUpload(e.target.files[0]);
                }
              }}
            />
            <label htmlFor="csvFileInput" className="cursor-pointer block space-y-2">
              <Upload className={`w-8 h-8 mx-auto ${fileName ? 'text-emerald-400' : 'text-slate-400'}`} />
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  {fileName ? `File Selected: ${fileName}` : 'Click to select CSV file or Drag & Drop here'}
                </p>
                <p className="text-xs text-slate-400 mt-1">Supports .csv files exported from Excel, Sheets, or NOC software</p>
              </div>
            </label>
          </div>

          {/* Direct Text / CSV Paste Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Or Paste CSV Data Directly Below:
              </label>
              {pastedText && (
                <button
                  onClick={() => {
                    setPastedText('');
                    setFileName(null);
                    setParsedPreview(null);
                  }}
                  className="text-[11px] text-slate-400 hover:text-rose-400"
                >
                  Clear Text
                </button>
              )}
            </div>
            <textarea
              rows={5}
              placeholder="NOC NUMBER, PROJECT CODE, PROJECT, CLIENT, DEWA, RTA ROW DEPT / NOC, NOC STATUS..."
              value={pastedText}
              onChange={(e) => {
                setPastedText(e.target.value);
                runParser(e.target.value);
              }}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            ></textarea>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Parsed Preview Confirmation */}
          {parsedPreview && (
            <div className="bg-slate-800/90 border border-slate-700 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Update Preview Ready</span>
                </div>
                <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  {parsedPreview.updateCount} Record(s) Updated
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                {parsedPreview.summaryMessage}
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-5 bg-slate-800/80 border-t border-slate-700/80 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleConfirmApply}
            disabled={!parsedPreview || parsedPreview.updateCount === 0}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer ${
              parsedPreview && parsedPreview.updateCount > 0
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Apply Daily Status Updates</span>
          </button>
        </div>

      </div>
    </div>
  );
};
