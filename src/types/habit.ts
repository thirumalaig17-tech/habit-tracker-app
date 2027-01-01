export interface Habit {
  id: string;
  name: string;
  dailyTarget: number;
  unit: string;
  color: string;
  completedDates: string[]; // Local calendar dates in YYYY-MM-DD format
  createdAt: string; // ISO timestamp
}

export interface HabitDraft {
  name: string;
  dailyTarget: string;
  unit: string;
  color: string;
}

export interface HabitValidationErrors {
  name?: string;
  dailyTarget?: string;
  unit?: string;
  color?: string;
}

export interface DayStatus {
  dateKey: string;
  dayLabel: string;
  dayLetter: string;
  dayNumber: number;
  isToday: boolean;
  completed: boolean;
}

export interface StoredHabitsPayload {
  schemaVersion: number;
  updatedAt: string;
  habits: Habit[];
}
