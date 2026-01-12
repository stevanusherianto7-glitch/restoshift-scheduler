import React, { useState } from 'react';
import { ArrowLeft, Search, Plus, Trash2, Edit2, Save, X, User } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeManagerProps {
  employees: Employee[];
  onAdd: (emp: Employee) => void;
  onEdit: (emp: Employee) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

const AVATAR_COLORS = [
  'bg-indigo-900', 'bg-red-800', 'bg-emerald-800', 'bg-amber-700', 'bg-pink-700', 'bg-blue-600', 'bg-purple-700', 'bg-cyan-700'
];

const ROLES = ['WAITER', 'KITCHEN', 'BARISTA', 'CASHIER', 'MANAGER'];

const EmployeeManager: React.FC<EmployeeManagerProps> = ({ employees, onAdd, onEdit, onDelete, onBack }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [formState, setFormState] = useState<Partial<Employee>>({
    name: '',
    role: 'WAITER',
    avatarColor: 'bg-indigo-900',
    initials: ''
  });

  const handleStartEdit = (emp?: Employee) => {
    if (emp) {
      setFormState(emp);
    } else {
      setFormState({
        id: undefined,
        name: '',
        role: 'WAITER',
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        initials: ''
      });
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!formState.name || !formState.role) return;

    // Auto generate initials if empty
    const initials = formState.initials || formState.name?.substring(0, 2).toUpperCase() || 'XX';

    if (formState.id) {
      // Edit Mode
      onEdit({
        ...formState as Employee,
        initials
      });
    } else {
      // Add Mode
      const newEmp: Employee = {
        id: Math.random().toString(36).substr(2, 9),
        name: formState.name,
        role: formState.role,
        avatarColor: formState.avatarColor || 'bg-slate-500',
        initials
      };
      onAdd(newEmp);
    }
    setIsEditing(false);
  };

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-32 pt-[calc(1.5rem+env(safe-area-inset-top))]">
      
      {/* Editor / Form View (Overlay) */}
      {isEditing ? (
         <div className="px-6 animate-fade-in">
            {/* Header Editor */}
            <div className="flex items-center justify-between mb-8">
              <button 
                onClick={() => setIsEditing(false)}
                className="p-3 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200"
              >
                <ArrowLeft size={20} />
              </button>
              <h2 className="text-xl font-bold text-slate-800">
                {formState.id ? 'Edit Karyawan' : 'Karyawan Baru'}
              </h2>
              <div className="w-10" /> {/* Spacer */}
            </div>

            {/* Form */}
            <div className="space-y-6">
              {/* Avatar Preview & Picker */}
              <div className="flex flex-col items-center gap-4 mb-8">
                <div className={`w-24 h-24 rounded-full ${formState.avatarColor} flex items-center justify-center shadow-xl border-4 border-white overflow-hidden`}>
                   <span className="text-2xl font-bold text-white tracking-widest">
                     {formState.name?.substring(0, 2).toUpperCase() || <User size={32} />}
                   </span>
                </div>
                <div className="flex gap-2 flex-wrap justify-center">
                  {AVATAR_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setFormState({...formState, avatarColor: color})}
                      className={`w-8 h-8 rounded-full ${color} ${formState.avatarColor === color ? 'ring-2 ring-offset-2 ring-indigo-500' : ''} overflow-hidden`}
                    />
                  ))}
                </div>
              </div>

              {/* Input Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={formState.name}
                    onChange={(e) => setFormState({...formState, name: e.target.value})}
                    className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Contoh: Budi Santoso"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Role / Jabatan</label>
                  <select 
                     value={formState.role}
                     onChange={(e) => setFormState({...formState, role: e.target.value})}
                     className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                  >
                    {ROLES.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Inisial (Opsional)</label>
                  <input 
                    type="text" 
                    maxLength={2}
                    value={formState.initials}
                    onChange={(e) => setFormState({...formState, initials: e.target.value.toUpperCase()})}
                    className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Auto generated jika kosong"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-8 flex gap-4">
                {formState.id && (
                  <button 
                    onClick={() => {
                      onDelete(formState.id!);
                      setIsEditing(false);
                    }}
                    className="flex-1 py-4 bg-red-50 text-red-600 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={20} />
                    Hapus
                  </button>
                )}
                <button 
                  onClick={handleSave}
                  className="flex-[2] py-4 bg-indigo-900 text-white font-bold rounded-xl shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-2 hover:bg-indigo-800 active:scale-95 transition-all"
                >
                  <Save size={20} />
                  Simpan
                </button>
              </div>
            </div>
         </div>
      ) : (
        /* List View */
        <div className="px-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
             <button 
                onClick={onBack}
                className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
             >
               <ArrowLeft size={20} />
             </button>
             <h1 className="text-xl font-bold text-slate-900">Data Karyawan</h1>
             <button 
                onClick={() => handleStartEdit()}
                className="p-2 rounded-xl bg-indigo-900 text-white shadow-lg shadow-indigo-900/30 active:scale-95 transition-transform"
             >
               <Plus size={20} />
             </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-6">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
             <input 
                type="text" 
                placeholder="Cari nama atau role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
             />
          </div>

          {/* Employee List */}
          <div className="space-y-3">
            {filteredEmployees.map(emp => (
              <div 
                key={emp.id}
                onClick={() => handleStartEdit(emp)}
                className="flex items-center justify-between bg-white p-4 rounded-2xl border border-stone-100 shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full ${emp.avatarColor} flex items-center justify-center text-white font-bold shadow-inner overflow-hidden`}>
                    {emp.initials}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{emp.name}</h3>
                    <span className="text-[10px] font-bold bg-stone-100 text-stone-500 px-2 py-1 rounded-md tracking-wide">
                      {emp.role}
                    </span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center text-stone-400">
                   <Edit2 size={14} />
                </div>
              </div>
            ))}

            {filteredEmployees.length === 0 && (
              <div className="text-center py-10 text-stone-400">
                <p>Tidak ada karyawan ditemukan.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManager;