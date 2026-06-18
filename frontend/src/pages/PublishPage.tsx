import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '../services/posts';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Toast } from '../components/ui/Toast';
import { MapPin } from 'lucide-react';

const PublishPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category_id: '',
    location_name: '',
    location_lat: '',
    location_lng: '',
    is_anonymous: false,
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content || !formData.category_id) {
      setToast({ message: '请填写所有必填项', type: 'warning' });
      return;
    }

    if (formData.title.length < 5 || formData.title.length > 100) {
      setToast({ message: '标题长度必须在5-100字符之间', type: 'warning' });
      return;
    }

    if (formData.content.length < 10 || formData.content.length > 5000) {
      setToast({ message: '内容长度必须在10-5000字符之间', type: 'warning' });
      return;
    }

    setLoading(true);
    try {
      await postsApi.createPost({
        title: formData.title,
        content: formData.content,
        category_id: Number(formData.category_id),
        location_id: 1, // 默认地点，实际应让用户选择
        is_anonymous: formData.is_anonymous,
      });
      setToast({ message: '发布成功', type: 'success' });
      setTimeout(() => navigate('/'), 1000);
    } catch (error: any) {
      const message = error.response?.data?.detail || '发布失败，请稍后重试';
      setToast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-main">发布信息</h1>
        <p className="text-text-sub text-sm mt-1">分享校园生活的每一刻</p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="标题"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="请输入标题（5-100字符）"
            required
          />

          <div>
            <label className="block text-sm font-medium text-text-main mb-2">
              分类 <span className="text-error">*</span>
            </label>
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              className="w-full h-10 px-3 bg-bg-surface border border-border rounded-md text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              required
            >
              <option value="">请选择分类</option>
              <option value="1">校园美食</option>
              <option value="2">校园动物</option>
              <option value="3">打印服务</option>
              <option value="4">失物招领</option>
              <option value="5">二手交易</option>
              <option value="6">学习交流</option>
              <option value="7">社团活动</option>
              <option value="8">校园设施</option>
              <option value="9">兼职实习</option>
              <option value="10">校园交通</option>
              <option value="11">生活服务</option>
              <option value="12">其他</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-main mb-2">
              内容 <span className="text-error">*</span>
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="请输入内容（10-5000字符）"
              rows={8}
              className="w-full px-3 py-2 bg-bg-surface border border-border rounded-md text-sm text-text-main placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              required
            />
          </div>

          <Input
            label="地点名称"
            name="location_name"
            type="text"
            value={formData.location_name}
            onChange={handleChange}
            placeholder="例如：图书馆、食堂、教学楼等"
            icon={<MapPin size={18} />}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="纬度"
              name="location_lat"
              type="number"
              value={formData.location_lat}
              onChange={handleChange}
              placeholder="例如：31.2297"
              step="0.0001"
            />
            <Input
              label="经度"
              name="location_lng"
              type="number"
              value={formData.location_lng}
              onChange={handleChange}
              placeholder="例如：121.4075"
              step="0.0001"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_anonymous"
              checked={formData.is_anonymous}
              onChange={handleChange}
              className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
            />
            <label className="text-sm text-text-main">匿名发布</label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="flex-1"
            >
              发布
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => navigate(-1)}
            >
              取消
            </Button>
          </div>
        </form>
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

export default PublishPage;
