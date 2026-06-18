import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { usersApi } from '../services/users';
import { postsApi } from '../services/posts';
import type { User, Post } from '../types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { Toast } from '../components/ui/Toast';
import { Edit, LogOut, FileText, LogIn, UserCircle } from 'lucide-react';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuthStore();
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadUserInfo();
    loadMyPosts();
  }, [isAuthenticated]);

  // 未登录状态
  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text-main">我的</h1>
        </div>
        <Card padding="lg" className="text-center py-16">
          <UserCircle size={48} className="mx-auto text-text-disabled mb-4" />
          <p className="text-text-sub mb-4">登录后查看个人信息</p>
          <Button
            variant="primary"
            icon={<LogIn size={16} />}
            onClick={() => navigate('/login')}
          >
            去登录
          </Button>
        </Card>
      </div>
    );
  }

  const loadUserInfo = async () => {
    try {
      const response = await usersApi.getCurrentUser();
      setUserInfo(response.data);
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

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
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
    <div className="max-w-2xl mx-auto px-4 py-6">
      <Card padding="lg" className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Avatar
            src={userInfo.avatar_url}
            fallback={userInfo.nickname?.[0] || '?'}
            size="xl"
          />
          <div className="flex-1">
            <h1 className="text-xl font-bold text-text-main">{userInfo.nickname}</h1>
            <p className="text-text-sub text-sm">{userInfo.email}</p>
            {userInfo.bio && (
              <p className="text-text-sub text-sm mt-1">{userInfo.bio}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<Edit size={16} />}>
            编辑资料
          </Button>
          <Button variant="secondary" size="sm" onClick={handleLogout} icon={<LogOut size={16} />}>
            退出登录
          </Button>
        </div>
      </Card>

      <Card padding="md" className="mb-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-text-main">{myPosts.length}</div>
            <div className="text-xs text-text-sub">帖子</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-text-main">0</div>
            <div className="text-xs text-text-sub">收藏</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-text-main">0</div>
            <div className="text-xs text-text-sub">获赞</div>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h2 className="font-semibold text-text-main mb-4 flex items-center gap-2">
          <FileText size={20} />
          我的帖子
        </h2>
        <div className="space-y-3">
          {myPosts.length === 0 ? (
            <div className="text-center py-8 text-text-sub">
              <p>还没有发布过帖子</p>
            </div>
          ) : (
            myPosts.map(post => (
              <div
                key={post.id}
                className="p-3 bg-bg-body rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => navigate(`/posts/${post.id}`)}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-medium text-text-main text-sm line-clamp-1">
                    {post.title}
                  </h3>
                  <Badge variant="default">{post.status}</Badge>
                </div>
                <p className="text-text-sub text-xs line-clamp-2">{post.content}</p>
              </div>
            ))
          )}
        </div>
      </Card>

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

export default ProfilePage;
