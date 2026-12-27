'use client';

import { cn } from '@/lib/utils';

export function ReadinessRing({
  percent,
  size = 44,
  strokeWidth = 3,
  accentColor = '#FF5436',
  showLabel = true,
  className,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
  showLabel?: boolean;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const strokeColor = clamped === 100 ? '#10B981' : accentColor;

  return (
    <div
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      aria-label={`Launch readiness ${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--slate-line-strong)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      {showLabel ? (
        <span className="absolute font-mono text-[10px] font-semibold tabular-nums text-ink">
          {clamped}%
        </span>
      ) : null}
    </div>
  );
}
