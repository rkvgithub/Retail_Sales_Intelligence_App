import React from 'react';
import { BarChart3, Download, Share2, RefreshCw, Eye } from 'lucide-react';

interface HeaderProps {
  totalRecords: number;
  onExportCsv: () => void;
  onOpenDataModal: () => void;
  onResetData: () => void;
  isCustomDataLoaded: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  totalRecords,
  onExportCsv,
  onOpenDataModal,
  onResetData,
  isCustomDataLoaded,
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <nav className="h-16 bg-white border-b border-indigo-100/80 px-4 md:px-6 flex items-center justify-between shadow-xs flex-shrink-0 z-20 relative overflow-hidden">
      {/* Subtle colorful top accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 via-sky-400 via-teal-400 to-indigo-500" />

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-xs text-white">
          <BarChart3 className="w-5 h-5 text-indigo-100" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
              Retail Sales Intelligence
            </h1>
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-indigo-50/90 text-indigo-700 rounded-full border border-indigo-200/80">
              L1 Enterprise
            </span>
          </div>
          <p className="text-[11px] text-slate-500 hidden sm:block">
            5 Regions • 20 Stores • {totalRecords.toLocaleString()} Weekly Records
            {isCustomDataLoaded && (
              <span className="ml-2 font-medium text-emerald-700 bg-emerald-50/90 px-1.5 py-0.2 rounded border border-emerald-200">
                Custom Dataset Active
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {isCustomDataLoaded && (
          <button
            onClick={onResetData}
            title="Reset to default synthetic dataset"
            className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 text-xs font-medium flex items-center gap-1 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Reset Dataset</span>
          </button>
        )}

        <button
          onClick={onOpenDataModal}
          className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
        >
          <Eye className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden md:inline">View Raw Data</span>
        </button>

        <button
          onClick={onExportCsv}
          className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-slate-600" />
          <span>Export CSV</span>
        </button>

        <button
          onClick={handleShare}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-semibold text-white shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{copied ? 'Link Copied!' : 'Share App'}</span>
        </button>
      </div>
    </nav>
  );
};
