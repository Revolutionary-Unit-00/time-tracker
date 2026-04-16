import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTimer } from '../context/TimerContext';
import { useActivities } from '../context/ActivitiesContext';
import { DonutChart, ChartLegend } from '../components/common/DonutChart';
import { TimerCard } from '../components/timer/TimerCard';
import { getTimeEntriesByDate, getToday } from '../db';
import type { TimeEntry, DailyStats } from '../types';
import { calculateDailyStats, formatMinutes, formatDateCN, formatTime } from '../utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const TodayPage: React.FC = () => {
  const { user } = useAuth();
  const { activeTimers, pauseTimer, resumeTimer, stopTimer } = useTimer();
  const { activities } = useActivities();
  const [todayEntries, setTodayEntries] = useState<TimeEntry[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats | null>(null);

  useEffect(() => {
    if (user) {
      loadTodayData();
    }
  }, [user, activeTimers, activities]);

  const loadTodayData = async () => {
    if (!user) return;
    const today = getToday();
    const entries = await getTimeEntriesByDate(user.uid, today);
    setTodayEntries(entries.filter(e => e.endTime !== null));

    const activityMap: Record<string, unknown> = {};
    activities.forEach(a => {
      activityMap[a.id] = a;
    });

    const stats = calculateDailyStats(entries.filter(e => e.endTime !== null), activityMap);
    setDailyStats(stats);
  };

  const activityMap: Record<string, unknown> = {};
  activities.forEach(a => {
    activityMap[a.id] = a;
  });

  const chartData = dailyStats?.categories.map(cat => ({
    name: cat.category.name,
    value: cat.minutes,
    color: cat.category.color,
  })) || [];

  const sortedEntries = [...todayEntries].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return (
    <div className="flex-1 overflow-auto pb-20">
      <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              今日概览
            </h1>
            <p className="text-sm text-gray-500">
              {formatDateCN(new Date())} · {format(new Date(), 'EEEE', { locale: zhCN })}
            </p>
          </div>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {activeTimers.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              正在计时 ({activeTimers.length}个并行)
            </h2>
            <div className="space-y-3">
              {activeTimers.map(timer => (
                <TimerCard
                  key={timer.activityId}
                  timer={timer}
                  onPause={() => pauseTimer(timer.activityId)}
                  onResume={() => resumeTimer(timer.activityId)}
                  onStop={() => stopTimer(timer.activityId)}
                />
              ))}
            </div>
          </section>
        )}

        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-sm font-medium text-gray-500 mb-4">时间分布</h2>
          <div className="flex flex-col items-center">
            <DonutChart
              data={chartData}
              centerText={formatMinutes(dailyStats?.totalMinutes || 0)}
              centerSubtext="今日总计"
              size={180}
            />
            <ChartLegend
              items={chartData.map(item => ({
                ...item,
                percentage: dailyStats?.totalMinutes
                  ? (item.value / dailyStats.totalMinutes) * 100
                  : 0,
              }))}
            />
          </div>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-sm font-medium text-gray-500 mb-4">今日时间线</h2>
          {sortedEntries.length === 0 ? (
            <p className="text-center text-gray-400 py-8">
              还没有记录，开始计时吧！
            </p>
          ) : (
            <div className="space-y-3">
              {sortedEntries.map(entry => {
                const activity = activityMap[entry.activityId] as typeof activities[0] | undefined;
                if (!activity) return null;

                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 py-2 border-l-2 pl-4"
                    style={{ borderColor: activity.color }}
                  >
                    <span className="text-xl">{activity.emoji}</span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {activity.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatTime(entry.startTime)} - {entry.endTime ? formatTime(entry.endTime) : '进行中'}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {formatMinutes(entry.duration)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
