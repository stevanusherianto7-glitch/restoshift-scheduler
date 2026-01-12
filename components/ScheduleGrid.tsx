import React from 'react';
import { Employee, ShiftType } from '../types';
import GlossyButton from './GlossyButton';

interface ScheduleGridProps {
  employees: Employee[];
  shifts: Record<string, Record<string, ShiftType>>;
  dates: { dateStr: string; dayName: string; dayNum: string }[];
  onShiftClick: (employeeId: string, dateStr: string, currentType: ShiftType) => void;
}

const ScheduleGrid: React.FC<ScheduleGridProps> = ({ employees, shifts, dates, onShiftClick }) => {
  return (
    <div className="px-4 -mt-6 pb-32 relative z-20">
      <div className="bg-[#FFFDF7] rounded-3xl shadow-xl border border-stone-200/60 min-h-[500px] flex flex-col overflow-hidden">
        
        {/* Scrollable Container for both X and Y axis */}
        <div className="overflow-auto flex-1 custom-scrollbar touch-pan-x touch-pan-y">
          <div className="min-w-max relative">
            
            {/* Table Header - Now sticky */}
            <div className="flex border-b border-stone-100 bg-[#FFFDF7] sticky top-0 z-40">
              {/* Sticky Name Header - z-index increased to be on top of the sticky row */}
              <div className="sticky left-0 bg-[#FFFDF7] z-50 w-32 p-3 flex items-end pb-2 border-r border-stone-100/50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                <span className="text-indigo-900 font-bold text-sm">Nama</span>
              </div>
              
              {/* Date Headers */}
              {dates.map((day) => (
                <div key={day.dateStr} className="flex flex-col items-center justify-end w-[72px] py-3 px-1 border-r border-stone-50 last:border-r-0">
                  <span className={`text-[10px] font-bold uppercase tracking-wide mb-1 ${
                    day.dayName === 'MIN' || day.dayName === 'SAB' ? 'text-red-400' : 'text-stone-400'
                  }`}>
                    {day.dayName}
                  </span>
                  <span className={`text-lg font-bold ${
                     day.dayName === 'MIN' || day.dayName === 'SAB' ? 'text-red-900' : 'text-slate-800'
                  }`}>
                    {day.dayNum}
                  </span>
                </div>
              ))}
            </div>

            {/* Employee Rows */}
            <div className="divide-y divide-stone-100">
              {employees.map((emp) => (
                <div key={emp.id} className="flex hover:bg-stone-50 transition-colors group">
                  
                  {/* Sticky Employee Name */}
                  <div className="sticky left-0 bg-[#FFFDF7] group-hover:bg-stone-50 z-20 w-32 p-3 flex flex-col justify-center border-r border-stone-100/50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] transition-colors">
                    <span className="font-bold text-slate-900 text-sm truncate">{emp.name}</span>
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider truncate">{emp.role}</span>
                  </div>

                  {/* Shift Cells */}
                  {dates.map((day) => {
                    const shiftType = shifts[emp.id]?.[day.dateStr] || ShiftType.LIBUR;
                    return (
                      <div key={`${emp.id}-${day.dateStr}`} className="w-[72px] flex items-center justify-center p-2 border-r border-stone-50 last:border-r-0">
                        <GlossyButton 
                          type={shiftType} 
                          onClick={() => onShiftClick(emp.id, day.dateStr, shiftType)}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

          </div>
        </div>
        
        {/* Summary Footer */}
        <div className="border-t border-stone-100 mt-auto p-4 text-center">
            <span className="text-xs font-bold text-stone-500 tracking-wider">
                TOTAL: {employees.length} KARYAWAN | {dates.length} HARI
            </span>
        </div>

      </div>
    </div>
  );
};

export default ScheduleGrid;