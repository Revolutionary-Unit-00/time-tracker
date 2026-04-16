import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useActivities } from '../context/ActivitiesContext';
import { DonutChart, ChartLegend } from '../components/common/DonutChart';
import { getTimeEntriesByDateRange } from '../db';
import type { WeeklyStats, ActivityStats } from '../types';
import { calculateWeeklyStats, formatMinutes, getWeekDays } from '../utils';
import { format, startOfWeek, addWeeks, subWeeks } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const StatsPage: React.FC = () => {
  const { user } = useAuth();
  const { activities } = useActivities();
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);

  useEffect(() => {
    if (user) {
      loadWeekData();
    }
  }, [user, currentWeekStart, activities]);

  const loadWeekData = async () => {
    if (!user) return;

    const weekEnd = format(addWeeks(currentWeekStart, 1), 'yyyy-MM-dd');
    const entries = await getTimeEntriesByDateRange(
      user.uid,
      format(currentWeekStart, 'yyyy-MM-dd'),
      weekEnd
    );

    const activityMap: Record<string, unknown> = {};
    activities.forEach(a => {
      activityMap[a.id] = a;
    });

    const stats = calculateWeeklyStats(entries.filter(e => e.endTime !== null), activityMap, currentWeekStart);
    setWeeklyStats(stats);
  };

  const goToPrevWeek = () => {
    setCurrentWeekStart(subWeeks(currentWeekStart, 1));
  };

  const goToNextWeek = () => {
    setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  };

  const weekDays = getWeekDays(currentWeekStart);

  const chartData = weeklyStats?.days
    .filter(d => d.totalMinutes > 0)
    .flatMap(d => d.categories)
    .reduce((acc, cat) => {
      const existing = acc.find(a => a.name === cat.category.name);
      if (existing) {
        existing.value += cat.minutes;
      } else {
        acc.push({
          name: cat.category.name,
          value: cat.minutes,
          color: cat.category.color,
        });
      }
      return acc;
    }, [] as { name: string; value: number; color: string }[]) || [];

  const topActivities = weeklyStats?.days
    .flatMap(d => d.activities)
    .reduce((acc, a) => {
      const existing = acc.find(x => x.activity.id === a.activity.id);
      if (existing) {
        existing.minutes += a.minutes;
      } else {
        acc.push({ activity: a.activity, minutes: a.minutes });
      }
      return acc;
    }, [] as { activity: ActivityStats['activity']; minutes: number }[])
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 5) || [];

  return (
    <div className="flex-1 overflow-auto pb-20">
      <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 z-10">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          本周统计
        </h1>
        <p className="text-sm text-gray-500">
          {format(currentWeekStart, 'M月d日', { locale: zhCN })} - {format(addWeeks(currentWeekStart, 1), 'M月d日', { locale: zhCN })}
        </p>
      </div>

      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={goToPrevWeek}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="font-medium text-gray-900 dark:text-white">
            {format(currentWeekStart, 'yyyy年 M月', { locale: zhCN })}
          </span>
          <button
            onClick={goToNextWeek}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatMinutes(weeklyStats?.totalMinutes || 0)}
              </p>
              <p className="text-sm text-gray-500">本周总计</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatMinutes(weeklyStats?.avgMinutesPerDay || 0)}
              </p>
              <p className="text-sm text-gray-500">日均时长</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-sm font-medium text-gray-500 mb-4">时间分布</h2>
          <div className="flex flex-col items-center">
            <DonutChart
              data={chartData}
              centerText={formatMinutes(weeklyStats?.totalMinutes || 0)}
              centerSubtext="本周"
              size={160}
            />
            <ChartLegend
              items={chartData.map(item => ({
                ...item,
                percentage: weeklyStats?.totalMinutes
                  ? (item.value / weeklyStats.totalMinutes) * 100
                  : 0,
              }))}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-sm font-medium text-gray-500 mb-4">每日时长</h2>
          <div className="space-y-3">
            {weekDays.map((day, dayIndex) => {
              const dayStats = weeklyStats?.days[dayIndex];
              const maxMinutes = Math.max(...(weeklyStats?.days.map(d => d.totalMinutes) || [1]));
              const height = dayStats && maxMinutes > 0
                ? (dayStats.totalMinutes / maxMinutes) * 100
                : 0;

              return (
                <div key={dayIndex} className="flex items-center gap-3">
                  <span className="w-12 text-sm text-gray-500">
                    {format(day, 'EEE', { locale: zhCN })}
                  </span>
                  <div className="flex-1 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                    <div
                      className="h-full rounded-lg transition-all duration-300"
                      style={{
                        width: `${height}%`,
                        backgroundColor: dayStats && dayStats.totalMinutes > 0
                          ? '#3B82F6'
                          : 'transparent',
                      }}
                    />
                  </div>
                  <span className="w-16 text-sm text-gray-600 dark:text-gray-400 text-right">
                    {dayStats ? formatMinutes(dayStats.totalMinutes) : '0m'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-sm font-medium text-gray-500 mb-4">耗时活动 Top 5</h2>
          {topActivities.length === 0 ? (
            <p className="text-center text-gray-400 py-4">暂无数据</p>
          ) : (
            <div className="space-y-3">
              {topActivities.map((item, index) => {
                const act = item.activity as { emoji?: string; name?: string; color?: string };
                return (
                  <div key={index} className="flex items-center gap-3">
                    <span className="text-lg">{act.emoji || '📝'}</span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {act.name || '未知'}
                      </p>
                      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(item.minutes / (topActivities[0]?.minutes || 1)) * 100}%`,
                            backgroundColor: act.color || '#6B7280',
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {formatMinutes(item.minutes)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
