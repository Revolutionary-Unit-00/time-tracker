import Dexie from 'dexie';
import type { Table } from 'dexie';
import type { Activity, TimeEntry, Template } from '../types';

export class TimeTrackerDB extends Dexie {
  activities!: Table<Activity, string>;
  timeEntries!: Table<TimeEntry, string>;
  templates!: Table<Template, string>;

  constructor() {
    super('TimeTrackerDB');
    this.version(1).stores({
      activities: 'id, userId, name, category.id, isArchived',
      timeEntries: 'id, userId, activityId, date, syncStatus, [userId+date]',
      templates: 'id, userId, name',
    });
  }
}

export const db = new TimeTrackerDB();

// Helper functions
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getToday = (): string => {
  return formatDate(new Date());
};

// Activity operations
export const getActivities = async (userId: string): Promise<Activity[]> => {
  return db.activities.where('userId').equals(userId).filter(a => !a.isArchived).toArray();
};

export const getAllActivities = async (userId: string): Promise<Activity[]> => {
  return db.activities.where('userId').equals(userId).toArray();
};

export const addActivity = async (activity: Activity): Promise<string> => {
  return db.activities.add(activity);
};

export const updateActivity = async (id: string, updates: Partial<Activity>): Promise<void> => {
  await db.activities.update(id, { ...updates, updatedAt: new Date() });
};

export const archiveActivity = async (id: string): Promise<void> => {
  await db.activities.update(id, { isArchived: true, updatedAt: new Date() });
};

// Time entry operations
export const getTimeEntriesByDate = async (userId: string, date: string): Promise<TimeEntry[]> => {
  return db.timeEntries.where('[userId+date]').equals([userId, date]).toArray();
};

export const getTimeEntriesByDateRange = async (userId: string, startDate: string, endDate: string): Promise<TimeEntry[]> => {
  return db.timeEntries
    .where('[userId+date]')
    .between([userId, startDate], [userId, endDate], true, true)
    .toArray();
};

export const addTimeEntry = async (entry: TimeEntry): Promise<string> => {
  return db.timeEntries.add(entry);
};

export const updateTimeEntry = async (id: string, updates: Partial<TimeEntry>): Promise<void> => {
  await db.timeEntries.update(id, { ...updates, updatedAt: new Date() });
};

export const deleteTimeEntry = async (id: string): Promise<void> => {
  await db.timeEntries.delete(id);
};

export const getActiveEntries = async (userId: string): Promise<TimeEntry[]> => {
  return db.timeEntries
    .where('[userId+date]')
    .equals([userId, getToday()])
    .filter(e => e.endTime === null)
    .toArray();
};

// Sync operations
export const getPendingEntries = async (_userId: string): Promise<TimeEntry[]> => {
  return db.timeEntries.where('syncStatus').equals('pending').toArray();
};

export const markEntriesSynced = async (ids: string[]): Promise<void> => {
  await db.timeEntries.where('id').anyOf(ids).modify({ syncStatus: 'synced' });
};

// Clear all user data
export const clearUserData = async (userId: string): Promise<void> => {
  await db.activities.where('userId').equals(userId).delete();
  await db.timeEntries.where('userId').equals(userId).delete();
  await db.templates.where('userId').equals(userId).delete();
};
