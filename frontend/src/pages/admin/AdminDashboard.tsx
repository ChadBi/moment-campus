import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/admin', icon: '🏠', label: '仪表盘', end: true },
  { to: '/admin/review', icon: '📋', label: '内容审核', end: false },
  { to: '/admin/reports', icon: '🚨', label: '举报管理', end: false },
  { to: '/admin/users', icon: '👥', label: '用户管理', end: false },
  { to: '/admin/settings', icon: '⚙️', label: '系统设置', end: false },
];

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const stats = [
    { label: '总帖子数', value: '1,284', icon: '📝', trend: '+12%', trendUp: true },
    { label: '待审核', value: '23', icon: '⏳', trend: '+5', trendUp: false },
    { label: '活跃用户', value: '892', icon: '👤', trend: '+8%', trendUp: true },
    { label: '举报处理', value: '7', icon: '🚨', trend: '-3', trendUp: true },
  ];

  const recentActivity = [
    { id: 1, user: '林小晨', action: '发布了新帖子', target: '食堂二楼新开奶茶店', time: '3分钟前', category: 'cat-food' },
    { id: 2, user: '张同学', action: '提交了举报', target: '违规广告内容', time: '15分钟前', category: 'cat-event' },
    { id: 3, user: '王小花', action: '更新了帖子', target: '英语角活动通知', time: '1小时前', category: 'cat-club' },
    { id: 4, user: '李学长', action: '发布了寻物启事', target: '丢失校园卡', time: '2小时前', category: 'cat-lostFound' },
    { id: 5, user: '赵老师', action: '通过了审核', target: '图书馆开放时间调整', time: '3小时前', category: 'cat-service' },
  ];

  return (
    <div className="flex h-screen bg-[#F7F8F5] overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-white border-r border-[#E8F3ED] flex flex-col transition-all duration-300 ease-in-out shadow-sm`}
      >
        {/* Logo Area */}
        <div className="p-5 border-b border-[#E8F3ED]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2F7D5A] flex items-center justify-center text-white text-lg shadow-md">
              🌿
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <h1 className="text-[#17211C] font-bold text-base leading-tight whitespace-nowrap">
                  此刻校园
                </h1>
                <p className="text-[#66736C] text-xs whitespace-nowrap">管理后台</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#E8F3ED] text-[#2F7D5A] shadow-sm'
                    : 'text-[#66736C] hover:bg-[#F7F8F5] hover:text-[#17211C]'
                }`
              }
            >
              <span className="text-lg flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Toggle */}
        <div className="p-3 border-t border-[#E8F3ED]">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[#66736C] hover:bg-[#F7F8F5] hover:text-[#17211C] transition-all duration-200 text-sm"
          >
            <span className="text-base">{sidebarOpen ? '◀' : '▶'}</span>
            {sidebarOpen && <span>收起侧栏</span>}
          </button>
        </div>

        {/* Admin Profile */}
        <div className="p-4 border-t border-[#E8F3ED]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#E8F3ED] flex items-center justify-center text-[#2F7D5A] font-bold text-sm">
              管
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-[#17211C] text-sm font-medium whitespace-nowrap">管理员</p>
                <p className="text-[#66736C] text-xs whitespace-nowrap">超级管理员</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-[#E8F3ED] flex items-center justify-between px-6 shadow-sm">
          <div>
            <h2 className="text-[#17211C] font-semibold text-lg">
              {navItems.find((n) => {
                if (n.end) return location.pathname === n.to;
                return location.pathname.startsWith(n.to);
              })?.label ?? '管理后台'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-xl hover:bg-[#F7F8F5] transition-colors duration-200">
              <span className="text-lg">🔔</span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse" />
            </button>
            <div className="w-px h-6 bg-[#E8F3ED]" />
            <span className="text-[#66736C] text-sm">2026年6月18日</span>
          </div>
        </header>

        {/* Stats Overview */}
        <div className="px-6 pt-6">
          <div className="grid grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 border border-[#E8F3ED] shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[#66736C] text-sm">{stat.label}</p>
                    <p className="text-[#17211C] text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <div className="mt-3 flex items-center gap-1">
                  <span
                    className={`text-xs font-medium ${
                      stat.trendUp ? 'text-[#2F7D5A]' : 'text-amber-500'
                    }`}
                  >
                    {stat.trend}
                  </span>
                  <span className="text-[#66736C] text-xs">较昨日</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-6 pt-5">
          <div className="flex gap-3">
            {[
              { label: '审核帖子', icon: '✅', color: 'bg-[#2F7D5A] text-white' },
              { label: '处理举报', icon: '🚨', color: 'bg-amber-500 text-white' },
              { label: '发布公告', icon: '📢', color: 'bg-[#66736C] text-white' },
              { label: '导出数据', icon: '📊', color: 'bg-white text-[#2F7D5A] border border-[#E8F3ED]' },
            ].map((action) => (
              <button
                key={action.label}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 ${action.color}`}
              >
                <span>{action.icon}</span>
                {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden px-6 pt-5 pb-6 gap-5">
          {/* Nested Route Outlet */}
          <div className="flex-1 overflow-y-auto">
            <Outlet />
          </div>

          {/* Recent Activity Sidebar */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm h-full flex flex-col">
              <div className="p-5 border-b border-[#E8F3ED]">
                <h3 className="text-[#17211C] font-semibold text-base">最近动态</h3>
                <p className="text-[#66736C] text-xs mt-1">实时活动记录</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {recentActivity.map((activity, idx) => (
                  <div
                    key={activity.id}
                    className="p-3 rounded-xl bg-[#F7F8F5] hover:bg-[#E8F3ED] transition-colors duration-200"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-xs flex-shrink-0 shadow-sm">
                        {activity.user[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[#17211C] text-sm">
                          <span className="font-medium">{activity.user}</span>
                          <span className="text-[#66736C]"> {activity.action}</span>
                        </p>
                        <p className="text-[#2F7D5A] text-xs mt-0.5 truncate">{activity.target}</p>
                        <p className="text-[#66736C] text-xs mt-1 opacity-60">{activity.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
