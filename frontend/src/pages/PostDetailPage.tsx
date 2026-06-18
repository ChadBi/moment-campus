import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postsApi } from '../services/posts';
import { commentsApi } from '../services/comments';
import { interactionsApi } from '../services/interactions';
import type { Post, Comment } from '../types';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Loading';
import { Toast } from '../components/ui/Toast';
import { useAuthStore } from '../store/useAuthStore';
import {
  Heart,
  MessageCircle,
  Eye,
  MapPin,
  Clock,
  Bookmark,
  Share2,
  Flag,
  ChevronLeft,
  ChevronRight,
  X,
  Send,
  CheckCircle2,
  XCircle,
  HelpCircle,
  UserPlus,
  ArrowLeft,
  Maximize2,
} from 'lucide-react';

/* ─── 分类颜色 ────────────────────────────────────────── */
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

const getCatStyle = (name?: string) => {
  if (!name) return { color: '#8E9A93', bg: '#F0F2ED' };
  return CATEGORY_COLORS[name] || { color: '#8E9A93', bg: '#F0F2ED' };
};

/* ─── 图片灯箱 ────────────────────────────────────────── */
const Lightbox: React.FC<{
  images: { image_url: string }[];
  initialIndex: number;
  onClose: () => void;
}> = ({ images, initialIndex, onClose }) => {
  const [current, setCurrent] = useState(initialIndex);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setCurrent((c) => Math.max(0, c - 1));
      if (e.key === 'ArrowRight') setCurrent((c) => Math.min(images.length - 1, c + 1));
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [images.length, onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center animate-fade-in" onClick={onClose}>
      <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-10">
        <X size={24} className="text-white" />
      </button>
      <div className="relative max-w-4xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <img src={images[current]?.image_url} alt="" className="w-full max-h-[80vh] object-contain rounded-xl animate-scale-in" />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              disabled={current === 0}
            >
              <ChevronLeft size={24} className="text-white" />
            </button>
            <button
              onClick={() => setCurrent((c) => Math.min(images.length - 1, c + 1))}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              disabled={current === images.length - 1}
            >
              <ChevronRight size={24} className="text-white" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${i === current ? 'bg-white w-6' : 'bg-white/40'}`}
                />
              ))}
            </div>
          </>
        )}
        <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/40 text-white text-xs backdrop-blur-sm">
          {current + 1} / {images.length}
        </div>
      </div>
    </div>
  );
};

/* ─── 主组件 ───────────────────────────────────────────── */
const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  /* ── 视差滚动 ── */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => setScrollY(el.scrollTop);
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  /* ── 加载数据 ── */
  useEffect(() => {
    if (id) {
      loadPost();
      loadComments();
    }
  }, [id]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const response = await postsApi.getPost(Number(id));
      const p = response as any as Post;
      setPost(p);
      setLikeCount(p.like_count || 0);
      setFavoriteCount(p.favorite_count || 0);
    } catch {
      setToast({ message: '加载帖子失败', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const response = await commentsApi.getComments(Number(id));
      setComments(response.items || []);
    } catch {}
  };

  /* ── 交互操作 ── */
  const handleLike = async () => {
    if (!isAuthenticated) { setToast({ message: '请先登录', type: 'warning' }); return; }
    try {
      const result = await interactionsApi.likePost(Number(id));
      setLiked(result.liked);
      setLikeCount(result.like_count);
      if (result.liked) setToast({ message: '已点赞', type: 'success' });
    } catch { setToast({ message: '操作失败', type: 'error' }); }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) { setToast({ message: '请先登录', type: 'warning' }); return; }
    try {
      const result = await interactionsApi.favoritePost(Number(id));
      setFavorited(result.favorited);
      setFavoriteCount(result.favorite_count);
      if (result.favorited) setToast({ message: '已收藏', type: 'success' });
    } catch { setToast({ message: '操作失败', type: 'error' }); }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { setToast({ message: '请先登录', type: 'warning' }); return; }
    if (!commentText.trim()) { setToast({ message: '请输入评论内容', type: 'warning' }); return; }
    try {
      setSubmitting(true);
      await commentsApi.createComment(Number(id), commentText, replyTo?.id);
      setCommentText('');
      setReplyTo(null);
      loadComments();
      loadPost();
      setToast({ message: '评论成功', type: 'success' });
    } catch { setToast({ message: '评论失败', type: 'error' }); }
    finally { setSubmitting(false); }
  };

  const handleValidate = async (type: 'valid' | 'invalid') => {
    if (!isAuthenticated) { setToast({ message: '请先登录', type: 'warning' }); return; }
    try {
      await interactionsApi.validatePost(Number(id), type);
      loadPost();
      setToast({ message: type === 'valid' ? '已标记为有效' : '已标记为无效', type: 'success' });
    } catch { setToast({ message: '操作失败', type: 'error' }); }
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

  /* ── 图片列表 ── */
  const images = (post as any)?.images || [];

  /* ── 有效率 ── */
  const totalVotes = (post?.valid_count || 0) + (post?.invalid_count || 0);
  const validRate = totalVotes > 0 ? Math.round(((post?.valid_count || 0) / totalVotes) * 100) : null;

  const catStyle = getCatStyle(post?.category?.name);

  /* ── 加载状态 ── */
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-bg-muted flex items-center justify-center mx-auto mb-4">
          <XCircle size={32} className="text-text-muted" />
        </div>
        <p className="text-text-main font-medium mb-1">帖子不存在</p>
        <p className="text-text-muted text-sm mb-4">该帖子可能已被删除</p>
        <Button variant="primary" size="sm" onClick={() => navigate(-1)}>返回</Button>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="max-w-2xl mx-auto h-[calc(100vh-4rem)] overflow-y-auto">
      {/* ── Hero 图片（视差效果） ── */}
      {images.length > 0 && (
        <div ref={heroRef} className="relative h-64 md:h-80 overflow-hidden">
          <img
            src={images[0]?.image_url}
            alt=""
            className="w-full h-full object-cover transition-transform duration-100"
            style={{ transform: `translateY(${scrollY * 0.3}px) scale(${1 + scrollY * 0.0005})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

          {/* 返回按钮 */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-3 left-3 w-9 h-9 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center hover:bg-black/50 transition-colors"
          >
            <ArrowLeft size={18} className="text-white" />
          </button>

          {/* 图片计数 */}
          {images.length > 1 && (
            <button
              onClick={() => setLightboxIndex(0)}
              className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-md text-white text-xs flex items-center gap-1"
            >
              <Maximize2 size={12} />
              1/{images.length}
            </button>
          )}
        </div>
      )}

      {/* 无图时返回按钮 */}
      {images.length === 0 && (
        <div className="sticky top-0 z-10 px-4 pt-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-bg-surface/80 backdrop-blur-md shadow-warm flex items-center justify-center hover:bg-bg-surface transition-colors"
          >
            <ArrowLeft size={18} className="text-text-main" />
          </button>
        </div>
      )}

      {/* ── 图片画廊（缩略图） ── */}
      {images.length > 1 && (
        <div className="px-4 -mt-6 relative z-10 mb-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {images.map((img: any, idx: number) => (
              <button
                key={idx}
                onClick={() => { setGalleryIndex(idx); setLightboxIndex(idx); }}
                className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                  idx === galleryIndex ? 'border-primary shadow-warm scale-105' : 'border-white/60 opacity-80 hover:opacity-100'
                }`}
              >
                <img src={img.thumbnail_url || img.image_url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 主内容区 ── */}
      <div className="px-4 pb-24 animate-page-enter">
        {/* 分类标签 + 有效度 */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className="px-3 py-1 rounded-full text-xs font-medium"
            style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
          >
            {post.category?.name || '未分类'}
          </span>
          {validRate !== null && (
            <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
              validRate >= 70 ? 'bg-primary-light text-primary' : validRate >= 40 ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'
            }`}>
              {validRate >= 70 ? <CheckCircle2 size={12} /> : validRate >= 40 ? <HelpCircle size={12} /> : <XCircle size={12} />}
              有效度 {validRate}%
            </span>
          )}
        </div>

        {/* 标题 */}
        <h1 className="text-2xl font-bold text-text-main mb-3 leading-tight">{post.title}</h1>

        {/* 作者信息卡片 */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-bg-surface-warm border border-border-light mb-5">
          <Avatar
            src={post.author?.avatar_url}
            fallback={post.author?.nickname?.[0] || '?'}
            size="lg"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-text-main text-sm">{post.author?.nickname || '匿名用户'}</span>
              {post.is_anonymous && (
                <span className="px-1.5 py-0.5 rounded text-2xs bg-bg-muted text-text-muted">匿名</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-text-muted mt-0.5">
              <span className="flex items-center gap-1"><Clock size={11} />{formatDate(post.created_at)}</span>
              <span className="flex items-center gap-1"><MapPin size={11} />{post.location?.name || '未知地点'}</span>
            </div>
          </div>
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-primary-light text-primary hover:bg-primary hover:text-white transition-all duration-200">
            <UserPlus size={12} />
            关注
          </button>
        </div>

        {/* 正文内容 */}
        <div className="text-text-main text-base leading-relaxed whitespace-pre-wrap mb-6 animate-fade-in">
          {post.content}
        </div>

        {/* 标签 */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <span key={tag.id} className="px-2.5 py-1 rounded-full bg-bg-muted text-text-sub text-xs">
                #{tag.name}
              </span>
            ))}
          </div>
        )}

        {/* 地点迷你地图 */}
        {post.location?.latitude && post.location?.longitude && (
          <div className="mb-6 rounded-2xl overflow-hidden border border-border-light shadow-warm">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-bg-surface-warm">
              <MapPin size={14} className="text-primary" />
              <span className="text-sm font-medium text-text-main">{post.location.name}</span>
            </div>
            <div className="h-32 bg-bg-muted relative">
              <iframe
                title="location"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${post.location.longitude - 0.003}%2C${post.location.latitude - 0.002}%2C${post.location.longitude + 0.003}%2C${post.location.latitude + 0.002}&layer=mapnik&marker=${post.location.latitude}%2C${post.location.longitude}`}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        )}

        {/* 有效度投票 */}
        <div className="mb-6 p-4 rounded-2xl bg-bg-surface-warm border border-border-light">
          <h3 className="text-sm font-semibold text-text-main mb-3">这条信息还有效吗？</h3>
          <div className="flex gap-2">
            <button
              onClick={() => handleValidate('valid')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary-light text-primary text-sm font-medium hover:bg-primary hover:text-white transition-all duration-200 active:scale-95"
            >
              <CheckCircle2 size={16} />
              仍有用 ({post.valid_count || 0})
            </button>
            <button
              onClick={() => handleValidate('invalid')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-error/10 text-error text-sm font-medium hover:bg-error hover:text-white transition-all duration-200 active:scale-95"
            >
              <XCircle size={16} />
              已过时 ({post.invalid_count || 0})
            </button>
          </div>
        </div>

        {/* 统计数据 */}
        <div className="flex items-center gap-5 text-text-muted text-sm mb-6 pb-4 border-b border-border-light">
          <span className="flex items-center gap-1.5"><Eye size={15} />{post.view_count || 0} 浏览</span>
          <span className="flex items-center gap-1.5"><Heart size={15} />{likeCount} 点赞</span>
          <span className="flex items-center gap-1.5"><MessageCircle size={15} />{post.comment_count || 0} 评论</span>
          <span className="flex items-center gap-1.5"><Bookmark size={15} />{favoriteCount} 收藏</span>
        </div>

        {/* ── 评论区 ── */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-text-main mb-4">评论 ({comments.length})</h3>

          {/* 评论输入 */}
          {isAuthenticated ? (
            <form onSubmit={handleComment} className="mb-6">
              {replyTo && (
                <div className="flex items-center gap-2 mb-2 px-3 py-1.5 rounded-lg bg-primary-light/30 text-xs text-primary">
                  <span>回复 @{replyTo.author?.nickname || '匿名'}</span>
                  <button onClick={() => setReplyTo(null)} className="p-0.5 rounded hover:bg-primary/10">
                    <X size={12} />
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={replyTo ? `回复 @${replyTo.author?.nickname || '匿名'}...` : '写下你的评论...'}
                    className="w-full h-11 px-4 pr-10 bg-bg-surface border border-border-light rounded-xl text-sm text-text-main placeholder:text-text-muted outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/10 transition-all duration-200"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting || !commentText.trim()}
                  className="w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary/90 text-white shadow-warm hover:shadow-warm-lg active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-4 text-text-muted text-sm mb-6 bg-bg-muted/30 rounded-xl">
              登录后即可评论
            </div>
          )}

          {/* 评论列表 */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 rounded-full bg-bg-muted/50 flex items-center justify-center mx-auto mb-3">
                  <MessageCircle size={24} className="text-text-muted/50" />
                </div>
                <p className="text-text-muted text-sm">暂无评论，快来抢沙发吧！</p>
              </div>
            ) : (
              comments.map((comment, idx) => (
                <div
                  key={comment.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <div className="flex gap-3">
                    <Avatar
                      src={comment.author?.avatar_url}
                      fallback={comment.author?.nickname?.[0] || '?'}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-text-main text-sm">
                          {comment.author?.nickname || '匿名用户'}
                        </span>
                        <span className="text-2xs text-text-muted">{formatDate(comment.created_at)}</span>
                      </div>
                      <p className="text-text-main text-sm leading-relaxed">{comment.content}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <button
                          onClick={() => {
                            setReplyTo(comment);
                            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
                          }}
                          className="text-2xs text-text-muted hover:text-primary transition-colors"
                        >
                          回复
                        </button>
                        <span className="flex items-center gap-1 text-2xs text-text-muted">
                          <Heart size={10} />{comment.like_count || 0}
                        </span>
                      </div>

                      {/* 回复列表 */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mt-3 pl-3 border-l-2 border-primary/10 space-y-3">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="flex gap-2.5">
                              <Avatar
                                src={reply.author?.avatar_url}
                                fallback={reply.author?.nickname?.[0] || '?'}
                                size="sm"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className="font-medium text-text-main text-xs">{reply.author?.nickname || '匿名'}</span>
                                  <span className="text-2xs text-text-muted">{formatDate(reply.created_at)}</span>
                                </div>
                                <p className="text-text-main text-sm leading-relaxed">{reply.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── 相关推荐 ── */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-text-main mb-3">相关推荐</h3>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex-shrink-0 w-44 bg-bg-surface rounded-xl border border-border-light shadow-warm overflow-hidden hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
                onClick={() => navigate(`/posts/${Number(id) + i}`)}
              >
                <div className="h-24 bg-gradient-to-br from-primary-light to-primary/10" />
                <div className="p-3">
                  <p className="text-sm font-medium text-text-main line-clamp-2 leading-snug">推荐帖子标题</p>
                  <p className="text-2xs text-text-muted mt-1">3小时前</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 底部浮动操作栏 ── */}
      <div className="fixed bottom-0 left-0 right-0 z-30">
        <div className="max-w-2xl mx-auto">
          <div className="mx-3 mb-3 flex items-center gap-2 px-4 py-2.5 bg-white/85 backdrop-blur-xl rounded-2xl shadow-float border border-white/60">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-90 ${
                liked
                  ? 'bg-error/10 text-error'
                  : 'bg-bg-muted/50 text-text-sub hover:bg-bg-muted'
              }`}
            >
              <Heart size={18} className={liked ? 'fill-current' : ''} />
              <span className="text-xs">{likeCount}</span>
            </button>

            <button
              onClick={handleFavorite}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-90 ${
                favorited
                  ? 'bg-warning/10 text-warning'
                  : 'bg-bg-muted/50 text-text-sub hover:bg-bg-muted'
              }`}
            >
              <Bookmark size={18} className={favorited ? 'fill-current' : ''} />
              <span className="text-xs">{favoriteCount}</span>
            </button>

            <button
              onClick={() => {
                const el = scrollRef.current;
                if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-bg-muted/50 text-text-sub text-sm font-medium hover:bg-bg-muted transition-all duration-200 active:scale-90"
            >
              <MessageCircle size={18} />
              <span className="text-xs">{post.comment_count || 0}</span>
            </button>

            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setToast({ message: '链接已复制', type: 'success' });
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-bg-muted/50 text-text-sub text-sm font-medium hover:bg-bg-muted transition-all duration-200 active:scale-90"
            >
              <Share2 size={18} />
            </button>

            <div className="flex-1" />

            <button
              onClick={() => navigate(-1)}
              className="px-4 py-1.5 rounded-xl bg-bg-muted/50 text-text-muted text-xs hover:bg-bg-muted transition-all duration-200"
            >
              <Flag size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ── 灯箱 ── */}
      {lightboxIndex !== null && images.length > 0 && (
        <Lightbox
          images={images}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* ── Toast ── */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default PostDetailPage;
