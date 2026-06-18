import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { postsApi } from '../services/posts';
import { commentsApi } from '../services/comments';
import { interactionsApi } from '../services/interactions';
import type { Post, Comment } from '../types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Loading } from '../components/ui/Loading';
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
} from 'lucide-react';

const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuthStore();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);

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
      setPost(response as Post);
    } catch (error) {
      console.error('加载帖子失败:', error);
      setToast({ message: '加载帖子失败', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const response = await commentsApi.getComments(Number(id));
      setComments(response.items || []);
    } catch (error) {
      console.error('加载评论失败:', error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      setToast({ message: '请先登录', type: 'warning' });
      return;
    }
    try {
      await interactionsApi.likePost(Number(id));
      loadPost();
      setToast({ message: '点赞成功', type: 'success' });
    } catch (error) {
      setToast({ message: '操作失败', type: 'error' });
    }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      setToast({ message: '请先登录', type: 'warning' });
      return;
    }
    try {
      await interactionsApi.favoritePost(Number(id));
      setToast({ message: '收藏成功', type: 'success' });
    } catch (error) {
      setToast({ message: '操作失败', type: 'error' });
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setToast({ message: '请先登录', type: 'warning' });
      return;
    }
    if (!commentText.trim()) {
      setToast({ message: '请输入评论内容', type: 'warning' });
      return;
    }
    try {
      setSubmitting(true);
      await commentsApi.createComment(Number(id), commentText);
      setCommentText('');
      loadComments();
      loadPost();
      setToast({ message: '评论成功', type: 'success' });
    } catch (error) {
      setToast({ message: '评论失败', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Loading text="加载中..." />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 text-center text-text-sub">
        <p>帖子不存在</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <Card padding="md" className="mb-4">
        <div className="flex items-start gap-3 mb-4">
          <Avatar
            src={post.author?.avatar_url}
            fallback={post.author?.nickname?.[0] || '?'}
            size="md"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-text-main">
                {post.author?.nickname || '匿名用户'}
              </span>
              <Badge variant="default">{post.category?.name || '未分类'}</Badge>
            </div>
            <div className="flex items-center gap-3 text-xs text-text-sub">
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                {post.location?.name || '未知地点'}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {formatDate(post.created_at)}
              </span>
            </div>
          </div>
        </div>

        <h1 className="text-xl font-bold text-text-main mb-3">{post.title}</h1>
        <p className="text-text-main mb-4 whitespace-pre-wrap">{post.content}</p>

        <div className="flex items-center gap-4 pt-4 border-t border-border text-sm text-text-sub">
          <span className="flex items-center gap-1">
            <Eye size={16} />
            {post.view_count || 0}
          </span>
          <span className="flex items-center gap-1">
            <Heart size={16} />
            {post.like_count || 0}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle size={16} />
            {post.comment_count || 0}
          </span>
          <span className="flex items-center gap-1">
            <Bookmark size={16} />
            {post.favorite_count || 0}
          </span>
        </div>
      </Card>

      <div className="flex gap-2 mb-6">
        <Button variant="secondary" size="sm" onClick={handleLike} icon={<Heart size={16} />}>
          点赞
        </Button>
        <Button variant="secondary" size="sm" onClick={handleFavorite} icon={<Bookmark size={16} />}>
          收藏
        </Button>
        <Button variant="secondary" size="sm" icon={<Share2 size={16} />}>
          分享
        </Button>
        <Button variant="secondary" size="sm" icon={<Flag size={16} />}>
          举报
        </Button>
      </div>

      <Card padding="md" className="mb-4">
        <h2 className="font-semibold text-text-main mb-4">评论 ({comments.length})</h2>

        {isAuthenticated ? (
          <form onSubmit={handleComment} className="mb-6">
            <div className="flex gap-2">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="写下你的评论..."
                className="flex-1"
              />
              <Button type="submit" loading={submitting}>
                发布
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-4 text-text-sub text-sm mb-6">
            请先登录后再评论
          </div>
        )}

        <div className="space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-8 text-text-sub">
              <p>暂无评论，快来抢沙发吧！</p>
            </div>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="flex gap-3">
                <Avatar
                  src={comment.author?.avatar_url}
                  fallback={comment.author?.nickname?.[0] || '?'}
                  size="sm"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-text-main text-sm">
                      {comment.author?.nickname || '匿名用户'}
                    </span>
                    <span className="text-xs text-text-sub">
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                  <p className="text-text-main text-sm">{comment.content}</p>
                </div>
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

export default PostDetailPage;
