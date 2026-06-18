import React from 'react';

/* ─── Bouncing Dots ─── */
interface BouncingDotsProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}

const dotSizeMap = { sm: 'w-1.5 h-1.5', md: 'w-2.5 h-2.5', lg: 'w-3.5 h-3.5' };

export const BouncingDots: React.FC<BouncingDotsProps> = ({ size = 'md', color = 'bg-primary' }) => (
  <div className="flex items-center gap-1.5">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className={`${dotSizeMap[size]} ${color} rounded-full animate-bounce-dot`}
        style={{ animationDelay: `${i * 0.16}s` }}
      />
    ))}
  </div>
);

/* ─── Spinning Circle ─── */
interface SpinningCircleProps {
  size?: 'sm' | 'md' | 'lg';
}

const spinnerSizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

export const SpinningCircle: React.FC<SpinningCircleProps> = ({ size = 'md' }) => (
  <svg
    className={`${spinnerSizeMap[size]} animate-spin-leaf text-primary`}
    viewBox="0 0 24 24"
    fill="none"
  >
    <path
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"
      className="opacity-20"
      fill="currentColor"
    />
    <path
      d="M12 2C6.48 2 2 6.48 2 12h2c0-4.42 3.58-8 8-8V2z"
      fill="currentColor"
    />
  </svg>
);

/* ─── Skeleton Shimmer ─── */
interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div
    className={`rounded-lg bg-gradient-to-r from-border/40 via-border/20 to-border/40 bg-[length:200%_100%] animate-shimmer ${className}`}
  />
);

/* ─── Progress Bar ─── */
interface ProgressBarProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

const progressSizeMap = { sm: 'h-1.5', md: 'h-2.5' };

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="w-full">
      <div className={`w-full ${progressSizeMap[size]} rounded-full bg-border/50 overflow-hidden`}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary via-primary/80 to-primary-light transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-text-sub mt-1 text-right">{Math.round(pct)}%</p>
      )}
    </div>
  );
};

/* ─── Full Loading ─── */
interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  text,
  fullScreen = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <SpinningCircle size={size} />
      {text && (
        <p className="text-sm text-text-sub animate-pulse">{text}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-bg-body/80 backdrop-blur-sm z-50 animate-fade-in">
        {content}
      </div>
    );
  }

  return content;
};
