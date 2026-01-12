export enum ShiftType {
  PAGI = 'PAGI',
  MIDDLE = 'MIDDLE',
  LIBUR = 'LIBUR'
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  avatarColor: string; // Tailwind color class for avatar bg
  initials: string;
}

export interface ShiftConfig {
  type: ShiftType;
  label: string;
  code: string; // 'P', 'M', 'O'
  timeRange: {
    weekday: string;
    weekend: string;
  };
  description?: string;
  colorFrom: string;
  colorTo: string;
  textColor: string;
  ringColor: string;
}

// Map of Date String (YYYY-MM-DD) -> ShiftType
export type EmployeeSchedule = Record<string, ShiftType>;

export interface EditModalState {
  isOpen: boolean;
  employeeId: string | null;
  dateStr: string | null; // YYYY-MM-DD
  currentType: ShiftType | null;
}