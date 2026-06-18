import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '../services/posts';
import type { Post } from '../types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Loading } from '../components/ui/Loading';
import { Button } from '../components/ui/Button';
import {
  Heart, MessageCircle, Eye, MapPin, Clock, Plus,
  Utensils, Calendar, Headphones, BookOpen, Package, Users,
  Leaf, ChevronRight, Compass, RefreshCw
} from 'lucide-react';

const categories = [
  { key: 'food', label: '美食', icon: Utensils, color: 'bg-cat-food-light text-cat-food', hoverBorder: 'hover:border-cat-food/30' },
  { key: 'event', label: '活动', icon: Calendar, color: 'bg-cat-event-light text-cat-event', hoverBorder: 'hover:border-cat-event/30' },
  { key: 'service', label: '服务', icon: Headphones, color: 'bg-cat-study-light text-cat-study', hoverBorder: 'hover:border-cat-study/30' },
  { key: 'study', label: '学习', icon: BookOpen, color: 'bg-cat-activity-light text-cat-activity', hoverBorder: 'hover:border-cat-activity/30' },
  { key: 'lostFound', label: '失物', icon: Package, color: 'bg-cat-lost-light text-cat-lost', hoverBorder: 'hover:border-cat-lost/30' },
  { key: 'club', label: '社团', icon: Users, color: 'bg-cat-market-light text-cat-market', hoverBorder: 'hover:border-cat-market/30' },
] as const;

