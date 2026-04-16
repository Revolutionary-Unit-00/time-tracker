import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import type { Activity, ActiveTimer } from '../types';
import { addTimeEntry, updateTimeEntry, getToday, generateId } from '../db';

interface TimerContextType {
  activeTimers: ActiveTimer[];
  startTimer: (activity: Activity) => void;
  pauseTimer: (activityId: string) => void;
  resumeTimer: (activityId: string) => void;
  stopTimer: (activityId: string) => void;
  isTimerActive: (activityId: string) => boolean;
}

interface TimerWithEntryId extends ActiveTimer {
  timeEntryId?: string;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const TimerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activeTimers, setActiveTimers] = useState<TimerWithEntryId[]>([]);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeTimers.length > 0 && !activeTimers.some(t => t.isPaused)) {
      intervalRef.current = window.setInterval(() => {
        setActiveTimers(prev =>
          prev.map(t => {
            if (!t.isPaused) {
              return {
                ...t,
                elapsed: Math.floor((Date.now() - t.startTime.getTime()) / 1000),
              };
            }
            return t;
          })
        );
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [activeTimers.length, activeTimers.some(t => t.isPaused)]);

  useEffect(() => {
    if (user && activeTimers.length > 0) {
      localStorage.setItem(`activeTimers_${user.uid}`, JSON.stringify(activeTimers));
    }
  }, [activeTimers, user]);

  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`activeTimers_${user.uid}`);
      if (saved) {
        try {
          const timers = JSON.parse(saved);
          const restored = timers.map((t: TimerWithEntryId) => ({
            ...t,
            startTime: new Date(t.startTime),
          }));
          setActiveTimers(restored.filter((t: TimerWithEntryId) => !t.isPaused));
        } catch (e) {
          console.error('Failed to restore timers:', e);
        }
      }
    }
  }, [user]);

  const startTimer = useCallback(async (activity: Activity) => {
    if (!user) return;

    const entryId = generateId();

    const newTimer: TimerWithEntryId = {
      activityId: activity.id,
      activity,
      startTime: new Date(),
      elapsed: 0,
      isPaused: false,
      timeEntryId: entryId,
    };

    setActiveTimers(prev => [...prev, newTimer]);

    await addTimeEntry({
      id: entryId,
      userId: user.uid,
      activityId: activity.id,
      startTime: new Date(),
      endTime: null,
      duration: 0,
      date: getToday(),
      source: 'timer',
      syncStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }, [user]);

  const pauseTimer = useCallback((activityId: string) => {
    setActiveTimers(prev =>
      prev.map(t =>
        t.activityId === activityId
          ? { ...t, isPaused: true, pausedAt: new Date() }
          : t
      )
    );
  }, []);

  const resumeTimer = useCallback((activityId: string) => {
    setActiveTimers(prev =>
      prev.map(t => {
        if (t.activityId === activityId && t.isPaused && t.pausedAt) {
          const pauseDuration = Date.now() - t.pausedAt.getTime();
          return {
            ...t,
            isPaused: false,
            pausedAt: undefined,
            startTime: new Date(t.startTime.getTime() + pauseDuration),
          };
        }
        return t;
      })
    );
  }, []);

  const stopTimer = useCallback(async (activityId: string) => {
    const timer = activeTimers.find(t => t.activityId === activityId);
    if (!timer || !user) return;

    const endTime = new Date();
    const durationMinutes = Math.floor(timer.elapsed / 60);

    if (timer.timeEntryId) {
      await updateTimeEntry(timer.timeEntryId, {
        endTime,
        duration: durationMinutes,
        syncStatus: 'pending',
      });
    }

    setActiveTimers(prev => prev.filter(t => t.activityId !== activityId));
    localStorage.removeItem(`activeTimers_${user.uid}`);
  }, [activeTimers, user]);

  const isTimerActive = useCallback((activityId: string) => {
    return activeTimers.some(t => t.activityId === activityId && !t.isPaused);
  }, [activeTimers]);

  return (
    <TimerContext.Provider value={{
      activeTimers,
      startTimer,
      pauseTimer,
      resumeTimer,
      stopTimer,
      isTimerActive,
    }}>
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = (): TimerContextType => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimer must be used within TimerProvider');
  }
  return context;
};
