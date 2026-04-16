import React, { useState } from 'react';
import { useTimer } from '../context/TimerContext';
import { useActivities } from '../context/ActivitiesContext';
import { ActivityGrid } from '../components/timer/ActivityGrid';
import { TimerCard } from '../components/timer/TimerCard';
import type { Activity } from '../types';

export const TimerPage: React.FC = () => {
  const { activeTimers, startTimer, pauseTimer, resumeTimer, stopTimer } = useTimer();
  const { activities, addNewActivity } = useActivities();
  const [showNewActivity, setShowNewActivity] = useState(false);
  const [newActivityName, setNewActivityName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('📝');

  const activeIds = activeTimers.map(t => t.activityId);

  const handleSelectActivity = (activity: Activity) => {
    startTimer(activity);
  };

  const handleCreateActivity = () => {
    if (!newActivityName.trim()) return;

    const category = activities[0]?.category || { id: 'other', name: '其他', color: '#6B7280' };

    addNewActivity({
      name: newActivityName.trim(),
      emoji: selectedEmoji,
      color: category.color,
      category,
      isDefault: false,
      isArchived: false,
    });

    setNewActivityName('');
    setShowNewActivity(false);
  };

  const emojis = ['📝', '💡', '🎯', '📞', '🎨', '🎵', '📸', '🌟', '💪', '🧠', '❤️', '🌿'];

  return (
    <div className="flex-1 overflow-auto pb-20">
      <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 z-10">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          快速计时
        </h1>
        <p className="text-sm text-gray-500">
          点击活动开始计时，支持多任务并行
        </p>
      </div>

      <div className="p-4 space-y-6">
        {activeTimers.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-gray-500 mb-3">
              当前计时 ({activeTimers.length})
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

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500">选择活动</h2>
            <button
              onClick={() => setShowNewActivity(true)}
              className="text-sm text-blue-500 hover:text-blue-600 font-medium"
            >
              + 新建活动
            </button>
          </div>

          {showNewActivity ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="font-medium text-gray-900 dark:text-white mb-4">创建新活动</h3>

              <div className="mb-4">
                <label className="block text-sm text-gray-500 mb-2">选择图标</label>
                <div className="flex flex-wrap gap-2">
                  {emojis.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => setSelectedEmoji(emoji)}
                      className={`w-10 h-10 text-xl rounded-lg flex items-center justify-center ${
                        selectedEmoji === emoji
                          ? 'bg-blue-100 dark:bg-blue-900 ring-2 ring-blue-500'
                          : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm text-gray-500 mb-2">活动名称</label>
                <input
                  type="text"
                  value={newActivityName}
                  onChange={e => setNewActivityName(e.target.value)}
                  placeholder="输入活动名称"
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowNewActivity(false)}
                  className="flex-1 py-2 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateActivity}
                  disabled={!newActivityName.trim()}
                  className="flex-1 py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                >
                  创建并开始计时
                </button>
              </div>
            </div>
          ) : (
            <ActivityGrid
              activities={activities}
              onSelect={handleSelectActivity}
              activeActivityIds={activeIds}
            />
          )}
        </section>
      </div>
    </div>
  );
};
