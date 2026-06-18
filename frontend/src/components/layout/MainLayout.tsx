import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';

interface MainLayoutProps {
  user?: {
    nickname: string;
    avatar_url?: string;
  } | null;
  notificationCount?: number;
  categories?: Array<{
    id: number;
    name: string;
    icon: string;
  }>;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  user,
  notificationCount = 0,
  categories = [],
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-body">
      <Header
        onMenuClick={() => setSidebarOpen(true)}
        user={user}
        notificationCount={notificationCount}
      />

      <div className="flex">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          categories={categories}
        />

        <main className="flex-1 min-h-[calc(100vh-4rem)] pb-16 md:pb-0">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNav />
    </div>
  );
};
