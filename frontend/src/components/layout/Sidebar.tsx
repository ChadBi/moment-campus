import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Map, Search, User, Bell, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  categories?: Array<{
    id: number;
    name: string;
    icon: string;
  }>;
}

const navItems = [
  { path: '/', label: '首页', icon: Home },
  { path: '/map', label: '地图', icon: Map },
  { path: '/search', label: '搜索', icon: Search },
  { path: '/notifications', label: '通知', icon: Bell },
  { path: '/profile', label: '我的', icon: User },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  categories = [],
}) => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-50 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:z-10
          bg-white/90 backdrop-blur-xl border-r border-border/40
          transition-all duration-300 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${collapsed ? 'w-[72px]' : 'w-64'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Mobile Header */}
          <div className="flex md:hidden items-center justify-between px-4 h-16 border-b border-border/30">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">此刻</span>
              <span className="text-lg font-bold text-text-main">校园</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-primary-light/50 transition-all duration-200 active:scale-90"
              aria-label="关闭"
            >
              <X size={18} className="text-text-sub" />
            </button>
          </div>

          {/* Desktop Collapse Toggle */}
          <div className="hidden md:flex items-center justify-end px-3 h-12 border-b border-border/20">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg hover:bg-primary-light/50 text-text-disabled hover:text-primary transition-all duration-200 active:scale-90"
              aria-label={collapsed ? '展开' : '收起'}
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-3">
            <ul className="space-y-1 px-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path ||
                  (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={onClose}
                      className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                        isActive
                          ? 'text-primary bg-primary-light/60'
                          : 'text-text-sub hover:bg-primary-light/30 hover:text-text-main'
                      } ${collapsed ? 'justify-center px-0' : ''}`}
                    >
                      {/* Active left indicator */}
                      <span
                        className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full bg-primary transition-all duration-300 ${
                          isActive ? 'h-5 opacity-100' : 'h-0 opacity-0'
                        }`}
                      />

                      <Icon
                        size={20}
                        className={`shrink-0 transition-all duration-200 ${
                          isActive ? 'text-primary' : 'text-text-sub group-hover:text-text-main'
                        }`}
                      />

                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}

                      {/* Tooltip for collapsed state */}
                      {collapsed && (
                        <span className="absolute left-full ml-3 px-2.5 py-1 bg-text-main text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-lg z-50">
                          {item.label}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Categories */}
            {categories.length > 0 && (
              <div className="mt-4 px-3">
                {!collapsed && (
                  <h3 className="px-3 mb-2 text-[11px] font-semibold text-text-disabled uppercase tracking-widest">
                    分类
                  </h3>
                )}
                <ul className="space-y-1">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <Link
                        to={`/category/${category.id}`}
                        onClick={onClose}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-text-sub hover:bg-primary-light/30 hover:text-text-main transition-all duration-200 group ${
                          collapsed ? 'justify-center px-0' : ''
                        }`}
                      >
                        <span className="text-base shrink-0">{category.icon}</span>
                        {!collapsed && <span className="truncate">{category.name}</span>}
                        {collapsed && (
                          <span className="absolute left-full ml-3 px-2.5 py-1 bg-text-main text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-lg z-50">
                            {category.name}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>

          {/* User Info Section */}
          <div className={`border-t border-border/30 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
            <Link
              to="/profile"
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary-light/30 transition-all duration-200 group ${
                collapsed ? 'justify-center px-0' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white text-sm font-semibold shadow-warm shrink-0">
                我
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-main truncate group-hover:text-primary transition-colors">
                    我的校园
                  </p>
                  <p className="text-[11px] text-text-disabled truncate">
                    查看个人主页
                  </p>
                </div>
              )}
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};
