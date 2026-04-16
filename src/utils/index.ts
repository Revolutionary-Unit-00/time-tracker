import { format, startOfWeek, endOfWeek, eachDayOfInterval, parseISO, isSameDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { TimeEntry, DailyStats, WeeklyStats, ActivityStats, CategoryStats } from '../types';
import { CATEGORIES } from '../constants';

export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

export const formatMinutes = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

export const formatDateCN = (date: Date | string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'M月d日', { locale: zhCN });
};

export const formatTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'HH:mm');
};

export const getWeekDays = (date: Date): Date[] => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
};

export const calculateDailyStats = (entries: TimeEntry[], activities: Record<string, unknown>): DailyStats => {
  const totalMinutes = entries.reduce((sum, e) => sum + e.duration, 0);

  const activityMap = new Map<string, number>();
  entries.forEach(e => {
    const current = activityMap.get(e.activityId) || 0;
    activityMap.set(e.activityId, current + e.duration);
  });

  const activityStats: ActivityStats[] = [];
  activityMap.forEach((minutes, activityId) => {
    const activity = activities[activityId] as { category: { id: string; name: string; color: string }; emoji: string; name: string } | undefined;
    if (activity) {
      activityStats.push({
        activity: activity as unknown as ActivityStats['activity'],
        minutes,
        percentage: totalMinutes > 0 ? (minutes / totalMinutes) * 100 : 0,
      });
    }
  });

  activityStats.sort((a, b) => b.minutes - a.minutes);

  const categoryMap = new Map<string, number>();
  activityStats.forEach(as => {
    const catId = as.activity.category.id;
    const current = categoryMap.get(catId) || 0;
    categoryMap.set(catId, current + as.minutes);
  });

  const categoryStats: CategoryStats[] = [];
  categoryMap.forEach((minutes, catId) => {
    const category = CATEGORIES.find(c => c.id === catId);
    if (category) {
      categoryStats.push({
        category,
        minutes,
        percentage: totalMinutes > 0 ? (minutes / totalMinutes) * 100 : 0,
      });
    }
  });

  categoryStats.sort((a, b) => b.minutes - a.minutes);

  return {
    date: entries[0]?.date || '',
    totalMinutes,
    categories: categoryStats,
    activities: activityStats,
  };
};

export const calculateWeeklyStats = (entries: TimeEntry[], activities: Record<string, unknown>, weekStart: Date): WeeklyStats => {
  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
  const days = getWeekDays(weekStart);

  const dailyStats: DailyStats[] = days.map(day => {
    const dayEntries = entries.filter(e => isSameDay(parseISO(e.date), day));
    return calculateDailyStats(dayEntries, activities);
  });

  const totalMinutes = dailyStats.reduce((sum, d) => sum + d.totalMinutes, 0);
  const daysWithData = dailyStats.filter(d => d.totalMinutes > 0).length;

  return {
    weekStart: format(weekStart, 'yyyy-MM-dd'),
    weekEnd: format(weekEnd, 'yyyy-MM-dd'),
    days: dailyStats,
    totalMinutes,
    avgMinutesPerDay: daysWithData > 0 ? Math.floor(totalMinutes / daysWithData) : 0,
  };
};

export const getActivityColor = (categoryId: string): string => {
  const category = CATEGORIES.find(c => c.id === categoryId);
  return category?.color || '#6B7280';
};
