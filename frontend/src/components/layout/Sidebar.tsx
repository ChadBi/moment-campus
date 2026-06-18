import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Map, Search, User, Bell, X } from 'lucide-react';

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

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-bg-surface border-r border-border z-50 transform transition-transform duration-300 md:sticky md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-4 h-16 border-b border-border">
            <h2 className="font-semibold text-text-main">导航</h2>
            <button
              onClick={onClose}
              className="md:hidden p-1 rounded hover:bg-gray-100 transition-colors"
              aria-label="关闭"
            >
              <X size={20} className="text-text-sub" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={onClose}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-light text-primary'
                          : 'text-text-sub hover:bg-gray-100 hover:text-text-main'
                      }`}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Categories */}
            {categories.length > 0 && (
              <div className="mt-6 px-3">
                <h3 className="px-3 mb-2 text-xs font-semibold text-text-sub uppercase tracking-wider">
                  分类
                </h3>
                <ul className="space-y-1">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <Link
                        to={`/category/${category.id}`}
                        onClick={onClose}
                        className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-sub hover:bg-gray-100 hover:text-text-main transition-colors"
                      >
                        <span>{category.icon}</span>
                        <span>{category.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        </div>
      </aside>
    </>
  );
};
