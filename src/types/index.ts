// User
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  createdAt: Date;
  settings: UserSettings;
}

export interface UserSettings {
  weekStartDay: 'monday' | 'sunday';
  theme: 'light' | 'dark' | 'auto';
}

// Category
export interface Category {
  id: string;
  name: string;
  color: string;
}

// Activity
export interface Activity {
  id: string;
  userId: string;
  name: string;
  emoji: string;
  color: string;
  category: Category;
  isDefault: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Time Entry
export interface TimeEntry {
  id: string;
  userId: string;
  activityId: string;
  startTime: Date;
  endTime: Date | null;
  duration: number; // minutes
  date: string; // YYYY-MM-DD
  source: 'timer' | 'manual' | 'template';
  syncStatus: 'synced' | 'pending' | 'conflict';
  createdAt: Date;
  updatedAt: Date;
}

// Template
export interface Template {
  id: string;
  userId: string;
  name: string;
  entries: TemplateEntry[];
  createdAt: Date;
}

export interface TemplateEntry {
  activityId: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

// Timer State
export interface ActiveTimer {
  activityId: string;
  activity: Activity;
  startTime: Date;
  elapsed: number; // seconds
  isPaused: boolean;
  pausedAt?: Date;
}

// Stats
export interface DailyStats {
  date: string;
  totalMinutes: number;
  categories: CategoryStats[];
  activities: ActivityStats[];
}

export interface CategoryStats {
  category: Category;
  minutes: number;
  percentage: number;
}

export interface ActivityStats {
  activity: Activity;
  minutes: number;
  percentage: number;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  days: DailyStats[];
  totalMinutes: number;
  avgMinutesPerDay: number;
}
