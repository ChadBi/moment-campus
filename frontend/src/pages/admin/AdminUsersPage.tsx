import { useState } from 'react';

type UserRole = 'admin' | 'moderator' | 'user';
type AccountStatus = 'active' | 'suspended' | 'banned';

interface User {
  id: number;
  name: string;
  avatar: string;
  email: string;
  department: string;
  role: UserRole;
  status: AccountStatus;
  posts: number;
  joinedAt: string;
  lastActive: string;
  bio: string;
}

const roleConfig: Record<UserRole, { label: string; color: string }> = {
  admin: { label: '管理员', color: 'bg-[#2F7D5A] text-white' },
  moderator: { label: '版主', color: 'bg-blue-100 text-blue-700' },
  user: { label: '普通用户', color: 'bg-[#F7F8F5] text-[#66736C]' },
};

const statusConfig: Record<AccountStatus, { label: string; color: string; dotColor: string }> = {
  active: { label: '正常', color: 'bg-[#E8F3ED] text-[#2F7D5A]', dotColor: 'bg-[#2F7D5A]' },
  suspended: { label: '已冻结', color: 'bg-amber-100 text-amber-700', dotColor: 'bg-amber-400' },
  banned: { label: '已封禁', color: 'bg-red-100 text-red-600', dotColor: 'bg-red-400' },
};

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const users: User[] = [
    { id: 1, name: '林小晨', avatar: '林', email: 'linxc@campus.edu', department: '计算机学院', role: 'admin', status: 'active', posts: 56, joinedAt: '2025-09-01', lastActive: '5分钟前', bio: '校园平台管理员，热爱分享校园生活' },
    { id: 2, name: '张同学', avatar: '张', email: 'zhangtx@campus.edu', department: '经济学院', role: 'moderator', status: 'active', posts: 128, joinedAt: '2025-09-15', lastActive: '1小时前', bio: '美食版版主，带你吃遍校园' },
    { id: 3, name: '王小花', avatar: '王', email: 'wangxh@campus.edu', department: '外国语学院', role: 'user', status: 'active', posts: 34, joinedAt: '2025-10-01', lastActive: '3小时前', bio: '喜欢参加各种校园活动' },
    { id: 4, name: '李学长', avatar: '李', email: 'lixz@campus.edu', department: '机械工程学院', role: 'user', status: 'suspended', posts: 12, joinedAt: '2025-10-20', lastActive: '3天前', bio: '经常丢东西的迷糊学长' },
    { id: 5, name: '赵老师', avatar: '赵', email: 'zhaols@campus.edu', department: '教务处', role: 'moderator', status: 'active', posts: 89, joinedAt: '2025-08-20', lastActive: '30分钟前', bio: '教务处老师，发布校园服务信息' },
    { id: 6, name: '跑腿小王', avatar: '跑', email: 'paotui@campus.edu', department: '管理学院', role: 'user', status: 'banned', posts: 5, joinedAt: '2026-01-10', lastActive: '7天前', bio: '违规发布商业广告' },
    { id: 7, name: '学霸小李', avatar: '学', email: 'xuexbl@campus.edu', department: '数学学院', role: 'user', status: 'active', posts: 67, joinedAt: '2025-09-05', lastActive: '2小时前', bio: '分享学习方法和资源' },
    { id: 8, name: '街舞社', avatar: '街', email: 'jiewus@campus.edu', department: '艺术与传媒学院', role: 'user', status: 'active', posts: 23, joinedAt: '2025-11-01', lastActive: '1天前', bio: '街舞社官方账号' },
    { id: 9, name: '音乐社社长', avatar: '音', email: 'yinyues@campus.edu', department: '艺术与传媒学院', role: 'moderator', status: 'active', posts: 45, joinedAt: '2025-09-10', lastActive: '4小时前', bio: '活动版版主，组织校园音乐活动' },
  ];

  const filteredUsers = users.filter((user) => {
    const matchSearch = !searchQuery ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = roleFilter === 'all' || user.role === roleFilter;
    const matchStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const toggleUserStatus = (userId: number) => {
    // In a real app, this would call an API
    console.log('Toggle status for user:', userId);
  };

  return (
    <div className="space-y-5">
      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm p-5">
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#66736C]">🔍</span>
            <input
              type="text"
              placeholder="搜索用户名、邮箱或院系..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm placeholder:text-[#66736C]/60 focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
            className="px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30"
          >
            <option value="all">全部角色</option>
            <option value="admin">管理员</option>
            <option value="moderator">版主</option>
            <option value="user">普通用户</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
            className="px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30"
          >
            <option value="all">全部状态</option>
            <option value="active">正常</option>
            <option value="suspended">已冻结</option>
            <option value="banned">已封禁</option>
          </select>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-[#E8F3ED]">
          <span className="text-[#66736C] text-xs">
            共 <span className="text-[#17211C] font-medium">{filteredUsers.length}</span> 位用户
          </span>
          <span className="text-[#66736C] text-xs">
            管理员 <span className="text-[#2F7D5A] font-medium">{users.filter((u) => u.role === 'admin').length}</span>
          </span>
          <span className="text-[#66736C] text-xs">
            版主 <span className="text-blue-600 font-medium">{users.filter((u) => u.role === 'moderator').length}</span>
          </span>
          <span className="text-[#66736C] text-xs">
            封禁 <span className="text-red-500 font-medium">{users.filter((u) => u.status === 'banned').length}</span>
          </span>
        </div>
      </div>

      {/* User Cards Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm p-5 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
            onClick={() => setSelectedUser(user)}
          >
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="w-12 h-12 rounded-xl bg-[#E8F3ED] flex items-center justify-center text-[#2F7D5A] font-bold text-lg flex-shrink-0">
                {user.avatar}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-[#17211C] font-medium text-sm">{user.name}</h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${roleConfig[user.role].color}`}>
                    {roleConfig[user.role].label}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${statusConfig[user.status].color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[user.status].dotColor}`} />
                    {statusConfig[user.status].label}
                  </span>
                </div>
                <p className="text-[#66736C] text-xs">{user.email}</p>
                <p className="text-[#66736C] text-xs mt-0.5">{user.department}</p>
                <div className="flex items-center gap-4 mt-2.5">
                  <span className="text-[#66736C] text-xs">📝 {user.posts} 帖子</span>
                  <span className="text-[#66736C] text-xs">🕐 {user.lastActive}</span>
                </div>
              </div>

              {/* Status Toggle */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleUserStatus(user.id);
                }}
                className={`relative w-11 h-6 rounded-full transition-colors duration-300 flex-shrink-0 ${
                  user.status === 'active' ? 'bg-[#2F7D5A]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${
                    user.status === 'active' ? 'translate-x-5.5 left-0.5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8F3ED]">
              <div className="flex items-center justify-between">
                <h3 className="text-[#17211C] font-semibold text-base">用户详情</h3>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-8 h-8 rounded-lg hover:bg-[#F7F8F5] flex items-center justify-center text-[#66736C] transition-colors duration-200"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Profile */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#E8F3ED] flex items-center justify-center text-[#2F7D5A] font-bold text-2xl">
                  {selectedUser.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-[#17211C] font-semibold text-lg">{selectedUser.name}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${roleConfig[selectedUser.role].color}`}>
                      {roleConfig[selectedUser.role].label}
                    </span>
                  </div>
                  <p className="text-[#66736C] text-sm">{selectedUser.email}</p>
                </div>
              </div>

              {/* Bio */}
              <p className="text-[#66736C] text-sm">{selectedUser.bio}</p>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#F7F8F5]">
                  <p className="text-[#66736C] text-xs">院系</p>
                  <p className="text-[#17211C] text-sm font-medium mt-0.5">{selectedUser.department}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F8F5]">
                  <p className="text-[#66736C] text-xs">发帖数</p>
                  <p className="text-[#17211C] text-sm font-medium mt-0.5">{selectedUser.posts}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F8F5]">
                  <p className="text-[#66736C] text-xs">注册时间</p>
                  <p className="text-[#17211C] text-sm font-medium mt-0.5">{selectedUser.joinedAt}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F8F5]">
                  <p className="text-[#66736C] text-xs">最后活跃</p>
                  <p className="text-[#17211C] text-sm font-medium mt-0.5">{selectedUser.lastActive}</p>
                </div>
              </div>

              {/* Account Status */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-[#E8F3ED]">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${statusConfig[selectedUser.status].dotColor}`} />
                  <span className="text-[#17211C] text-sm">账号状态</span>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full ${statusConfig[selectedUser.status].color}`}>
                  {statusConfig[selectedUser.status].label}
                </span>
              </div>

              {/* Role Management */}
              <div>
                <p className="text-[#66736C] text-xs mb-2">角色管理</p>
                <div className="flex gap-2">
                  {(['user', 'moderator', 'admin'] as UserRole[]).map((role) => (
                    <button
                      key={role}
                      className={`px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                        selectedUser.role === role
                          ? roleConfig[role].color + ' shadow-sm'
                          : 'bg-[#F7F8F5] text-[#66736C] hover:bg-[#E8F3ED]'
                      }`}
                    >
                      {roleConfig[role].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#E8F3ED] flex gap-3 justify-end">
              {selectedUser.status === 'active' && (
                <>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors duration-200 shadow-sm"
                  >
                    冻结账号
                  </button>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="px-5 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors duration-200 shadow-sm"
                  >
                    封禁账号
                  </button>
                </>
              )}
              {selectedUser.status !== 'active' && (
                <button
                  onClick={() => setSelectedUser(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm"
                >
                  解除限制
                </button>
              )}
              <button
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2.5 rounded-xl bg-[#F7F8F5] text-[#66736C] text-sm font-medium hover:bg-[#E8F3ED] transition-colors duration-200"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
