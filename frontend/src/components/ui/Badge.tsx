import React from 'react';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';
type CategoryVariant = 'food' | 'event' | 'service' | 'study' | 'lostFound' | 'club';

interface BadgeProps {
  variant?: BadgeVariant;
  category?: CategoryVariant;
  children: React.ReactNode;
  className?: string;
  live?: boolean;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-text-sub shadow-sm',
  success: 'bg-primary-light text-primary shadow-sm',
  warning: 'bg-warning/10 text-warning shadow-sm',
  danger: 'bg-error/10 text-error shadow-sm',
  info: 'bg-info/10 text-info shadow-sm',
};

const categoryStyles: Record<CategoryVariant, string> = {
  food: 'bg-[#FDF2E9] text-category-food shadow-sm',
  event: 'bg-[#F5EEF8] text-category-event shadow-sm',
  service: 'bg-[#EBF5FB] text-category-service shadow-sm',
  study: 'bg-[#E8F8F5] text-category-study shadow-sm',
  lostFound: 'bg-[#FDEDEC] text-category-lostFound shadow-sm',
  club: 'bg-[#FEF5E7] text-category-club shadow-sm',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  category,
  children,
  className = '',
  live = false,
  dot = false,
}) => {
  const style = category ? categoryStyles[category] : variantStyles[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105 ${style} ${className}`}
    >
      {(dot || live) && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            live
              ? 'bg-current animate-pulse-dot'
              : 'bg-current'
          }`}
        />
      )}
      {children}
    </span>
  );
};