const categoryMap: Record<string, { variant: 'food' | 'event' | 'service' | 'study' | 'lostFound' | 'club' }> = {
  '美食': { variant: 'food' },
  '活动': { variant: 'event' },
  '服务': { variant: 'service' },
  '学习': { variant: 'study' },
  '失物招领': { variant: 'lostFound' },
  '社团': { variant: 'club' },
};

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartY = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setPullDistance(0);
    try {
      const response = await postsApi.getPosts({ page: 1, page_size: 20 });
      setPosts(response.items as Post[]);
      setPage(1);
      setHasMore(20 < response.total);
    } catch {
      // silently fail
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Pull-to-refresh handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (window.scrollY === 0 && touchStartY.current > 0) {
      const diff = e.touches[0].clientY - touchStartY.current;
      if (diff > 0 && diff < 120) {
        setPullDistance(diff);
      }
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance > 60) {
      handleRefresh();
    } else {
      setPullDistance(0);
    }
    touchStartY.current = 0;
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

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  // Featured posts (first 3)
  const featuredPosts = posts.slice(0, 3);
  const regularPosts = posts.slice(3);

  return (
    <div
      ref={scrollContainerRef}
      className="min-h-screen bg-bg-body"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull-to-refresh indicator */}
      <div
        className="flex items-center justify-center overflow-hidden transition-all duration-300 ease-out"
        style={{ height: pullDistance > 0 ? Math.min(pullDistance, 80) : refreshing ? 48 : 0 }}
      >
        <div className={`flex items-center gap-2 text-primary text-sm ${refreshing ? 'animate-spin' : ''}`}>
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? '刷新中...' : pullDistance > 60 ? '松开刷新' : '下拉刷新'}</span>
        </div>
      </div>

      {/* ── Hero Section ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-primary-800 mx-4 mt-4 rounded-2xl">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(126,196,158,0.3),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(79,168,122,0.2),transparent_50%)]" />

        {/* Floating shapes */}
        <div className="absolute top-4 right-8 animate-float" style={{ animationDelay: '0s' }}>
          <div className="w-8 h-8 rounded-lg bg-white/10 rotate-12" />
        </div>
        <div className="absolute bottom-6 right-20 animate-float" style={{ animationDelay: '1s' }}>
          <div className="w-6 h-6 rounded-full bg-white/10" />
        </div>
        <div className="absolute top-10 right-32 animate-float" style={{ animationDelay: '1.5s' }}>
          <div className="w-5 h-5 rounded-md bg-white/8 -rotate-12" />
        </div>

        {/* Dotted pattern */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />

        <div className="relative z-10 px-6 py-8">
          <div className="flex items-center gap-2 mb-3 animate-fade-in">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="text-white/80 text-sm font-medium">此刻校园</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2 animate-slide-up">
            发现校园生活的每一刻 🌿
          </h1>
          <p className="text-white/60 text-sm mb-5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            分享、发现、连接 — 让校园更有温度
          </p>

          {/* Quick search bar */}
          <div
            className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/15 cursor-pointer hover:bg-white/15 transition-all duration-200 animate-fade-in"
            style={{ animationDelay: '0.2s' }}
            onClick={() => navigate('/explore')}
          >
            <Compass size={18} className="text-white/50" />
            <span className="text-white/50 text-sm">搜索校园动态...</span>
          </div>
        </div>
      </div>

      {/* ── Category Pills ── */}
      <div className="px-4 mt-5 animate-fade-in" style={{ animationDelay: '0.15s' }}>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {categories.map((cat, i) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(isActive ? null : cat.key)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 border ${
                  isActive
                    ? `${cat.color} border-current/20 shadow-sm scale-105`
                    : `bg-bg-surface text-text-sub border-border/50 ${cat.hoverBorder} hover:scale-105`
                }`}
                style={{ animationDelay: `${0.1 + i * 0.05}s` }}
              >
                <Icon size={15} />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Featured Posts Carousel ── */}
      {featuredPosts.length > 0 && (
        <div className="mt-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between px-4 mb-3">
            <h2 className="text-base font-bold text-text-main flex items-center gap-1.5">
              <span className="w-1 h-4 rounded-full bg-primary" />
              精选推荐
            </h2>
            <button className="text-xs text-primary flex items-center gap-0.5 hover:gap-1.5 transition-all duration-200">
              查看更多 <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide">
            {featuredPosts.map((post, i) => (
              <div
                key={post.id}
                onClick={() => handlePostClick(post.id)}
                className="flex-shrink-0 w-[260px] cursor-pointer group"
                style={{ animationDelay: `${0.2 + i * 0.1}s` }}
              >
                <div className="bg-bg-surface rounded-xl border border-border/50 p-4 shadow-card hover:shadow-card-hover hover:-translate-y-1 hover:border-primary/20 transition-all duration-300">
                  {/* Author row */}
                  <div className="flex items-center gap-2 mb-3">
                    <Avatar
                      src={post.author?.avatar_url}
                      fallback={post.author?.nickname?.[0] || '?'}
                      size="sm"
                    />
                    <span className="text-xs font-medium text-text-main truncate">
                      {post.author?.nickname || '匿名用户'}
                    </span>
                    {post.category && categoryMap[post.category.name] && (
                      <Badge category={categoryMap[post.category.name].variant} className="ml-auto text-2xs">
                        {post.category.name}
                      </Badge>
                    )}
                  </div>
                  {/* Title */}
                  <h3 className="font-semibold text-text-main text-sm mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
                    {post.title}
                  </h3>
                  {/* Stats */}
                  <div className="flex items-center gap-3 text-2xs text-text-muted">
                    <span className="flex items-center gap-1">
                      <Eye size={12} /> {post.view_count || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart size={12} /> {post.like_count || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={12} /> {post.comment_count || 0}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Map Preview Card ── */}
      <div className="px-4 mt-6 animate-fade-in" style={{ animationDelay: '0.25s' }}>
        <div
          className="relative bg-gradient-to-br from-primary-light to-primary-lighter rounded-xl border border-primary/10 p-4 cursor-pointer group hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
          onClick={() => navigate('/map')}
        >
          {/* Decorative dots */}
          <div className="absolute top-3 right-3 opacity-20">
            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary" />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <MapPin size={20} className="text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-text-main text-sm">校园地图</h3>
              <p className="text-text-sub text-xs mt-0.5">发现身边的校园动态</p>
            </div>
            <ChevronRight size={18} className="text-text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200" />
          </div>
        </div>
      </div>

      {/* ── Recent Posts ── */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-text-main flex items-center gap-1.5 animate-fade-in">
            <span className="w-1 h-4 rounded-full bg-warning" />
            最新动态
          </h2>
        </div>

        <div className="space-y-3">
          {(activeCategory ? regularPosts : posts.slice(3)).length > 0
            ? (activeCategory ? regularPosts : posts.slice(3)).map((post, i) => (
              <div
                key={post.id}
                className="animate-slide-up"
                style={{ animationDelay: `${Math.min(i * 0.05, 0.5)}s` }}
              >
                <Card
                  padding="md"
                  className="cursor-pointer group"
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
                        <span className="font-medium text-text-main text-sm truncate">
                          {post.author?.nickname || '匿名用户'}
                        </span>
                        {post.category && categoryMap[post.category.name] && (
                          <Badge category={categoryMap[post.category.name].variant} className="text-2xs">
                            {post.category.name}
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-semibold text-text-main mb-1.5 line-clamp-2 group-hover:text-primary transition-colors duration-200">
                        {post.title}
                      </h3>
                      <p className="text-text-sub text-sm mb-2.5 line-clamp-2 leading-relaxed">
                        {post.content}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-text-muted">
                          {post.location?.name && (
                            <span className="flex items-center gap-1">
                              <MapPin size={12} />
                              {post.location.name}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {formatDate(post.created_at)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-text-muted">
                          <span className="flex items-center gap-1">
                            <Eye size={12} />
                            {post.view_count || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart size={12} />
                            {post.like_count || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle size={12} />
                            {post.comment_count || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ))
            : !loading && (
              /* Empty state */
              <div className="text-center py-16 animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-10 h-10 text-primary/40" />
                </div>
                <h3 className="text-text-main font-semibold mb-1">还没有动态</h3>
                <p className="text-text-sub text-sm mb-5">成为第一个分享校园生活的人吧！</p>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/publish')}
                  icon={<Plus size={16} />}
                >
                  发布第一条动态
                </Button>
              </div>
            )
          }
        </div>
      </div>

      {/* Loading state */}
      {loading && posts.length === 0 && (
        <div className="py-16">
          <Loading text="加载中..." />
        </div>
      )}

      {/* Loading more skeleton */}
      {loading && posts.length > 0 && (
        <div className="px-4 mt-4 space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="bg-bg-surface rounded-xl border border-border/40 p-4 animate-pulse-soft">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-border/30" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-border/30 rounded w-1/4" />
                  <div className="h-4 bg-border/30 rounded w-3/4" />
                  <div className="h-3 bg-border/30 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Load more */}
      {hasMore && posts.length > 0 && !loading && (
        <div className="mt-6 mb-4 text-center animate-fade-in">
          <Button
            variant="secondary"
            size="md"
            onClick={handleLoadMore}
          >
            加载更多
          </Button>
        </div>
      )}

      {/* No more data */}
      {!hasMore && posts.length > 0 && (
        <div className="py-6 text-center text-text-muted text-xs animate-fade-in">
          — 已经到底啦 —
        </div>
      )}

      {/* ── Floating Action Button ── */}
      <button
        onClick={() => navigate('/publish')}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-float flex items-center justify-center hover:scale-110 hover:shadow-float-lg active:scale-95 transition-all duration-300 z-40 group"
      >
        <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Bottom padding for FAB */}
      <div className="h-20" />
    </div>
  );
};

export default HomePage;
