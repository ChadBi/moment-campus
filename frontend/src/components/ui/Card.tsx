import React from 'react';

type CardVariant = 'default' | 'featured' | 'compact';

interface CardProps {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    'bg-bg-surface border border-border/60 shadow-warm hover:-translate-y-1 hover:shadow-warm-lg hover:border-primary/20',
  featured:
    'bg-bg-surface border-2 border-primary/20 shadow-warm-lg hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40',
  compact:
    'bg-bg-surface border border-border/40 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-border',
};

const paddingStyles: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  onClick,
}) => {
  const baseStyles = 'rounded-xl transition-all duration-300 ease-out animate-fade-in';
  const variantStyle = variantStyles[variant];
  const paddingStyle = paddingStyles[padding];
  const clickable = onClick ? 'cursor-pointer active:scale-[0.99]' : '';

  return (
    <div
      className={`${baseStyles} ${variantStyle} ${paddingStyle} ${clickable} ${className}`}
      onClick={onClick}
    >
      <div className="animate-float-up">{children}</div>
    </div>
  );
};
