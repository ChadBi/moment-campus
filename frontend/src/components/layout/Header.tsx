import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Bell, Menu } from 'lucide-react';
import { Avatar } from '../ui';

interface HeaderProps {
  onMenuClick?: () => void;
  user?: {
    nickname: string;
    avatar_url?: string;
  } | null;
  notificationCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  onMenuClick,
  user,
  notificationCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-bg-surface border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-semibold text-lg text-text-main">
          <span className="text-primary">此刻</span>
          <span>校园</span>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-sub" />
            <input
              type="text"
              placeholder="搜索信息..."
              className="w-full h-10 pl-10 pr-4 bg-bg-body border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Notification */}
              <Link
                to="/notifications"
                className="relative p-2 rounded-md hover:bg-gray-100 transition-colors"
              >
                <Bell size={20} className="text-text-sub" />
                {notificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-error text-white text-xs rounded-full flex items-center justify-center">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </span>
                )}
              </Link>

              {/* User Menu */}
              <Link to="/profile" className="flex items-center gap-2">
                <Avatar
                  src={user.avatar_url}
                  fallback={user.nickname.charAt(0)}
                  size="sm"
                />
                <span className="hidden md:inline text-sm font-medium text-text-main">
                  {user.nickname}
                </span>
              </Link>
            </>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              登录
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="菜单"
          >
            <Menu size={20} className="text-text-main" />
          </button>
        </div>
      </div>
    </header>
  );
};
