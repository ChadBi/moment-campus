import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { usersApi } from '../services/users';
import { postsApi } from '../services/posts';
import type { User as UserType, Post } from '../types';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { Toast } from '../components/ui/Toast';
import { Modal } from '../components/ui/Modal';
import {
  Edit3, LogOut, FileText, LogIn, UserCircle,
  Heart, MessageCircle, Settings, Award, Camera,
  Star, Eye, Clock,
  CheckCircle2, XCircle,
  Sun, Bell, Lock
} from 'lucide-react';

type ProfileTab = 'posts' | 'favorites' | 'comments' | 'settings';

const tabConfig: { key: ProfileTab; label: string; icon: React.ElementType }[] = [
  { key: 'posts', label: '我的帖子', icon: FileText },
  { key: 'favorites', label: '我的收藏', icon: Heart },
  { key: 'comments', label: '我的评论', icon: MessageCircle },
  { key: 'settings', label: '设置', icon: Settings },
];

const achievements = [
  { icon: '🌱', name: '校园新人', desc: '完成注册', unlocked: true },
  { icon: '✍️', name: '初来乍到', desc: '发布第一篇帖子', unlocked: true },
  { icon: '🔥', name: '人气之星', desc: '单篇帖子获赞10+', unlocked: false },
  { icon: '📚', name: '学霸笔记', desc: '发布5篇学习类帖子', unlocked: false },
  { icon: '🤝', name: '热心助人', desc: '帮助10位同学', unlocked: false },
  { icon: '🏆', name: '校园达人', desc: '累计获赞100+', unlocked: false },
];

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'danger'; icon: React.ElementType }> = {
  published: { label: '已发布', variant: 'success', icon: CheckCircle2 },
  pending: { label: '审核中', variant: 'warning', icon: Clock },
  rejected: { label: '未通过', variant: 'danger', icon: XCircle },
};

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuthStore();
  const [userInfo, setUserInfo] = useState<UserType | null>(null);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ nickname: '', bio: '' });
  const [settingsState, setSettingsState] = useState({
    darkMode: false,
    notifications: true,
    soundEnabled: true,
    publicProfile: true,
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    loadUserInfo();
    loadMyPosts();
  }, [isAuthenticated]);

  // Not logged in
  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text-main">我的</h1>
        </div>
        <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-primary-light rounded-full flex items-center justify-center">
            <UserCircle size={40} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-text-main mb-2">登录后查看个人信息</h3>
          <p className="text-sm text-text-sub mb-6">记录你的校园生活点滴</p>
          <Button
            variant="primary"
            icon={<LogIn size={16} />}
            onClick={() => navigate('/login')}
          >
            去登录
          </Button>
        </div>
      </div>
    );
  }

  const loadUserInfo = async () => {
    try {
      const response = await usersApi.getCurrentUser();
      setUserInfo(response.data);
      setEditForm({ nickname: response.data.nickname || '', bio: response.data.bio || '' });
    } catch (error) {
      console.error('加载用户信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyPosts = async () => {
    try {
      const response = await postsApi.getMyPosts();
      setMyPosts(response.items as Post[]);
    } catch (error) {
      console.error('加载我的帖子失败:', error);
    }
  };

  const handleLogout = () => {
    logout();
    setToast({ message: '已退出登录', type: 'success' });
    setTimeout(() => navigate('/login'), 1000);
  };

  const handleSaveProfile = async () => {
    try {
      await usersApi.updateUser(editForm);
      setUserInfo(prev => prev ? { ...prev, ...editForm } : prev);
      setEditModalOpen(false);
      setToast({ message: '资料已更新', type: 'success' });
    } catch {
      setToast({ message: '更新失败', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <Loading text="加载中..." />
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 text-center text-text-sub">
        <p>用户信息加载失败</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      {/* ─── Profile Header ─── */}
      <div className="relative bg-bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden mb-6">
        {/* Cover Image */}
        <div className="h-32 bg-gradient-to-r from-primary/20 via-primary-light to-cat-activity-light relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-primary/30 animate-float"
                style={{
                  width: `${20 + i * 12}px`,
                  height: `${20 + i * 12}px`,
                  left: `${10 + i * 18}%`,
                  top: `${20 + (i % 3) * 20}%`,
                  animationDelay: `${i * 0.5}s`,
                }}
              />
            ))}
          </div>
          {/* Decorative leaf shapes */}
          <svg className="absolute right-4 bottom-0 opacity-10" width="80" height="60" viewBox="0 0 80 60">
            <path d="M40 0 Q60 20 40 60 Q20 20 40 0" fill="currentColor" className="text-primary" />
          </svg>
          <svg className="absolute right-20 bottom-2 opacity-8" width="50" height="40" viewBox="0 0 50 40">
            <path d="M25 0 Q40 15 25 40 Q10 15 25 0" fill="currentColor" className="text-primary" />
          </svg>
        </div>

        {/* Avatar & Info */}
        <div className="px-6 pb-5">
          <div className="flex items-end gap-4 -mt-10 mb-4">
            <div className="relative">
              <Avatar
                src={userInfo.avatar_url}
                fallback={userInfo.nickname?.[0] || '?'}
                size="xl"
                className="ring-4 ring-bg-surface shadow-warm-lg"
              />
              <button
                onClick={() => setEditModalOpen(true)}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-warm hover:scale-110 transition-transform"
              >
                <Camera size={14} className="text-white" />
              </button>
            </div>
            <div className="flex-1 pb-1">
              <h1 className="text-xl font-bold text-text-main">{userInfo.nickname}</h1>
              <p className="text-text-sub text-sm">{userInfo.email}</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditModalOpen(true)}
              icon={<Edit3 size={14} />}
            >
              编辑
            </Button>
          </div>

          {userInfo.bio && (
            <p className="text-sm text-text-sub mb-4 leading-relaxed">{userInfo.bio}</p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: '帖子', value: myPosts.length, icon: FileText, color: 'text-primary' },
              { label: '获赞', value: 0, icon: Heart, color: 'text-cat-event' },
              { label: '收藏', value: 0, icon: Star, color: 'text-cat-market' },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-3 bg-bg-body rounded-xl">
                <stat.icon size={18} className={`mx-auto mb-1 ${stat.color}`} />
                <div className="text-xl font-bold text-text-main">{stat.value}</div>
                <div className="text-xs text-text-muted">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Achievement Badges ─── */}
      <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-text-main flex items-center gap-2">
            <Award size={18} className="text-cat-market" />
            成就徽章
          </h2>
          <span className="text-xs text-text-muted">
            {achievements.filter(a => a.unlocked).length}/{achievements.length}
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {achievements.map((badge, i) => (
            <div
              key={badge.name}
              className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-all duration-300 ${
                badge.unlocked
                  ? 'bg-bg-body hover:-translate-y-0.5 hover:shadow-card-hover'
                  : 'opacity-40 grayscale'
              }`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="text-2xl">{badge.icon}</span>
              <span className="text-xs font-medium text-text-main text-center leading-tight">{badge.name}</span>
              <span className="text-2xs text-text-muted text-center leading-tight">{badge.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Tab Navigation ─── */}
      <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
        {/* Tab Bar */}
        <div className="flex border-b border-border-light relative">
          {tabConfig.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3.5 text-sm font-medium transition-colors duration-300 relative ${
                  isActive ? 'text-primary' : 'text-text-muted hover:text-text-sub'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-primary rounded-full transition-all duration-300" />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5 min-h-[300px]">
          {/* My Posts */}
          {activeTab === 'posts' && (
            <div className="animate-fade-in">
              {myPosts.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="还没有发布过帖子"
                  description="分享你的校园生活，让更多人看到"
                  actionLabel="去发布"
                  onAction={() => navigate('/publish')}
                />
              ) : (
                <div className="space-y-3">
                  {myPosts.map((post, i) => {
                    const status = statusConfig[post.status] || statusConfig.pending;
                    const StatusIcon = status.icon;
                    return (
                      <div
                        key={post.id}
                        className="group p-4 bg-bg-body rounded-xl cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-300"
                        onClick={() => navigate(`/posts/${post.id}`)}
                        style={{ animationDelay: `${i * 50}ms` }}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className="font-medium text-text-main text-sm line-clamp-1 flex-1 group-hover:text-primary transition-colors">
                            {post.title}
                          </h3>
                          <Badge variant={status.variant}>
                            <StatusIcon size={12} />
                            {status.label}
                          </Badge>
                        </div>
                        <p className="text-text-sub text-xs line-clamp-2 mb-2">{post.content}</p>
                        <div className="flex items-center gap-3 text-xs text-text-muted">
                          <span className="flex items-center gap-1"><Eye size={12} /> {post.view_count}</span>
                          <span className="flex items-center gap-1"><Heart size={12} /> {post.like_count}</span>
                          <span className="flex items-center gap-1"><MessageCircle size={12} /> {post.comment_count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* My Favorites */}
          {activeTab === 'favorites' && (
            <div className="animate-fade-in">
              <EmptyState
                icon={Heart}
                title="还没有收藏内容"
                description="浏览帖子时点击爱心收藏喜欢的内容"
              />
            </div>
          )}

          {/* My Comments */}
          {activeTab === 'comments' && (
            <div className="animate-fade-in">
              <EmptyState
                icon={MessageCircle}
                title="还没有发表过评论"
                description="参与讨论，和同学们交流想法"
              />
            </div>
          )}

          {/* Settings */}
          {activeTab === 'settings' && (
            <div className="animate-fade-in space-y-4">
              <h3 className="font-semibold text-text-main">偏好设置</h3>
              {[
                { key: 'notifications' as const, label: '消息通知', desc: '接收评论和点赞通知', icon: Bell },
                { key: 'soundEnabled' as const, label: '提示音', desc: '通知时播放提示音', icon: Sun },
                { key: 'publicProfile' as const, label: '公开资料', desc: '其他人可以查看你的主页', icon: Lock },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-bg-body rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-light flex items-center justify-center">
                        <Icon size={18} className="text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-main">{item.label}</p>
                        <p className="text-xs text-text-muted">{item.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSettingsState(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                        settingsState[item.key] ? 'bg-primary' : 'bg-border'
                      }`}
                    >
                      <div
                        className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300"
                        style={{
                          transform: settingsState[item.key] ? 'translateX(22px)' : 'translateX(2px)',
                        }}
                      />
                    </button>
                  </div>
                );
              })}

              <div className="pt-4 border-t border-border-light space-y-3">
                <h3 className="font-semibold text-text-main">账号</h3>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 p-4 bg-error-light rounded-xl text-error hover:bg-error-light/80 transition-colors"
                >
                  <LogOut size={18} />
                  <span className="text-sm font-medium">退出登录</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Edit Profile Modal ─── */}
      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="编辑资料" size="md">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-main mb-2">昵称</label>
            <input
              type="text"
              value={editForm.nickname}
              onChange={(e) => setEditForm(prev => ({ ...prev, nickname: e.target.value }))}
              className="w-full h-11 px-4 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="输入昵称"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-2">个人简介</label>
            <textarea
              value={editForm.bio}
              onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
              rows={4}
              className="w-full px-4 py-3 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
              placeholder="介绍一下自己吧"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" size="md" className="flex-1" onClick={() => setEditModalOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="md" className="flex-1" onClick={handleSaveProfile}>
              保存
            </Button>
          </div>
        </div>
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

/* ─── Empty State Component ─── */
const EmptyState: React.FC<{
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon: Icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <div className="w-16 h-16 bg-bg-body rounded-full flex items-center justify-center mb-4">
      <Icon size={28} className="text-text-muted" />
    </div>
    <h3 className="text-base font-semibold text-text-main mb-1">{title}</h3>
    <p className="text-sm text-text-muted mb-4 max-w-xs">{description}</p>
    {actionLabel && onAction && (
      <Button variant="primary" size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export default ProfilePage;
