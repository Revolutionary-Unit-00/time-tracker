import React from 'react';
import type { Activity } from '../../types';

interface ActivityGridProps {
  activities: Activity[];
  onSelect: (activity: Activity) => void;
  activeActivityIds: string[];
  compact?: boolean;
}

export const ActivityGrid: React.FC<ActivityGridProps> = ({
  activities,
  onSelect,
  activeActivityIds,
  compact = false,
}) => {
  const grouped = activities.reduce((acc, activity) => {
    const catId = activity.category.id;
    if (!acc[catId]) {
      acc[catId] = [];
    }
    acc[catId].push(activity);
    return acc;
  }, {} as Record<string, Activity[]>);

  if (compact) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {activities.slice(0, 8).map(activity => {
          const isActive = activeActivityIds.includes(activity.id);
          return (
            <button
              key={activity.id}
              onClick={() => onSelect(activity)}
              className={`
                flex flex-col items-center justify-center p-3 rounded-xl transition-all
                ${isActive
                  ? 'ring-2'
                  : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              style={{
                backgroundColor: isActive ? activity.color : undefined,
                borderColor: isActive ? activity.color : undefined,
              }}
            >
              <span className="text-xl mb-1">{activity.emoji}</span>
              <span className="text-xs text-gray-600 dark:text-gray-400 truncate w-full text-center">
                {activity.name}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([catId, catActivities]) => (
        <div key={catId}>
          <h4
            className="text-sm font-medium mb-2 px-1"
            style={{ color: catActivities[0]?.category.color }}
          >
            {catActivities[0]?.category.name}
          </h4>
          <div className="grid grid-cols-3 gap-2">
            {catActivities.map(activity => {
              const isActive = activeActivityIds.includes(activity.id);
              return (
                <button
                  key={activity.id}
                  onClick={() => onSelect(activity)}
                  className={`
                    flex flex-col items-center justify-center p-3 rounded-xl transition-all
                    ${isActive ? 'ring-2' : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'}
                  `}
                  style={{
                    backgroundColor: isActive ? activity.color : undefined,
                    borderColor: isActive ? activity.color : undefined,
                  }}
                >
                  <span className="text-2xl mb-1">{activity.emoji}</span>
                  <span
                    className={`text-sm truncate w-full text-center ${
                      isActive ? 'text-white' : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {activity.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
