import React, { useState, useMemo, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
// FIX: Import additional types from jspdf-autotable to fix type errors.
import type { FontStyle, HAlignType, VAlignType } from 'jspdf-autotable';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, PageOrientation } from 'docx';
import Header from './components/Header';
import ScheduleGrid from './components/ScheduleGrid';
import EditShiftModal from './components/EditShiftModal';
import BottomNav from './components/BottomNav';
import EmployeeManager from './components/EmployeeManager';
import PatternManager from './components/PatternManager';
import { MOCK_EMPLOYEES, generateMonthDates, SHIFT_CONFIGS, INITIAL_WEEKLY_PATTERN, generateShiftsFromPattern } from './constants';
import { ShiftType, EditModalState, Employee } from './types';

// Minimal type definition for the PWA beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const App: React.FC = () => {
  // State for Navigation ('home' | 'employees' | 'pattern')
  const [currentView, setCurrentView] = useState<'home' | 'employees' | 'pattern'>('home');

  // Initialize employees from localStorage or fallback to mock data
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const savedEmployees = window.localStorage.getItem('resto-shift-employees');
      return savedEmployees ? JSON.parse(savedEmployees) : MOCK_EMPLOYEES;
    } catch (error) {
      console.error("Failed to parse employees from localStorage", error);
      return MOCK_EMPLOYEES;
    }
  });
  
  const [weeklyPattern, setWeeklyPattern] = useState<Record<string, ShiftType[]>>(() => {
    try {
      const savedPattern = window.localStorage.getItem('resto-shift-pattern');
      // Use saved pattern if it exists and is not an empty object, otherwise use the initial pattern.
      return savedPattern && Object.keys(JSON.parse(savedPattern)).length > 0 
        ? JSON.parse(savedPattern) 
        : INITIAL_WEEKLY_PATTERN;
    } catch (error) {
      console.error("Failed to parse pattern from localStorage", error);
      return INITIAL_WEEKLY_PATTERN;
    }
  });

  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));

  // PWA offline / install state
  const [isOffline, setIsOffline] = useState<boolean>(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallReady, setIsInstallReady] = useState(false);

  // Initialize shifts from localStorage, or start with an empty object
  const [shifts, setShifts] = useState<Record<string, Record<string, ShiftType>>>(() => {
    try {
      const savedShifts = window.localStorage.getItem('resto-shift-data');
      return savedShifts ? JSON.parse(savedShifts) : {};
    } catch (error) {
      console.error("Failed to parse shifts from localStorage", error);
      return {};
    }
  });

  // Listen to online / offline changes
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle PWA beforeinstallprompt & appinstalled
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      const e = event as BeforeInstallPromptEvent;
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallReady(true);
      console.log('PWA install prompt available');
    };

    const handleAppInstalled = () => {
      console.log('PWA installed successfully');
      setDeferredPrompt(null);
      setIsInstallReady(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Effect to save employees to localStorage whenever they change
  useEffect(() => {
    try {
      window.localStorage.setItem('resto-shift-employees', JSON.stringify(employees));
    } catch (error) {
      console.error("Failed to save employees to localStorage", error);
    }
  }, [employees]);
  
  // Effect to save weekly pattern to localStorage
  useEffect(() => {
    try {
      if (Object.keys(weeklyPattern).length > 0) {
        window.localStorage.setItem('resto-shift-pattern', JSON.stringify(weeklyPattern));
      }
    } catch (error) {
      console.error("Failed to save pattern to localStorage", error);
    }
  }, [weeklyPattern]);

  // Effect to save shifts to localStorage whenever they change
  useEffect(() => {
    try {
      if (Object.keys(shifts).length > 0) {
        window.localStorage.setItem('resto-shift-data', JSON.stringify(shifts));
      }
    } catch (error) {
      console.error("Failed to save shifts to localStorage", error);
    }
  }, [shifts]);

  const monthDates = useMemo(() => 
    generateMonthDates(currentDate.getFullYear(), currentDate.getMonth()), 
    [currentDate]
  );
  
  // Effect to seed initial shifts or generate for new months/employees without overwriting existing data
  useEffect(() => {
    const firstDayOfMonth = monthDates[0]?.dateStr;
    if (!firstDayOfMonth || employees.length === 0) return;
    
    const isDataMissing = employees.some(emp => !shifts[emp.id] || !shifts[emp.id][firstDayOfMonth]);
    const areNewEmployees = employees.some(emp => !weeklyPattern[emp.id]);
    
    if (areNewEmployees) {
        setWeeklyPattern(prev => {
            const newPattern = { ...prev };
            employees.forEach(emp => {
                if (!newPattern[emp.id]) {
                    newPattern[emp.id] = Array(7).fill(ShiftType.LIBUR);
                }
            });
            return newPattern;
        });
    }

    if (isDataMissing) {
      const newShiftsForMonth = generateShiftsFromPattern(
        currentDate.getFullYear(), 
        currentDate.getMonth(), 
        employees,
        weeklyPattern
      );
      
      setShifts(prevShifts => {
        const updatedShifts = { ...prevShifts };
        Object.keys(newShiftsForMonth).forEach(empId => {
          updatedShifts[empId] = {
            ...(updatedShifts[empId] || {}),
            ...newShiftsForMonth[empId]
          };
        });
        return updatedShifts;
      });
    }
  }, [currentDate, employees, weeklyPattern]);


  const [modalState, setModalState] = useState<EditModalState>({
    isOpen: false,
    employeeId: null,
    dateStr: null,
    currentType: null
  });

  const handlePreviousMonth = () => {
    setCurrentDate(prevDate => new Date(prevDate.getFullYear(), prevDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prevDate => new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 1));
  };

  const handleOpenModal = (employeeId: string, dateStr: string, currentType: ShiftType) => {
    setModalState({ isOpen: true, employeeId, dateStr, currentType });
  };

  const handleCloseModal = () => {
    setModalState(prev => ({ ...prev, isOpen: false }));
  };

  const handleSaveShift = (newType: ShiftType) => {
    if (modalState.employeeId && modalState.dateStr) {
      setShifts(prev => ({
        ...prev,
        [modalState.employeeId!]: {
          ...prev[modalState.employeeId!],
          [modalState.dateStr!]: newType
        }
      }));
    }
  };

  const handleAddEmployee = (newEmp: Employee) => {
    setEmployees(prevEmployees => [...prevEmployees, newEmp]);
    setWeeklyPattern(prev => ({...prev, [newEmp.id]: Array(7).fill(ShiftType.LIBUR) }));
    setCurrentView('employees');
  };

  const handleEditEmployee = (updatedEmp: Employee) => {
    setEmployees(prev => prev.map(emp => emp.id === updatedEmp.id ? updatedEmp : emp));
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(emp => emp.id !== id));
    setShifts(prev => {
      const newShifts = { ...prev };
      delete newShifts[id];
      return newShifts;
    });
    setWeeklyPattern(prev => {
      const newPattern = {...prev};
      delete newPattern[id];
      return newPattern;
    });
  };
  
  const handleSavePattern = (newPattern: Record<string, ShiftType[]>) => {
    setWeeklyPattern(newPattern);
  };
  
  const handleApplyPattern = (patternToApply: Record<string, ShiftType[]>) => {
    const newShiftsForMonth = generateShiftsFromPattern(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        employees,
        patternToApply
    );

    setShifts(prevShifts => {
        const updatedShifts = { ...prevShifts };
        Object.keys(newShiftsForMonth).forEach(empId => {
            updatedShifts[empId] = {
                ...(updatedShifts[empId] || {}),
                ...newShiftsForMonth[empId]
            };
        });
        return updatedShifts;
    });
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    const periodString = currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    doc.setFontSize(18);
    doc.setTextColor(30, 41, 59);
    doc.text("Jadwal Shift Karyawan Pawon Salam", 14, 15);
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Periode: ${periodString}`, 14, 22);

    const tableHead = [
      [
        // FIX: Cast halign and valign to their respective types for jspdf-autotable
        { content: 'Nama', styles: { halign: 'left' as HAlignType, fontStyle: 'bold' as FontStyle, valign: 'middle' as VAlignType } },
        // FIX: Cast halign and valign to their respective types for jspdf-autotable
        { content: 'Role', styles: { halign: 'left' as HAlignType, fontStyle: 'bold' as FontStyle, valign: 'middle' as VAlignType } },
        ...monthDates.map(d => {
          const isWeekend = d.dayName === 'MIN' || d.dayName === 'SAB';
          // FIX: Explicitly type fillColor and textColor as a tuple of 3 numbers to match jspdf-autotable's `Color` type.
          const fillColor: [number, number, number] = isWeekend ? [254, 202, 202] : [241, 245, 249];
          const textColor: [number, number, number] = isWeekend ? [127, 29, 29] : [51, 65, 85];
          return {
            content: `${d.dayName}\n${d.dayNum}`,
            // FIX: Cast halign and valign to their respective types for jspdf-autotable
            styles: { 
              halign: 'center' as HAlignType, valign: 'middle' as VAlignType, fontSize: 6, fontStyle: 'bold' as FontStyle,
              fillColor,
              textColor,
            } 
          };
        })
      ]
    ];
    const tableBody = employees.map(emp => {
      return [
        // FIX: Cast fontStyle to FontStyle to satisfy TypeScript
        { content: emp.name, styles: { fontStyle: 'bold' as FontStyle } },
        { content: emp.role, styles: { fontSize: 7 } },
        ...monthDates.map(date => {
          const shift = shifts[emp.id]?.[date.dateStr] || ShiftType.LIBUR;
          const config = SHIFT_CONFIGS[shift];
          // FIX: Explicitly type fillColor as a tuple of 3 numbers to match jspdf-autotable's `Color` type.
          let fillColor: [number, number, number] = [255, 255, 255];
          if (shift === ShiftType.PAGI) fillColor = [59, 130, 246];
          if (shift === ShiftType.MIDDLE) fillColor = [34, 197, 94];
          if (shift === ShiftType.LIBUR) fillColor = [239, 68, 68];
          return {
            content: config.code,
            // FIX: Remove `as const` from textColor as jspdf-autotable expects a mutable array for colors.
            styles: { halign: 'center' as HAlignType, fillColor, textColor: [255, 255, 255], fontStyle: 'bold' as FontStyle }
          };
        })
      ];
    });

    autoTable(doc, {
      head: tableHead, body: tableBody, startY: 35, theme: 'grid',
      // FIX: Cast valign to VAlignType to satisfy TypeScript
      styles: { fontSize: 8, cellPadding: 1.2, valign: 'middle' as VAlignType, lineColor: [226, 232, 240], lineWidth: 0.1 },
      headStyles: { fillColor: [255, 255, 255], textColor: [30, 41, 59], lineColor: [203, 213, 225], lineWidth: 0.2, minCellHeight: 10 },
      columnStyles: { 0: { cellWidth: 25 }, 1: { cellWidth: 15 } }
    });
    
    const pageHeight = doc.internal.pageSize.getHeight();
    const tableEndY = (doc as any).lastAutoTable.finalY;

    // Add a new page if the table takes up too much space for the footer content
    if (tableEndY > pageHeight - 45) {
      doc.addPage();
    }

    // --- FOOTER CONTENT ---
    const footerYStart = pageHeight - 35;
    const col1X = 14;
    const col2X = 80; // X position for the second column
    let currentY = footerYStart;

    // Keterangan Shift Title
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text('Keterangan Shift:', col1X, currentY);
    currentY += 6;

    // Column Headers
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Senin - Jumat', col1X, currentY);
    doc.text('Sabtu - Minggu', col2X, currentY);
    currentY += 5;
    
    // Shift Details in two columns
    doc.setFont('helvetica', 'normal');
    const shiftTypes = Object.values(ShiftType);
    shiftTypes.forEach((type, index) => {
        const config = SHIFT_CONFIGS[type];
        const yPos = currentY + (index * 4);
        doc.text(`${config.code} = ${config.label} (${config.timeRange.weekday})`, col1X, yPos);
        doc.text(`${config.code} = ${config.label} (${config.timeRange.weekend})`, col2X, yPos);
    });
    
    // Final Note, positioned below the legend
    const finalNoteY = currentY + (shiftTypes.length * 4) + 4;
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('Note: Jadwal bisa berubah sewaktu-waktu (kondisional).', col1X, finalNoteY);

    const timestamp = new Date().toISOString().split('T')[0];
    doc.save(`Jadwal_Shift_${periodString.replace(/\s/g, '_')}_${timestamp}.pdf`);
  };
  
  const handleExportPatternPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14;

    // Main title (left-aligned)
    doc.setFontSize(18);
    doc.setTextColor(30, 41, 59);
    doc.text("Pola Jadwal Mingguan", margin, 15);
    
    // Company name (right-aligned)
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Pawon Salam, Resto & Catering", pageWidth - margin, 15, { align: 'right' });

    // Subtitle
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.setFont(undefined, 'italic');
    doc.text("Pola ini digunakan sebagai dasar jadwal setiap bulan.", margin, 22);
    doc.setFont(undefined, 'normal');


    const daysOfWeek = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
    const patternIndices = [1, 2, 3, 4, 5, 6, 0]; // MON -> SUN mapping

    const tableHead = [
      [
        // FIX: Cast halign and valign to their respective types for jspdf-autotable
        { content: 'Nama', styles: { halign: 'left' as HAlignType, fontStyle: 'bold' as FontStyle, valign: 'middle' as VAlignType } },
        // FIX: Cast halign and valign to their respective types for jspdf-autotable
        { content: 'Role', styles: { halign: 'left' as HAlignType, fontStyle: 'bold' as FontStyle, valign: 'middle' as VAlignType } },
        ...daysOfWeek.map(day => {
          const isWeekend = day === 'MIN' || day === 'SAB';
          // FIX: Explicitly type fillColor and textColor as a tuple of 3 numbers to match jspdf-autotable's `Color` type.
          const fillColor: [number, number, number] = isWeekend ? [254, 202, 202] : [241, 245, 249];
          const textColor: [number, number, number] = isWeekend ? [127, 29, 29] : [51, 65, 85];
          return {
            content: day,
            // FIX: Cast halign and valign to their respective types for jspdf-autotable
            styles: { 
              halign: 'center' as HAlignType, valign: 'middle' as VAlignType, fontSize: 8, fontStyle: 'bold' as FontStyle,
              fillColor,
              textColor
            } 
          };
        })
      ]
    ];

    const tableBody = employees.map(emp => {
      const empPattern = weeklyPattern[emp.id] || Array(7).fill(ShiftType.LIBUR);
      return [
        // FIX: Cast fontStyle to FontStyle to satisfy TypeScript
        { content: emp.name, styles: { fontStyle: 'bold' as FontStyle } },
        { content: emp.role, styles: { fontSize: 7 } },
        ...patternIndices.map(index => {
          const shift = empPattern[index];
          const config = SHIFT_CONFIGS[shift];
          // FIX: Explicitly type fillColor as a tuple of 3 numbers to match jspdf-autotable's `Color` type.
          let fillColor: [number, number, number] = [255, 255, 255];
          if (shift === ShiftType.PAGI) fillColor = [59, 130, 246];
          if (shift === ShiftType.MIDDLE) fillColor = [34, 197, 94];
          if (shift === ShiftType.LIBUR) fillColor = [239, 68, 68];
          return {
            content: config.code,
            // FIX: Remove `as const` from textColor as jspdf-autotable expects a mutable array for colors.
            styles: { halign: 'center' as HAlignType, fillColor, textColor: [255, 255, 255], fontStyle: 'bold' as FontStyle }
          };
        })
      ];
    });

    autoTable(doc, {
      head: tableHead, body: tableBody, startY: 35, theme: 'grid',
      // FIX: Cast valign to VAlignType to satisfy TypeScript
      styles: { fontSize: 8, cellPadding: 2, valign: 'middle' as VAlignType, lineColor: [226, 232, 240], lineWidth: 0.1 },
      headStyles: { fillColor: [255, 255, 255], textColor: [30, 41, 59], lineColor: [203, 213, 225], lineWidth: 0.2, minCellHeight: 10 },
      columnStyles: { 0: { cellWidth: 35 }, 1: { cellWidth: 20 } }
    });
    
    const pageHeight = doc.internal.pageSize.getHeight();
    const tableEndY = (doc as any).lastAutoTable.finalY;

    // Add a new page if the table takes up too much space for the footer content
    if (tableEndY > pageHeight - 40) {
      doc.addPage();
    }

    // --- FOOTER CONTENT ---
    const footerYStart = pageHeight - 30;
    const col1X = 14;
    const col2X = 80; // X position for the second column
    let currentY = footerYStart;

    // Keterangan Shift Title
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text('Keterangan Shift:', col1X, currentY);
    currentY += 6;

    // Column Headers
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Senin - Jumat', col1X, currentY);
    doc.text('Sabtu - Minggu', col2X, currentY);
    currentY += 5;
    
    // Shift Details in two columns
    doc.setFont('helvetica', 'normal');
    const shiftTypes = Object.values(ShiftType);
    shiftTypes.forEach((type, index) => {
        const config = SHIFT_CONFIGS[type];
        const yPos = currentY + (index * 4);
        doc.text(`${config.code} = ${config.label} (${config.timeRange.weekday})`, col1X, yPos);
        doc.text(`${config.code} = ${config.label} (${config.timeRange.weekend})`, col2X, yPos);
    });

    const timestamp = new Date().toISOString().split('T')[0];
    doc.save(`Pola_Jadwal_Mingguan_${timestamp}.pdf`);
  };

  const currentEmployee = employees.find(e => e.id === modalState.employeeId);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch (error) {
      console.error('PWA install prompt error', error);
    } finally {
      setDeferredPrompt(null);
      setIsInstallReady(false);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <>
            <Header
              onExportPDF={handleExportPDF}
              onExportPatternPDF={handleExportPatternPDF}
              currentDate={currentDate}
              onPreviousMonth={handlePreviousMonth}
              onNextMonth={handleNextMonth}
              isOffline={isOffline}
              isInstallReady={isInstallReady}
              onInstallClick={handleInstallClick}
            />
            <main className="relative pb-32 flex-1">
              <ScheduleGrid employees={employees} shifts={shifts} dates={monthDates} onShiftClick={handleOpenModal} />
            </main>
          </>
        );
      case 'employees':
        return <EmployeeManager employees={employees} onAdd={handleAddEmployee} onEdit={handleEditEmployee} onDelete={handleDeleteEmployee} onBack={() => setCurrentView('home')} />;
      case 'pattern':
        return <PatternManager employees={employees} initialPattern={weeklyPattern} onSavePattern={handleSavePattern} onApplyPattern={handleApplyPattern} onBack={() => setCurrentView('home')} currentDate={currentDate} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] max-w-full overflow-hidden relative">
      <div className="max-w-7xl mx-auto shadow-2xl min-h-screen bg-[#FDFBF7] flex flex-col">
        {renderContent()}
        <BottomNav currentView={currentView} onNavigate={setCurrentView} />
        {currentView === 'home' && modalState.isOpen && currentEmployee && modalState.dateStr && modalState.currentType && (
          // FIX: Changed `modal.dateStr` to `modalState.dateStr`
          <EditShiftModal isOpen={modalState.isOpen} onClose={handleCloseModal} employee={currentEmployee} dateStr={modalState.dateStr} initialType={modalState.currentType} onSave={handleSaveShift} />
        )}
      </div>
    </div>
  );
};

export default App;