import React from 'react';
import { motion } from 'framer-motion';
import type { ActiveTimer } from '../../types';
import { formatDuration } from '../../utils';

interface TimerCardProps {
  timer: ActiveTimer;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export const TimerCard: React.FC<TimerCardProps> = ({
  timer,
  onPause,
  onResume,
  onStop,
}) => {
  const progress = Math.min((timer.elapsed / 3600) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-lg border border-gray-100 dark:border-gray-700"
    >
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{timer.activity.emoji}</span>
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 dark:text-white">
            {timer.activity.name}
          </h3>
          <p className="text-sm text-gray-500">
            {timer.isPaused ? '已暂停' : '计时中'}
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-mono font-bold text-gray-900 dark:text-white">
            {formatDuration(timer.elapsed)}
          </span>
        </div>
      </div>

      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-3">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: timer.activity.color }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="flex gap-2">
        {timer.isPaused ? (
          <button
            onClick={onResume}
            className="flex-1 py-2 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
          >
            继续
          </button>
        ) : (
          <button
            onClick={onPause}
            className="flex-1 py-2 px-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
          >
            暂停
          </button>
        )}
        <button
          onClick={onStop}
          className="flex-1 py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
        >
          完成
        </button>
      </div>
    </motion.div>
  );
};
