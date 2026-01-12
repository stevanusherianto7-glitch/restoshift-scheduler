import React, { useState, useEffect, useMemo } from 'react';
import { X, Save, Calendar, CalendarDays } from 'lucide-react';
import { ShiftType, Employee, ShiftConfig } from '../types';
import { SHIFT_CONFIGS } from '../constants';
import GlossyButton from './GlossyButton';

interface EditShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
  dateStr: string;
  initialType: ShiftType;
  onSave: (newType: ShiftType) => void;
}

const ShiftOption: React.FC<{
  type: ShiftType;
  isSelected: boolean;
  timeRange: string;
  onClick: () => void;
}> = ({ type, isSelected, timeRange, onClick }) => {
  const config = SHIFT_CONFIGS[type];
  return (
    <div
      onClick={onClick}
      className={`
        relative group flex flex-col items-center justify-start text-center p-3 rounded-2xl border transition-all duration-200 cursor-pointer h-full
        ${isSelected
          ? 'bg-white/10 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.2)]'
          : 'bg-white/5 border-white/5 hover:bg-white/10'}
      `}
    >
      <div className="mb-2">
        <GlossyButton type={type} size="md" />
      </div>
      <span className={`font-semibold ${isSelected ? 'text-white' : 'text-slate-300'} text-base leading-tight`}>
        {config.label}
      </span>
      <span className={`text-xs mt-1 font-bold tracking-wider ${isSelected ? 'text-yellow-400' : 'text-slate-400'}`}>
        {timeRange}
      </span>
      {config.description && (
        <span className="text-xs text-slate-500 mt-1">
          {config.description}
        </span>
      )}
    </div>
  );
};


const EditShiftModal: React.FC<EditShiftModalProps> = ({ 
  isOpen, onClose, employee, dateStr, initialType, onSave 
}) => {
  const [selectedType, setSelectedType] = useState<ShiftType>(initialType);

  const { isWeekend, formattedDate, dayCategory } = useMemo(() => {
    const dateObj = new Date(dateStr);
    const day = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = day === 0 || day === 6;
    const formatted = dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
    return {
      isWeekend,
      formattedDate: formatted,
      dayCategory: isWeekend ? 'Sabtu - Minggu' : 'Senin - Jumat'
    };
  }, [dateStr]);

  useEffect(() => {
    if (isOpen) {
      setSelectedType(initialType);
    }
  }, [isOpen, initialType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-indigo-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border-t border-white/10 overflow-hidden animate-slide-up sm:animate-fade-in">
        
        {/* Glow Effects */}
        <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none" />
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 pb-2">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Edit Shift <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
            </h2>
            <p className="text-indigo-200 text-sm mt-1">{employee.name}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors border border-white/5"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Date Display */}
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="text-yellow-400">
              <Calendar size={20} />
            </div>
            <span className="text-white font-medium text-lg capitalize">{formattedDate}</span>
          </div>

          {/* Shift Types Selector */}
          <div>
            <div className="flex items-center gap-2 mb-4">
               <CalendarDays size={16} className={isWeekend ? 'text-yellow-400' : 'text-slate-400'} />
               <p className={`text-xs font-bold uppercase tracking-wider ${isWeekend ? 'text-yellow-500' : 'text-slate-400'}`}>{dayCategory}</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[ShiftType.LIBUR, ShiftType.PAGI, ShiftType.MIDDLE].map((type) => {
                 const config = SHIFT_CONFIGS[type];
                 const timeRange = isWeekend ? config.timeRange.weekend : config.timeRange.weekday;
                 return (
                   <ShiftOption
                    key={type}
                    type={type}
                    isSelected={selectedType === type}
                    timeRange={timeRange}
                    onClick={() => setSelectedType(type)}
                   />
                 );
              })}
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={() => {
              onSave(selectedType);
              onClose();
            }}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-900/50 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Save size={20} />
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditShiftModal;