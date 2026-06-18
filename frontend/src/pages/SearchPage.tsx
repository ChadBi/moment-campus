import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../services/search';
import type { Post } from '../types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Loading } from '../components/ui/Loading';
import { Heart, MessageCircle, Eye, MapPin, Clock, Search } from 'lucide-react';

const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) {
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const response = await searchApi.search(keyword);
      setPosts(response.data?.items || []);
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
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
        <h1 className="text-2xl font-bold text-text-main">搜索</h1>
        <p className="text-text-sub text-sm mt-1">发现校园生活的每一刻</p>
      </div>

      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索标题、内容、地点..."
            icon={<Search size={18} />}
            className="pr-20"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary text-white text-sm rounded-md hover:bg-primary/90 transition-colors"
          >
            搜索
          </button>
        </div>
      </form>

      {loading && (
        <div className="py-12">
          <Loading text="搜索中..." />
        </div>
      )}

      {!loading && searched && posts.length === 0 && (
        <Card padding="lg" className="text-center py-12">
          <Search size={48} className="mx-auto text-text-disabled mb-4" />
          <p className="text-text-sub">未找到相关内容</p>
        </Card>
      )}

      {!loading && posts.length > 0 && (
        <>
          <div className="mb-4 text-sm text-text-sub">
            找到 {posts.length} 条结果
          </div>
          <div className="space-y-4">
            {posts.map(post => (
              <Card
                key={post.id}
                padding="md"
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/posts/${post.id}`)}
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
        </>
      )}

      {!searched && (
        <Card padding="lg" className="text-center py-12">
          <Search size={48} className="mx-auto text-text-disabled mb-4" />
          <p className="text-text-sub">输入关键词开始搜索</p>
        </Card>
      )}
    </div>
  );
};

export default SearchPage;
