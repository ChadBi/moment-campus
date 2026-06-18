import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, ChevronDown, User, Settings, LogOut, X } from 'lucide-react';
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
  const [scrolled, setScrolled] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bellAnimating, setBellAnimating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (notificationCount > 0) {
      setBellAnimating(true);
      const timer = setTimeout(() => setBellAnimating(false), 700);
      return () => clearTimeout(timer);
    }
  }, [notificationCount]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchFocused(false);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ease-out ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-warm border-b border-border/60'
          : 'bg-white/60 backdrop-blur-md border-b border-transparent'
      }`}
    >
      {/* Warm subtle top accent line */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-1.5 group shrink-0"
        >
          <span className="text-2xl font-bold tracking-tight transition-all duration-300 group-hover:tracking-wide">
            <span className="text-primary transition-colors duration-300 group-hover:text-primary/80">此刻</span>
            <span className="text-text-main transition-colors duration-300 group-hover:text-text-sub">校园</span>
          </span>
          <span className="text-[10px] text-primary/60 font-medium bg-primary-light/80 px-1.5 py-0.5 rounded-full transition-all duration-300 group-hover:bg-primary-light">
            Moment
          </span>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md justify-center">
          <form onSubmit={handleSearch} className="relative w-full">
            <div
              className={`flex items-center rounded-2xl border transition-all duration-300 ease-out ${
                searchFocused
                  ? 'border-primary/40 bg-white shadow-warm w-full pl-4 pr-2'
                  : 'border-border/60 bg-bg-body/80 pl-4 pr-4 hover:border-border hover:bg-bg-body'
              }`}
            >
              <Search
                size={16}
                className={`shrink-0 transition-colors duration-200 ${
                  searchFocused ? 'text-primary' : 'text-text-disabled'
                }`}
              />
              <input
                type="text"
                placeholder="搜索校园信息..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className={`flex-1 h-10 bg-transparent text-sm text-text-main placeholder:text-text-disabled focus:outline-none transition-all duration-300 ${
                  searchFocused ? 'pl-3 pr-2' : 'pl-3 pr-2'
                }`}
              />
              {searchFocused && searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1.5 rounded-full hover:bg-border/40 transition-colors"
                >
                  <X size={14} className="text-text-sub" />
                </button>
              )}
              {searchFocused && (
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-primary text-white text-xs font-medium rounded-xl hover:bg-primary/90 transition-all duration-200 active:scale-95"
                >
                  搜索
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {/* Notification Bell */}
              <Link
                to="/notifications"
                className="relative p-2.5 rounded-xl hover:bg-primary-light/50 transition-all duration-200 group"
              >
                <Bell
                  size={20}
                  className={`text-text-sub transition-colors duration-200 group-hover:text-primary ${
                    bellAnimating ? 'animate-bounce-bell' : ''
                  }`}
                />
                {notificationCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-error text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-scale-in shadow-sm">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </span>
                )}
              </Link>

              {/* User Menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-primary-light/50 transition-all duration-200 group"
                >
                  <Avatar
                    src={user.avatar_url}
                    fallback={user.nickname.charAt(0)}
                    size="sm"
                    className="ring-2 ring-primary-light transition-all duration-200 group-hover:ring-primary/30"
                  />
                  <span className="hidden lg:inline text-sm font-medium text-text-main transition-colors group-hover:text-primary">
                    {user.nickname}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`hidden lg:block text-text-disabled transition-transform duration-200 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white/95 backdrop-blur-xl rounded-2xl shadow-warm-lg border border-border/50 overflow-hidden animate-slide-down origin-top-right">
                    {/* User Info Header */}
                    <div className="px-4 py-3 bg-gradient-to-br from-primary-light/60 to-primary-light/20 border-b border-border/30">
                      <p className="text-sm font-semibold text-text-main">{user.nickname}</p>
                      <p className="text-xs text-text-sub mt-0.5">校园生活，此刻分享</p>
                    </div>

                    <div className="py-1.5">
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-sub hover:text-primary hover:bg-primary-light/30 transition-all duration-150"
                      >
                        <User size={16} />
                        <span>个人主页</span>
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-sub hover:text-primary hover:bg-primary-light/30 transition-all duration-150"
                      >
                        <Settings size={16} />
                        <span>设置</span>
                      </Link>
                      <div className="my-1.5 border-t border-border/40" />
                      <Link
                        to="/logout"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-error/80 hover:text-error hover:bg-error/5 transition-all duration-150"
                      >
                        <LogOut size={16} />
                        <span>退出登录</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-all duration-200 shadow-warm hover:shadow-warm-lg active:scale-[0.97]"
            >
              登录
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={onMenuClick}
            className="md:hidden p-2.5 rounded-xl hover:bg-primary-light/50 transition-all duration-200 active:scale-90"
            aria-label="菜单"
          >
            <Menu size={20} className="text-text-main" />
          </button>
        </div>
      </div>
    </header>
  );
};
