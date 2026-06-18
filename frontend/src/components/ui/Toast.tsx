import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose: () => void;
}

const iconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={20} className="text-primary" />,
  error: <AlertCircle size={20} className="text-error" />,
  warning: <AlertTriangle size={20} className="text-warning" />,
  info: <Info size={20} className="text-info" />,
};

const bgMap: Record<ToastType, string> = {
  success: 'bg-primary-light/90 border-primary/20',
  error: 'bg-error/10 border-error/20',
  warning: 'bg-warning/10 border-warning/20',
  info: 'bg-info/10 border-info/20',
};

const progressColorMap: Record<ToastType, string> = {
  success: 'bg-primary',
  error: 'bg-error',
  warning: 'bg-warning',
  info: 'bg-info',
};

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  duration = 3000,
  onClose,
}) => {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const dismissTimer = setTimeout(() => {
      setLeaving(true);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(dismissTimer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-warm-lg max-w-md backdrop-blur-sm transition-all duration-300 ${
        leaving ? 'opacity-0 translate-x-4 scale-95' : 'opacity-100 translate-x-0 scale-100 animate-slide-in-right'
      } ${bgMap[type]}`}
    >
      <span className="animate-icon-bounce">{iconMap[type]}</span>
      <p className="text-sm text-text-main flex-1">{message}</p>
      <button
        onClick={() => {
          setLeaving(true);
          setTimeout(onClose, 300);
        }}
        className="p-1 rounded-lg hover:bg-black/5 transition-all duration-200 active:scale-90"
        aria-label="关闭"
      >
        <X size={16} className="text-text-sub" />
      </button>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl overflow-hidden">
        <div
          className={`h-full ${progressColorMap[type]} animate-progress-shrink`}
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>
    </div>
  );
};
