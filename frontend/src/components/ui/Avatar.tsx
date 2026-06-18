import React from 'react';

type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  status?: AvatarStatus;
}

const sizeStyles: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const statusColors: Record<AvatarStatus, string> = {
  online: 'bg-green-400',
  offline: 'bg-gray-300',
  busy: 'bg-error',
  away: 'bg-warning',
};

const statusSizeStyles: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-2 h-2 border',
  md: 'w-2.5 h-2.5 border-2',
  lg: 'w-3 h-3 border-2',
  xl: 'w-3.5 h-3.5 border-2',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  fallback,
  size = 'md',
  className = '',
  status,
}) => {
  const [hasError, setHasError] = React.useState(false);

  const statusDot = status ? (
    <span
      className={`absolute -bottom-0.5 -right-0.5 rounded-full border-bg-surface ${statusColors[status]} ${statusSizeStyles[size]} ${
        status === 'online' ? 'animate-status-pulse' : ''
      }`}
    />
  ) : null;

  if (src && !hasError) {
    return (
      <div className="relative inline-flex">
        <img
          src={src}
          alt={alt}
          className={`rounded-full object-cover ring-2 ring-transparent hover:ring-primary/30 transition-all duration-200 hover:scale-105 focus:ring-primary/50 ${sizeStyles[size]} ${className}`}
          onError={() => setHasError(true)}
        />
        {statusDot}
      </div>
    );
  }

  return (
    <div className="relative inline-flex">
      <div
        className={`rounded-full bg-gradient-to-br from-primary-light to-primary/20 text-primary flex items-center justify-center font-medium ring-2 ring-transparent hover:ring-primary/30 transition-all duration-200 hover:scale-105 ${sizeStyles[size]} ${className}`}
      >
        {fallback || alt?.charAt(0)?.toUpperCase() || '?'}
      </div>
      {statusDot}
    </div>
  );
};
