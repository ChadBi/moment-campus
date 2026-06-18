import React from 'react';

type CardVariant = 'elevated' | 'outlined' | 'filled';

interface CardProps {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

const variantStyles: Record<CardVariant, string> = {
  elevated: 'bg-bg-surface shadow-sm hover:shadow-md transition-shadow',
  outlined: 'bg-bg-surface border border-border',
  filled: 'bg-gray-50',
};

const paddingStyles: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  variant = 'elevated',
  padding = 'md',
  className = '',
  children,
  onClick,
}) => {
  const baseStyles = 'rounded-lg';
  const variantStyle = variantStyles[variant];
  const paddingStyle = paddingStyles[padding];
  const clickable = onClick ? 'cursor-pointer' : '';

  return (
    <div
      className={`${baseStyles} ${variantStyle} ${paddingStyle} ${clickable} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
