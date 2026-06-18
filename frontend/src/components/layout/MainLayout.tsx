import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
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
  const location = useLocation();
  const contentRef = useRef<HTMLDivElement>(null);
  const [pageKey, setPageKey] = useState(location.pathname);

  // Smooth page transition on route change
  useEffect(() => {
    setPageKey(location.pathname);
    // Scroll to top on route change
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-bg-body relative">
      {/* Subtle background pattern - warm campus journal feel */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #2F7D5A 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <Header
        onMenuClick={() => setSidebarOpen(true)}
        user={user}
        notificationCount={notificationCount}
      />

      <div className="flex relative z-10">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          categories={categories}
        />

        <main className="flex-1 min-h-[calc(100vh-4rem)] pb-20 md:pb-8">
          <div
            ref={contentRef}
            className="max-w-5xl mx-auto px-4 sm:px-6 py-6"
          >
            {/* Page content with fade-slide transition */}
            <div
              key={pageKey}
              className="animate-fade-slide"
            >
              <Outlet />
            </div>
          </div>
        </main>
      </div>

      <MobileNav />
    </div>
  );
};
