import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { notificationsApi } from '../services/notifications';
import type { Notification } from '../types';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Loading';
import { Toast } from '../components/ui/Toast';
import {
  Bell, Check, CheckCheck, LogIn, MessageCircle,
  Heart, Megaphone, AlertTriangle, ChevronDown
} from 'lucide-react';

type NotificationFilter = 'all' | 'comment' | 'like' | 'system';

const filterConfig: { key: NotificationFilter; label: string; icon: React.ElementType }[] = [
  { key: 'all', label: '全部', icon: Bell },
  { key: 'comment', label: '评论', icon: MessageCircle },
  { key: 'like', label: '点赞', icon: Heart },
  { key: 'system', label: '系统', icon: Megaphone },
];

const typeIconConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  comment: { icon: MessageCircle, color: 'text-cat-activity', bg: 'bg-cat-activity-light' },
  like: { icon: Heart, color: 'text-cat-event', bg: 'bg-cat-event-light' },
  system: { icon: Megaphone, color: 'text-cat-study', bg: 'bg-cat-study-light' },
  audit: { icon: AlertTriangle, color: 'text-cat-market', bg: 'bg-cat-market-light' },
  default: { icon: Bell, color: 'text-primary', bg: 'bg-primary-light' },
};

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadNotifications();
  }, [isAuthenticated]);

  // Not logged in
  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text-main">通知</h1>
        </div>
        <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-primary-light rounded-full flex items-center justify-center">
            <Bell size={36} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-text-main mb-2">登录后查看通知消息</h3>
          <p className="text-sm text-text-sub mb-6">不错过任何校园动态</p>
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

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationsApi.getNotifications();
      setNotifications(response.items as Notification[]);
    } catch (error) {
      console.error('加载通知失败:', error);
      setToast({ message: '加载通知失败', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    } catch (error) {
      setToast({ message: '操作失败', type: 'error' });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setToast({ message: '已全部标记为已读', type: 'success' });
    } catch (error) {
      setToast({ message: '操作失败', type: 'error' });
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }
    if (notification.target_type === 'post' && notification.target_id) {
      navigate(`/posts/${notification.target_id}`);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const filteredNotifications = activeFilter === 'all'
    ? notifications
    : notifications.filter(n => n.type === activeFilter);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Skeleton for loading more
  const renderSkeletons = () => (
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-start gap-3 p-4 bg-bg-surface rounded-xl border border-border/40">
          <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-main">通知</h1>
          <p className="text-text-sub text-sm mt-1">
            {unreadCount > 0 ? (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse-soft" />
                {unreadCount} 条未读通知
              </span>
            ) : '暂无未读通知'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleMarkAllAsRead}
            icon={<CheckCheck size={16} />}
          >
            全部已读
          </Button>
        )}
      </div>

      {/* Tab Filters */}
      <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden mb-6">
        <div className="flex relative">
          {filterConfig.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.key;
            const count = filter.key === 'all'
              ? unreadCount
              : notifications.filter(n => n.type === filter.key && !n.is_read).length;
            return (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3.5 text-sm font-medium transition-colors duration-300 relative ${
                  isActive ? 'text-primary' : 'text-text-muted hover:text-text-sub'
                }`}
              >
                <Icon size={16} />
                <span>{filter.label}</span>
                {count > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 bg-primary text-white rounded-full text-2xs flex items-center justify-center animate-scale-in">
                    {count}
                  </span>
                )}
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary rounded-full transition-all duration-300" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification List */}
      {loading ? (
        <div className="space-y-3">
          {renderSkeletons()}
        </div>
      ) : filteredNotifications.length === 0 ? (
        /* Empty State */
        <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 p-8 text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            {/* Bell illustration */}
            <div className="w-24 h-24 bg-primary-light rounded-full flex items-center justify-center">
              <Bell size={40} className="text-primary" />
            </div>
            {/* Floating dots */}
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-cat-market rounded-full animate-bounce-gentle" style={{ animationDelay: '0s' }} />
            <div className="absolute -bottom-1 -left-2 w-3 h-3 bg-cat-activity rounded-full animate-bounce-gentle" style={{ animationDelay: '0.3s' }} />
            <div className="absolute top-2 -left-3 w-2.5 h-2.5 bg-cat-event rounded-full animate-bounce-gentle" style={{ animationDelay: '0.6s' }} />
          </div>
          <h3 className="text-lg font-semibold text-text-main mb-2">暂无通知</h3>
          <p className="text-sm text-text-muted max-w-xs mx-auto">
            当有人评论、点赞你的内容，或有系统通知时，会在这里显示
          </p>
        </div>
      ) : (
        <div ref={listRef} className="space-y-3">
          {filteredNotifications.map((notification, i) => {
            const config = typeIconConfig[notification.type] || typeIconConfig.default;
            const Icon = config.icon;
            return (
              <div
                key={notification.id}
                className={`group relative flex items-start gap-3 p-4 bg-bg-surface rounded-xl border transition-all duration-300 cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover ${
                  !notification.is_read
                    ? 'border-primary/20 bg-primary-light/20'
                    : 'border-border/40'
                }`}
                onClick={() => handleNotificationClick(notification)}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                {/* Unread dot */}
                {!notification.is_read && (
                  <div className="absolute top-4 left-2 w-2 h-2 rounded-full bg-primary animate-pulse-soft" />
                )}

                {/* Type Icon */}
                <div className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={18} className={config.color} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className={`text-sm font-medium leading-snug ${
                      !notification.is_read ? 'text-text-main' : 'text-text-sub'
                    }`}>
                      {notification.title}
                    </h3>
                    {!notification.is_read && (
                      <span className="flex-shrink-0 px-2 py-0.5 bg-primary text-white rounded-full text-2xs font-medium">
                        未读
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted line-clamp-2 mb-2 leading-relaxed">
                    {notification.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xs text-text-muted">
                      {formatDate(notification.created_at)}
                    </span>
                    {!notification.is_read && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAsRead(notification.id);
                        }}
                        className="flex items-center gap-1 text-2xs text-primary hover:text-primary-dark transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Check size={12} />
                        标记已读
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Load More Skeleton */}
          {loadingMore && renderSkeletons()}

          {/* Load More Button */}
          {filteredNotifications.length > 0 && (
            <div className="text-center py-4">
              <Button
                variant="text"
                size="sm"
                icon={<ChevronDown size={16} />}
                onClick={() => {
                  setLoadingMore(true);
                  setTimeout(() => setLoadingMore(false), 1000);
                }}
              >
                加载更多
              </Button>
            </div>
          )}
        </div>
      )}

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

export default NotificationsPage;
