import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-primary to-primary/90 text-white shadow-warm hover:shadow-warm-lg hover:from-primary/95 hover:to-primary/85',
  secondary:
    'bg-primary-light text-primary border border-primary/10 hover:bg-primary-light/80 hover:border-primary/20',
  text:
    'text-primary hover:bg-primary-light/50 active:bg-primary-light/70',
  danger:
    'bg-gradient-to-r from-error to-error/90 text-white shadow-sm hover:shadow-md hover:from-error/95 hover:to-error/85',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-sm gap-1.5 rounded-lg',
  md: 'h-10 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30 active:scale-95 hover:scale-[1.02]';
  const variantStyle = variantStyles[variant];
  const sizeStyle = sizeStyles[size];
  const disabledStyle = disabled || loading ? 'opacity-50 cursor-not-allowed hover:scale-100 active:scale-100' : '';

  return (
    <button
      className={`${baseStyles} ${variantStyle} ${sizeStyle} ${disabledStyle} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg
          className="animate-spin"
          width={size === 'sm' ? 14 : size === 'md' ? 16 : 20}
          height={size === 'sm' ? 14 : size === 'md' ? 16 : 20}
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : icon ? (
        <span className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110">{icon}</span>
      ) : null}
      <span className="transition-transform duration-200">{children}</span>
    </button>
  );
};
