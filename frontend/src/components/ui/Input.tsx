import React, { useState, useId } from 'react';
import { AlertCircle } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  onFocus,
  onBlur,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const inputId = id || useId();

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    onBlur?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(e.target.value.length > 0);
    props.onChange?.(e);
  };

  const showFloatingLabel = focused || hasValue || props.value || props.defaultValue;

  return (
    <div className={`w-full ${error ? 'animate-shake' : ''}`}>
      <div className="relative">
        {icon && (
          <div
            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-all duration-200 ${
              focused ? 'text-primary scale-110' : 'text-text-disabled'
            }`}
          >
            {icon}
          </div>
        )}

        {label && (
          <label
            htmlFor={inputId}
            className={`absolute left-3 transition-all duration-200 pointer-events-none z-10 ${
              icon ? 'left-10' : 'left-3'
            } ${
              showFloatingLabel
                ? '-top-2.5 text-xs bg-bg-surface px-1 text-primary font-medium'
                : 'top-1/2 -translate-y-1/2 text-sm text-text-disabled'
            }`}
          >
            {label}
            {props.required && <span className="text-error ml-0.5">*</span>}
          </label>
        )}

        <input
          id={inputId}
          className={`w-full h-11 px-3 ${icon ? 'pl-10' : ''} bg-bg-surface border rounded-xl text-sm text-text-main placeholder:text-transparent transition-all duration-200 focus:outline-none focus:ring-2 ${
            error
              ? 'border-error focus:border-error focus:ring-error/20'
              : 'border-border focus:border-primary focus:ring-primary/20'
          } ${showFloatingLabel ? 'pt-3 pb-1' : ''} ${className}`}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder={label || props.placeholder}
          {...props}
        />
      </div>

      {error && (
        <div className="flex items-center gap-1 mt-1.5 text-error text-xs animate-float-up">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
