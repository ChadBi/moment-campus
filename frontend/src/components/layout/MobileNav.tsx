import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Map, PlusCircle, Bell, User } from 'lucide-react';

const navItems = [
  { path: '/', label: '首页', icon: Home },
  { path: '/map', label: '地图', icon: Map },
  { path: '/publish', label: '发布', icon: PlusCircle, isCenter: true },
  { path: '/notifications', label: '通知', icon: Bell },
  { path: '/profile', label: '我的', icon: User },
];

export const MobileNav: React.FC = () => {
  const location = useLocation();
  const [tapFeedback, setTapFeedback] = useState<number | null>(null);

  const handleTap = (index: number) => {
    setTapFeedback(index);
    setTimeout(() => setTapFeedback(null), 150);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
      {/* Glassmorphism background */}
      <div className="bg-white/75 backdrop-blur-2xl border-t border-border/40">
        {/* Subtle warm gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-light/10 to-transparent pointer-events-none" />

        <div className="relative flex items-end justify-around h-16 pb-[env(safe-area-inset-bottom)]">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            // Center publish button
            if (item.isCenter) {
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => handleTap(index)}
                  className="relative flex flex-col items-center justify-center -mt-5"
                >
                  {/* Pulse ring behind button */}
                  <span className="absolute w-14 h-14 rounded-2xl bg-primary/20 animate-pulse-ring" />

                  {/* Main button */}
                  <span className="relative w-14 h-14 bg-gradient-to-br from-primary to-primary/85 rounded-2xl flex items-center justify-center shadow-warm-lg transition-all duration-200 active:scale-90 active:shadow-warm">
                    <Icon size={24} className="text-white" strokeWidth={2.2} />
                  </span>

                  <span className="mt-1 text-[10px] font-semibold text-primary">
                    {item.label}
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => handleTap(index)}
                className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-all duration-200 ${
                  tapFeedback === index ? 'scale-90' : ''
                }`}
              >
                {/* Active indicator dot */}
                <span
                  className={`absolute top-1.5 w-1 h-1 rounded-full bg-primary transition-all duration-300 ${
                    isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
                  }`}
                />

                <Icon
                  size={22}
                  className={`transition-all duration-200 ${
                    isActive
                      ? 'text-primary'
                      : 'text-text-disabled'
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />

                <span
                  className={`text-[10px] font-medium transition-all duration-200 ${
                    isActive ? 'text-primary' : 'text-text-disabled'
                  }`}
                >
                  {item.label}
                </span>

                {/* Active background glow */}
                <span
                  className={`absolute inset-0 rounded-2xl bg-primary-light/0 transition-all duration-300 ${
                    isActive ? 'bg-primary-light/40' : ''
                  }`}
                  style={{ margin: '4px 8px' }}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
