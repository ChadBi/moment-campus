import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '../services/posts';
import type { Post } from '../types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Loading } from '../components/ui/Loading';
import { Button } from '../components/ui/Button';
import { Heart, MessageCircle, Eye, MapPin, Clock } from 'lucide-react';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadPosts();
  }, [page]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const response = await postsApi.getPosts({ page, page_size: 20 });
      if (page === 1) {
        setPosts(response.items as Post[]);
      } else {
        setPosts(prev => [...prev, ...(response.items as Post[])]);
      }
      setHasMore(page * 20 < response.total);
    } catch (error) {
      console.error('加载帖子失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      setPage(prev => prev + 1);
    }
  };

  const handlePostClick = (postId: number) => {
    navigate(`/posts/${postId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-main">首页</h1>
        <p className="text-text-sub text-sm mt-1">发现校园生活的每一刻</p>
      </div>

      <div className="space-y-4">
        {posts.map(post => (
          <Card
            key={post.id}
            padding="md"
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => handlePostClick(post.id)}
          >
            <div className="flex items-start gap-3">
              <Avatar
                src={post.author?.avatar_url}
                fallback={post.author?.nickname?.[0] || '?'}
                size="md"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-text-main text-sm">
                    {post.author?.nickname || '匿名用户'}
                  </span>
                  <Badge variant="default" className="text-xs">
                    {post.category?.name || '未分类'}
                  </Badge>
                </div>
                <h3 className="font-semibold text-text-main mb-2 line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-text-sub text-sm mb-3 line-clamp-3">
                  {post.content}
                </p>
                <div className="flex items-center gap-4 text-xs text-text-sub">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {post.location?.name || '未知地点'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {formatDate(post.created_at)}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-text-sub">
                  <span className="flex items-center gap-1">
                    <Eye size={14} />
                    {post.view_count || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart size={14} />
                    {post.like_count || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={14} />
                    {post.comment_count || 0}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {loading && posts.length === 0 && (
        <div className="py-12">
          <Loading text="加载中..." />
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="text-center py-12 text-text-sub">
          <p>暂无帖子</p>
        </div>
      )}

      {hasMore && posts.length > 0 && (
        <div className="mt-6 text-center">
          <Button
            variant="secondary"
            onClick={handleLoadMore}
            loading={loading}
          >
            加载更多
          </Button>
        </div>
      )}
    </div>
  );
};

export default HomePage;
