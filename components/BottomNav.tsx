import React from 'react';
import { Home, UserPlus, Settings } from 'lucide-react';

interface BottomNavProps {
  currentView: 'home' | 'employees' | 'pattern';
  onNavigate: (view: 'home' | 'employees' | 'pattern') => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentView, onNavigate }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto relative">
        
        <div className="bg-[#FFFDF7]/90 backdrop-blur-xl border-t border-stone-200/80 pt-3 px-10 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.08)] flex justify-between items-end rounded-t-3xl sm:rounded-t-none">
          
          {/* Home Button */}
          <button 
            onClick={() => onNavigate('home')}
            className="flex flex-col items-center gap-1.5 min-w-[64px] group active:scale-95 transition-transform"
          >
            <div className="relative">
              <Home 
                size={26} 
                className={currentView === 'home' ? "text-indigo-900" : "text-stone-400"} 
                strokeWidth={currentView === 'home' ? 2.5 : 2} 
              />
              {currentView === 'home' && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-900" />
              )}
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${currentView === 'home' ? 'text-indigo-900' : 'text-stone-400'}`}>
              Home
            </span>
          </button>

          {/* Add Karyawan Button */}
          <button 
            onClick={() => onNavigate('employees')}
            className="flex flex-col items-center gap-1.5 min-w-[64px] -mt-10 group transition-transform active:scale-90"
          >
             <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-900/30 border-4 border-[#FFFDF7] transition-all
                ${currentView === 'employees' 
                  ? 'bg-gradient-to-br from-yellow-500 to-amber-600 ring-2 ring-indigo-100' 
                  : 'bg-gradient-to-br from-indigo-600 to-indigo-800 group-hover:from-indigo-500 group-hover:to-indigo-700'}
             `}>
               <UserPlus size={26} strokeWidth={2.5} />
             </div>
             <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${currentView === 'employees' ? 'text-amber-600' : 'text-stone-500'}`}>
               {currentView === 'employees' ? 'Karyawan' : 'Tambah'}
             </span>
          </button>

           {/* Settings Button */}
           <button
             onClick={() => onNavigate('pattern')}
             className="flex flex-col items-center gap-1.5 min-w-[64px] group active:scale-95 transition-transform"
           >
             <div className="relative">
                <Settings
                  size={26}
                  className={currentView === 'pattern' ? "text-indigo-900" : "text-stone-400"}
                  strokeWidth={currentView === 'pattern' ? 2.5 : 2}
                />
                {currentView === 'pattern' && (
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-900" />
                )}
             </div>
             <span className={`text-[10px] font-bold uppercase tracking-wider ${currentView === 'pattern' ? 'text-indigo-900' : 'text-stone-400'}`}>
               Pola
             </span>
          </button>

        </div>
      </div>
    </div>
  );
};

export default BottomNav;