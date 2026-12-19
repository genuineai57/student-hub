export type ThemeMode = 'dark' | 'light';

export type NavSection = 'dashboard' | 'tasks' | 'schedule' | 'progress' | 'timer';

export type TaskPriority = 'high' | 'medium' | 'low';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface Task {
  id: string;
  title: string;
  course: string;
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  estimatedMinutes: number;
  completed: boolean;
  notes?: string;
  isSample?: boolean;
  createdAt: string;
}

export type StudyCategory = 'Lecture' | 'Deep Study' | 'Lab & Practice' | 'Review' | 'Break';

export interface StudyBlock {
  id: string;
  day: DayOfWeek;
  startTime: string; // HH:MM (24h)
  endTime: string;   // HH:MM (24h)
  title: string;
  course: string;
  category: StudyCategory;
  location: string;
  completed: boolean;
  isSample?: boolean;
}

export type TimerMode = 'focus' | 'break';

export interface FocusStats {
  completedSessions: number;
  totalFocusMinutes: number;
  lastUpdatedDate: string; // YYYY-MM-DD
}
