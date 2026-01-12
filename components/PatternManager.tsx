import React, { useState } from 'react';
import { ArrowLeft, Save, Layers } from 'lucide-react';
import { Employee, ShiftType } from '../types';
import GlossyButton from './GlossyButton';

interface PatternManagerProps {
  employees: Employee[];
  initialPattern: Record<string, ShiftType[]>;
  onSavePattern: (pattern: Record<string, ShiftType[]>) => void;
  onApplyPattern: (pattern: Record<string, ShiftType[]>) => void;
  onBack: () => void;
  currentDate: Date;
}

const SHIFT_CYCLE: ShiftType[] = [ShiftType.PAGI, ShiftType.MIDDLE, ShiftType.LIBUR];

// New display order: Monday -> Sunday
const DISPLAY_DAYS_ORDER = [
    { name: 'SEN', index: 1 }, // Monday, index 1 in getDay()
    { name: 'SEL', index: 2 }, // Tuesday
    { name: 'RAB', index: 3 }, // Wednesday
    { name: 'KAM', index: 4 }, // Thursday
    { name: 'JUM', index: 5 }, // Friday
    { name: 'SAB', index: 6 }, // Saturday
    { name: 'MIN', index: 0 }, // Sunday, index 0 in getDay()
];

const PatternManager: React.FC<PatternManagerProps> = ({ employees, initialPattern, onSavePattern, onApplyPattern, onBack }) => {
  const [pattern, setPattern] = useState(initialPattern);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);

  const handleShiftChange = (empId: string, dayIndex: number) => {
    const currentShift = pattern[empId]?.[dayIndex] || ShiftType.LIBUR;
    const currentIndex = SHIFT_CYCLE.indexOf(currentShift);
    const nextIndex = (currentIndex + 1) % SHIFT_CYCLE.length;
    const nextShift = SHIFT_CYCLE[nextIndex];

    setPattern(prev => ({
      ...prev,
      [empId]: [
        ...(prev[empId] || Array(7).fill(ShiftType.LIBUR))
      ].map((s, i) => i === dayIndex ? nextShift : s)
    }));
  };

  const handleSave = () => {
    onSavePattern(pattern);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleApply = () => {
    const confirmation = window.confirm(
      "Apakah Anda yakin? Ini akan menimpa seluruh jadwal di bulan ini dengan pola yang baru. Perubahan manual akan hilang."
    );
    if (confirmation) {
      onSavePattern(pattern); // Save before applying
      onApplyPattern(pattern);
      setApplySuccess(true);
      setTimeout(() => {
        onBack();
      }, 1500); // Delay navigation to show feedback
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-32 pt-[calc(1.5rem+env(safe-area-inset-top))]">
      <div className="px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-slate-900">Pola Jadwal Mingguan</h1>
          <div className="w-10 h-10" />
        </div>

        {/* Info Box */}
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl mb-6 text-xs">
            <p>Atur jadwal standar untuk 1 minggu. Pola ini akan <strong>diulang setiap minggu</strong> dalam sebulan (setiap Senin akan mendapat pola Senin, dst.) untuk mempercepat pengisian jadwal.</p>
        </div>

        {/* Pattern Grid */}
        <div className="bg-white rounded-2xl shadow-lg border border-stone-100">
           <div className="overflow-x-auto custom-scrollbar">
            <div className="min-w-max">
                {/* Header */}
                <div className="flex bg-stone-50 border-b border-stone-200">
                    <div className="sticky left-0 bg-stone-50 w-32 p-3 text-sm font-bold text-slate-600 border-r border-stone-200 z-30 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] flex items-center pb-2">Karyawan</div>
                    {DISPLAY_DAYS_ORDER.map((day) => (
                        <div key={day.index} className={`flex items-center justify-center w-[72px] py-3 border-r border-stone-200 last:border-r-0 ${(day.name === 'MIN' || day.name === 'SAB') ? 'bg-red-50' : ''}`}>
                          <span className={`text-xs font-bold uppercase tracking-wide ${
                            day.name === 'MIN' || day.name === 'SAB' ? 'text-red-500' : 'text-slate-500'
                          }`}>
                            {day.name}
                          </span>
                        </div>
                    ))}
                </div>
                {/* Body */}
                <div className="divide-y divide-stone-100">
                    {employees.map(emp => (
                        <div key={emp.id} className="flex group hover:bg-stone-50/50">
                            <div className="sticky left-0 bg-white group-hover:bg-stone-50/50 w-32 p-3 border-r border-stone-200 z-20 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                <p className="font-bold text-sm text-slate-800 truncate">{emp.name}</p>
                                <p className="text-xs text-stone-400 uppercase font-medium truncate">{emp.role}</p>
                            </div>
                            {DISPLAY_DAYS_ORDER.map((day) => (
                                <div key={day.index} className="w-[72px] flex items-center justify-center p-2 border-r border-stone-100 last:border-r-0">
                                    <GlossyButton
                                        type={pattern[emp.id]?.[day.index] || ShiftType.LIBUR}
                                        onClick={() => handleShiftChange(emp.id, day.index)}
                                    />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
           </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 space-y-4">
            <button
              onClick={handleSave}
              disabled={saveSuccess || applySuccess}
              className={`w-full py-4 font-bold rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all
                ${saveSuccess
                  ? 'bg-green-600 text-white'
                  : 'bg-white border border-indigo-200 text-indigo-800 hover:bg-indigo-50'}
              `}
            >
              <Save size={20} />
              {saveSuccess ? 'Pola Tersimpan ✅' : 'Simpan Pola'}
            </button>
             <button
              onClick={handleApply}
              disabled={saveSuccess || applySuccess}
              className={`w-full py-4 font-bold rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all
                ${applySuccess
                  ? 'bg-green-600 text-white'
                  : 'bg-indigo-900 text-white shadow-lg shadow-indigo-900/30 hover:bg-indigo-800'}
              `}
            >
              <Layers size={20} />
              {applySuccess ? 'Berhasil Diterapkan ✅' : 'Terapkan ke Bulan Ini'}
            </button>
        </div>

      </div>
    </div>
  );
};

export default PatternManager;