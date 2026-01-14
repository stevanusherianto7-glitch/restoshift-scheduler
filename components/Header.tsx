import React from 'react';
import { ChevronLeft, ChevronRight, FileText, CalendarDays, Download } from 'lucide-react';
import GlossyButton from './GlossyButton';
import { ShiftType } from '../types';

interface HeaderProps {
  onExportPDF?: () => void;
  onExportPatternPDF?: () => void;
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  isOffline?: boolean;
  isInstallReady?: boolean;
  onInstallClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  onExportPDF,
  onExportPatternPDF,
  currentDate,
  onPreviousMonth,
  onNextMonth,
  isOffline = false,
  isInstallReady = false,
  onInstallClick
}) => {
  const monthYearString = currentDate.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <header className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 pb-12 pt-[calc(1.5rem+env(safe-area-inset-top))] px-4 rounded-b-[2.5rem] shadow-2xl overflow-hidden z-10">
      
      {/* Abstract Background Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-64 h-64 bg-indigo-600/20 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-600/20 blur-[80px] rounded-full pointer-events-none" />

      {/* Top Nav Row */}
      <div className="relative flex items-start justify-between mb-6 mt-2 gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Rencana Jadwal Shift</h1>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            <span className="text-slate-400 text-xs font-medium">Mode: Edit</span>
            {isOffline && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-red-500/20 text-red-100 text-[10px] font-semibold px-2 py-0.5 border border-red-400/40">
                <span className="w-1.5 h-1.5 rounded-full bg-red-300 animate-pulse" />
                Offline
              </span>
            )}
          </div>
        </div>

        {isInstallReady && onInstallClick && (
          <button
            onClick={onInstallClick}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-amber-100 border border-amber-400/40 shadow-sm shadow-black/30 backdrop-blur-md active:scale-95 transition"
          >
            <Download size={14} />
            Install App
          </button>
        )}
      </div>

      {/* Month Navigator */}
      <div className="relative flex items-center justify-between bg-slate-800/40 backdrop-blur-md border border-white/5 rounded-xl p-2 mb-6">
        <button onClick={onPreviousMonth} className="p-2 text-yellow-500 hover:bg-white/5 rounded-lg transition-colors active:scale-95">
          <ChevronLeft size={20} />
        </button>
        <span className="text-yellow-400 font-bold text-lg tracking-wide capitalize">{monthYearString}</span>
        <button onClick={onNextMonth} className="p-2 text-yellow-500 hover:bg-white/5 rounded-lg transition-colors active:scale-95">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mb-8">
        <button 
          onClick={onExportPDF}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-amber-500/30 bg-amber-900/30 text-amber-200 font-medium hover:bg-amber-800/40 transition-colors backdrop-blur-sm active:scale-[0.98]"
        >
          <FileText size={18} />
          Monthly shift
        </button>
        <button 
          onClick={onExportPatternPDF}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium shadow-lg shadow-indigo-900/50 hover:from-purple-500 hover:to-indigo-500 transition-all active:scale-[0.98]"
        >
          <CalendarDays size={18} />
          Weekly Shift
        </button>
      </div>

      {/* Legend */}
      <div className="flex justify-center items-center gap-6 bg-slate-900/40 py-3 px-6 rounded-full border border-white/5 backdrop-blur-md mx-auto w-fit">
        <div className="flex items-center gap-2">
          <GlossyButton type={ShiftType.LIBUR} size="sm" />
          <span className="text-slate-300 text-xs font-medium">Libur</span>
        </div>
        <div className="flex items-center gap-2">
          <GlossyButton type={ShiftType.PAGI} size="sm" />
          <span className="text-slate-300 text-xs font-medium">Pagi</span>
        </div>
        <div className="flex items-center gap-2">
          <GlossyButton type={ShiftType.MIDDLE} size="sm" />
          <span className="text-slate-300 text-xs font-medium">Mid</span>
        </div>
      </div>
    </header>
  );
};

export default Header;