import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import type { Activity, Category } from '../types';
import { getActivities, addActivity, updateActivity, archiveActivity, generateId } from '../db';
import { DEFAULT_ACTIVITIES, CATEGORIES } from '../constants';

interface ActivitiesContextType {
  activities: Activity[];
  categories: Category[];
  loading: boolean;
  addNewActivity: (activity: Omit<Activity, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  editActivity: (id: string, updates: Partial<Activity>) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
  importDefaultActivities: () => Promise<void>;
  refreshActivities: () => Promise<void>;
}

const ActivitiesContext = createContext<ActivitiesContextType | undefined>(undefined);

export const ActivitiesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const loadActivities = async () => {
    if (!user) {
      setActivities([]);
      return;
    }

    try {
      const userActivities = await getActivities(user.uid);
      setActivities(userActivities);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, [user]);

  const addNewActivity = async (activityData: Omit<Activity, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;

    const newActivity: Activity = {
      ...activityData,
      id: generateId(),
      userId: user.uid,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await addActivity(newActivity);
    await loadActivities();
  };

  const editActivity = async (id: string, updates: Partial<Activity>) => {
    await updateActivity(id, updates);
    await loadActivities();
  };

  const removeActivity = async (id: string) => {
    await archiveActivity(id);
    await loadActivities();
  };

  const importDefaultActivities = async () => {
    if (!user) return;

    const existingActivities = await getActivities(user.uid);
    if (existingActivities.length > 0) {
      return;
    }

    for (const activityData of DEFAULT_ACTIVITIES) {
      const activity: Activity = {
        ...activityData,
        id: generateId(),
        userId: user.uid,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await addActivity(activity);
    }

    await loadActivities();
  };

  return (
    <ActivitiesContext.Provider value={{
      activities,
      categories: CATEGORIES,
      loading,
      addNewActivity,
      editActivity,
      removeActivity,
      importDefaultActivities,
      refreshActivities: loadActivities,
    }}>
      {children}
    </ActivitiesContext.Provider>
  );
};

export const useActivities = (): ActivitiesContextType => {
  const context = useContext(ActivitiesContext);
  if (!context) {
    throw new Error('useActivities must be used within ActivitiesProvider');
  }
  return context;
};
