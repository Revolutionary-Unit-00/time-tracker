import React from 'react';

interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  centerText?: string;
  centerSubtext?: string;
  size?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  centerText,
  centerSubtext,
  size = 200,
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let currentAngle = -90; // Start from top

  const getArcForItem = (value: number) => {
    if (total === 0) return { dashArray: `0 ${circumference}`, rotation: 0 };
    const percentage = value / total;
    const arcLength = circumference * percentage;
    const gapLength = circumference - arcLength;
    return {
      dashArray: `${arcLength} ${gapLength}`,
      rotation: currentAngle,
    };
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-0">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200 dark:text-gray-700"
        />

        {/* Data arcs */}
        {data.map((item, index) => {
          const { dashArray, rotation } = getArcForItem(item.value);
          currentAngle += (item.value / total) * 360;
          return (
            <circle
              key={index}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinecap="round"
              transform={`rotate(${rotation} ${center} ${center})`}
              style={{ transition: 'all 0.3s ease' }}
            />
          );
        })}
      </svg>

      {/* Center text */}
      {(centerText || centerSubtext) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {centerText && (
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {centerText}
            </span>
          )}
          {centerSubtext && (
            <span className="text-sm text-gray-500">{centerSubtext}</span>
          )}
        </div>
      )}
    </div>
  );
};

interface LegendProps {
  items: { name: string; value: number; percentage: number; color: string }[];
}

export const ChartLegend: React.FC<LegendProps> = ({ items }) => {
  return (
    <div className="flex flex-wrap gap-3 mt-4 justify-center">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {item.name} {item.percentage.toFixed(0)}%
          </span>
        </div>
      ))}
    </div>
  );
};
