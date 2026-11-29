import React from 'react';

interface ProgressBarProps {
  value: number;
  planned?: number;
  delayed?: boolean;
  compact?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  planned,
  delayed = false,
  compact = false,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const barColor =
    clamped === 100
      ? 'bg-emerald-600'
      : delayed
        ? 'bg-red-600'
        : 'bg-[#1D4E89] dark:bg-blue-500';

  return (
    <div className="flex items-center gap-2.5 w-full min-w-[90px]">
      <div
        className={`relative flex-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ${
          compact ? 'h-1.5' : 'h-2'
        }`}
      >
        {planned !== undefined && (
          <div
            className="absolute inset-y-0 start-0 bg-slate-300/70 dark:bg-slate-600/60 rounded-full"
            style={{ width: `${Math.max(0, Math.min(100, planned))}%` }}
            title={`Planned: ${planned}%`}
          />
        )}
        <div
          className={`relative h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums w-9 text-end shrink-0">
        {clamped}%
      </span>
    </div>
  );
};
