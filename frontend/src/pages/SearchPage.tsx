import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../services/search';
import type { Post } from '../types';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Loading';
import {
  Search,
  X,
  Clock,
  TrendingUp,
  MapPin,
  Heart,
  MessageCircle,
  Eye,
  Trash2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

/* ─── 分类颜色映射 ────────────────────────────────────── */
const CATEGORY_COLORS: Record<string, { color: string; bg: string }> = {
  美食: { color: '#E8925B', bg: '#FFF3EB' },
  打印: { color: '#5C83B5', bg: '#EDF3FA' },
  校园猫: { color: '#5BA8A0', bg: '#EDF8F6' },
  活动: { color: '#D4758B', bg: '#FDF0F3' },
  学习: { color: '#5C83B5', bg: '#EDF3FA' },
  失物: { color: '#9B7DB5', bg: '#F5F0FA' },
  设施: { color: '#7BA35C', bg: '#F0F7EC' },
  二手: { color: '#C4A24E', bg: '#FBF6E8' },
  求助: { color: '#7BA35C', bg: '#F0F7EC' },
  兼职: { color: '#C4A24E', bg: '#FBF6E8' },
  社团: { color: '#D4758B', bg: '#FDF0F3' },
  其他: { color: '#8E9A93', bg: '#F0F2ED' },
};

/* ─── 热门搜索标签 ────────────────────────────────────── */
const HOT_SEARCHES = [
  { text: '食堂推荐', category: '美食' },
  { text: '图书馆占座', category: '学习' },
  { text: '校园卡丢失', category: '失物' },
  { text: '社团招新', category: '社团' },
  { text: '二手教材', category: '二手' },
  { text: '打印店', category: '打印' },
  { text: '校园猫', category: '校园猫' },
  { text: '志愿活动', category: '活动' },
];

/* ─── 高亮匹配文本 ────────────────────────────────────── */
const HighlightText: React.FC<{ text: string; keyword: string }> = ({ text, keyword }) => {
  if (!keyword.trim()) return <>{text}</>;
  const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <span key={i} className="text-primary font-semibold bg-primary-light/50 rounded px-0.5">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
};

/* ─── 主组件 ───────────────────────────────────────────── */
const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<number | null>(null);

  /* ── 自动聚焦 ── */
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  /* ── 从 localStorage 读取搜索历史 ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('search-history');
      if (saved) setSearchHistory(JSON.parse(saved));
    } catch {}
  }, []);

  /* ── 保存搜索历史 ── */
  const saveHistory = useCallback((term: string) => {
    setSearchHistory((prev) => {
      const next = [term, ...prev.filter((h) => h !== term)].slice(0, 10);
      localStorage.setItem('search-history', JSON.stringify(next));
      return next;
    });
  }, []);

  /* ── 清空历史 ── */
  const clearHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem('search-history');
  }, []);

  /* ── 删除单条历史 ── */
  const removeHistory = useCallback((term: string) => {
    setSearchHistory((prev) => {
      const next = prev.filter((h) => h !== term);
      localStorage.setItem('search-history', JSON.stringify(next));
      return next;
    });
  }, []);

  /* ── 执行搜索 ── */
  const doSearch = useCallback(
    async (term: string) => {
      if (!term.trim()) return;
      setKeyword(term);
      setLoading(true);
      setSearched(true);
      saveHistory(term);
      try {
        const response = await searchApi.search(term, selectedFilter ? { category_id: selectedFilter } : undefined);
        setPosts(response.data?.items || []);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    },
    [selectedFilter, saveHistory]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(keyword);
  };

  /* ── 时间格式化 ── */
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

  /* ── 获取分类颜色 ── */
  const getCatStyle = (name?: string) => {
    if (!name) return { color: '#8E9A93', bg: '#F0F2ED' };
    return CATEGORY_COLORS[name] || { color: '#8E9A93', bg: '#F0F2ED' };
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 animate-page-enter">
      {/* ── 搜索栏 ── */}
      <form onSubmit={handleSubmit} className="mb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl hover:bg-bg-muted transition-colors"
          >
            <ArrowLeft size={20} className="text-text-sub" />
          </button>
          <div className="flex-1 relative group">
            <div className="flex items-center gap-2 px-4 h-12 bg-bg-surface border border-border-light rounded-2xl shadow-warm transition-all duration-300 focus-within:border-primary/30 focus-within:shadow-warm-lg focus-within:ring-2 focus-within:ring-primary/10">
              <Search
                size={18}
                className="text-text-muted flex-shrink-0 transition-colors duration-200 group-focus-within:text-primary"
              />
              <input
                ref={inputRef}
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索标题、内容、地点..."
                className="flex-1 bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword('');
                    setSearched(false);
                    setPosts([]);
                    inputRef.current?.focus();
                  }}
                  className="p-1 rounded-full hover:bg-bg-muted transition-colors"
                >
                  <X size={14} className="text-text-muted" />
                </button>
              )}
            </div>
          </div>
        </div>
      </form>

      {/* ── 搜索结果 ── */}
      {loading && (
        <div className="space-y-4 py-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-bg-surface rounded-xl p-4 border border-border-light">
              <div className="flex gap-3">
                <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && searched && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-primary-light/50 flex items-center justify-center mb-4">
            <Search size={32} className="text-primary/60" />
          </div>
          <p className="text-text-main font-medium mb-1">没有找到相关内容</p>
          <p className="text-text-muted text-sm">换个关键词试试吧～</p>
        </div>
      )}

      {!loading && searched && posts.length > 0 && (
        <div className="animate-fade-in">
          {/* 筛选条 */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setSelectedFilter(null)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                selectedFilter === null
                  ? 'bg-primary text-white shadow-warm'
                  : 'bg-bg-muted text-text-sub hover:bg-border-light'
              }`}
            >
              全部
            </button>
            {[...new Set(posts.map((p) => p.category?.name).filter(Boolean))].map((name) => {
              const catStyle = getCatStyle(name);
              return (
                <button
                  key={name}
                  onClick={() => setSelectedFilter(null)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                  style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
                >
                  {name}
                </button>
              );
            })}
            <span className="text-xs text-text-muted ml-auto flex-shrink-0">
              {posts.length} 条结果
            </span>
          </div>

          {/* 结果列表 */}
          <div className="space-y-3">
            {posts.map((post, idx) => {
              const catStyle = getCatStyle(post.category?.name);
              return (
                <div
                  key={post.id}
                  onClick={() => navigate(`/posts/${post.id}`)}
                  className="bg-bg-surface rounded-xl p-4 border border-border-light shadow-warm hover:shadow-card-hover hover:-translate-y-0.5 hover:border-primary/10 transition-all duration-300 cursor-pointer active:scale-[0.99] animate-slide-up"
                  style={{ animationDelay: `${idx * 60}ms` }}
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
                        <span
                          className="px-2 py-0.5 rounded-full text-2xs font-medium"
                          style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
                        >
                          {post.category?.name || '未分类'}
                        </span>
                      </div>
                      <h3 className="font-semibold text-text-main mb-1.5 line-clamp-2 leading-snug">
                        <HighlightText text={post.title} keyword={keyword} />
                      </h3>
                      <p className="text-text-sub text-sm mb-2.5 line-clamp-2 leading-relaxed">
                        <HighlightText text={post.content} keyword={keyword} />
                      </p>
                      <div className="flex items-center gap-3 text-2xs text-text-muted">
                        <span className="flex items-center gap-1">
                          <MapPin size={12} />
                          {post.location?.name || '未知地点'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {formatDate(post.created_at)}
                        </span>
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
              );
            })}
          </div>
        </div>
      )}

      {/* ── 未搜索时的首页 ── */}
      {!searched && (
        <div className="animate-fade-in">
          {/* 搜索历史 */}
          {searchHistory.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-text-main flex items-center gap-1.5">
                  <Clock size={14} className="text-text-muted" />
                  搜索历史
                </h2>
                <button
                  onClick={clearHistory}
                  className="flex items-center gap-1 text-xs text-text-muted hover:text-error transition-colors"
                >
                  <Trash2 size={12} />
                  清空
                </button>
              </div>
              <div className="space-y-1">
                {searchHistory.map((term, idx) => (
                  <div
                    key={term}
                    className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-bg-muted/60 transition-colors group animate-slide-up"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <Clock size={14} className="text-text-muted/50 flex-shrink-0" />
                    <button
                      onClick={() => doSearch(term)}
                      className="flex-1 text-sm text-text-main text-left hover:text-primary transition-colors truncate"
                    >
                      {term}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeHistory(term);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-bg-muted transition-all"
                    >
                      <X size={12} className="text-text-muted" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 热门搜索 */}
          <div>
            <h2 className="text-sm font-semibold text-text-main flex items-center gap-1.5 mb-3">
              <TrendingUp size={14} className="text-primary" />
              热门搜索
            </h2>
            <div className="flex flex-wrap gap-2">
              {HOT_SEARCHES.map((item, idx) => {
                const catStyle = getCatStyle(item.category);
                return (
                  <button
                    key={item.text}
                    onClick={() => doSearch(item.text)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 hover:shadow-warm active:scale-95 animate-slide-up"
                    style={{
                      backgroundColor: catStyle.bg,
                      color: catStyle.color,
                      animationDelay: `${idx * 50}ms`,
                    }}
                  >
                    <Sparkles size={12} className="opacity-60" />
                    {item.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 空状态提示 */}
          {searchHistory.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 mt-4">
              <div className="w-24 h-24 rounded-full bg-primary-light/30 flex items-center justify-center mb-4 animate-float">
                <Search size={36} className="text-primary/40" />
              </div>
              <p className="text-text-main font-medium mb-1">发现校园精彩</p>
              <p className="text-text-muted text-sm">输入关键词，探索校园生活的每一刻 ✨</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
