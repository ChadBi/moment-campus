import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '../services/posts';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';
import {
  MapPin, ImagePlus, X, ChevronRight, ChevronLeft,
  Send, Eye, Clock, Type, FileText, MapPinned,
  Sparkles, CheckCircle2, Hash, Ghost,
  Utensils, PawPrint, Printer, Search, BookOpen,
  Users, Building2, Briefcase, Bus, Heart, MoreHorizontal,
  Camera, CalendarDays, ShieldCheck
} from 'lucide-react';

/* ─── Category Config ──────────────────────────────────────── */
const categories = [
  { id: 1, name: '校园美食', icon: Utensils, color: 'cat-food', lightColor: 'cat-food-light', emoji: '🍜' },
  { id: 2, name: '校园动物', icon: PawPrint, color: 'cat-food', lightColor: 'cat-food-light', emoji: '🐱' },
  { id: 3, name: '打印服务', icon: Printer, color: 'cat-activity', lightColor: 'cat-activity-light', emoji: '🖨️' },
  { id: 4, name: '失物招领', icon: Search, color: 'cat-lost', lightColor: 'cat-lost-light', emoji: '🔍' },
  { id: 5, name: '二手交易', icon: Briefcase, color: 'cat-market', lightColor: 'cat-market-light', emoji: '💰' },
  { id: 6, name: '学习交流', icon: BookOpen, color: 'cat-study', lightColor: 'cat-study-light', emoji: '📚' },
  { id: 7, name: '社团活动', icon: Users, color: 'cat-event', lightColor: 'cat-event-light', emoji: '🎭' },
  { id: 8, name: '校园设施', icon: Building2, color: 'cat-help', lightColor: 'cat-help-light', emoji: '🏫' },
  { id: 9, name: '兼职实习', icon: Briefcase, color: 'cat-market', lightColor: 'cat-market-light', emoji: '💼' },
  { id: 10, name: '校园交通', icon: Bus, color: 'cat-study', lightColor: 'cat-study-light', emoji: '🚌' },
  { id: 11, name: '生活服务', icon: Heart, color: 'cat-activity', lightColor: 'cat-activity-light', emoji: '🏠' },
  { id: 12, name: '其他', icon: MoreHorizontal, color: 'cat-help', lightColor: 'cat-help-light', emoji: '✨' },
];

const campusLocations = [
  { name: '图书馆', lat: '31.2297', lng: '121.4075' },
  { name: '第一食堂', lat: '31.2301', lng: '121.4080' },
  { name: '教学楼A', lat: '31.2295', lng: '121.4070' },
  { name: '体育馆', lat: '31.2305', lng: '121.4085' },
  { name: '学生宿舍1号楼', lat: '31.2310', lng: '121.4090' },
  { name: '行政楼', lat: '31.2290', lng: '121.4065' },
  { name: '实验楼', lat: '31.2298', lng: '121.4078' },
  { name: '操场', lat: '31.2303', lng: '121.4082' },
];

const suggestedTags = ['美食推荐', '寻物启事', '二手转让', '学习搭子', '社团招新', '校园活动', '生活贴士', '求助', '拼车', '租房'];

const STEPS = [
  { label: '分类', icon: Sparkles },
  { label: '地点', icon: MapPinned },
  { label: '内容', icon: FileText },
  { label: '预览', icon: Eye },
];

/* ─── Publish Page ─────────────────────────────────────────── */
const PublishPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category_id: '',
    location_name: '',
    location_lat: '',
    location_lng: '',
    is_anonymous: false,
    tags: [] as string[],
    expire_at: '',
  });
  const [images, setImages] = useState<{ file: File; preview: string; progress: number }[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.title || formData.content || formData.category_id) {
        setAutoSaveStatus('saving');
        setTimeout(() => setAutoSaveStatus('saved'), 800);
        setTimeout(() => setAutoSaveStatus('idle'), 3000);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [formData]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Image handling
  const handleImageFiles = useCallback((files: FileList | File[]) => {
    const fileArr = Array.from(files).slice(0, 9 - images.length);
    fileArr.forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImg = {
          file,
          preview: e.target?.result as string,
          progress: 0,
        };
        setImages(prev => [...prev, newImg]);
        // Simulate upload progress
        let prog = 0;
        const interval = setInterval(() => {
          prog += Math.random() * 30;
          if (prog >= 100) {
            prog = 100;
            clearInterval(interval);
          }
          setImages(prev =>
            prev.map(img =>
              img.file === file ? { ...img, progress: prog } : img
            )
          );
        }, 200);
      };
      reader.readAsDataURL(file);
    });
  }, [images.length]);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) handleImageFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // Tag handling
  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !formData.tags.includes(trimmed) && formData.tags.length < 5) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, trimmed] }));
    }
    setTagInput('');
    setShowTagSuggestions(false);
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const filteredTagSuggestions = suggestedTags.filter(
    t => t.includes(tagInput) && !formData.tags.includes(t)
  );

  // Step navigation
  const canGoNext = () => {
    switch (step) {
      case 0: return !!formData.category_id;
      case 1: return true;
      case 2: return formData.title.length >= 5 && formData.content.length >= 10;
      case 3: return true;
      default: return false;
    }
  };

  const nextStep = () => { if (canGoNext() && step < 3) setStep(s => s + 1); };
  const prevStep = () => { if (step > 0) setStep(s => s - 1); };

  const selectedCategory = categories.find(c => c.id === Number(formData.category_id));

  const handleSubmit = async () => {
    if (!formData.title || !formData.content || !formData.category_id) {
      setToast({ message: '请填写所有必填项', type: 'warning' });
      return;
    }
    setLoading(true);
    try {
      await postsApi.createPost({
        title: formData.title,
        content: formData.content,
        category_id: Number(formData.category_id),
        location_id: 1,
        is_anonymous: formData.is_anonymous,
        tags: formData.tags,
        expire_at: formData.expire_at || undefined,
      });
      setPublishSuccess(true);
      setTimeout(() => navigate('/'), 2500);
    } catch (error: any) {
      const message = error.response?.data?.detail || '发布失败，请稍后重试';
      setToast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Success overlay
  if (publishSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-body/90 backdrop-blur-md">
        <div className="text-center animate-scale-in">
          {/* Confetti dots */}
          <div className="relative w-32 h-32 mx-auto mb-6">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2.5 h-2.5 rounded-full animate-bounce-gentle"
                style={{
                  left: `${16 + Math.cos(i * 30 * Math.PI / 180) * 45}%`,
                  top: `${50 + Math.sin(i * 30 * Math.PI / 180) * 45}%`,
                  backgroundColor: ['#2F7D5A', '#E8925B', '#D4758B', '#5C83B5', '#5BA8A0', '#C4A24E'][i % 6],
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
            <div className="absolute inset-0 flex items-center justify-center">
              <CheckCircle2 size={64} className="text-primary animate-scale-in" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text-main mb-2 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            发布成功！
          </h2>
          <p className="text-text-sub animate-slide-up" style={{ animationDelay: '0.4s' }}>
            你的校园动态已经和大家见面啦 ✨
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-main">发布信息</h1>
          <p className="text-text-sub text-sm mt-1">分享校园生活的每一刻</p>
        </div>
        {/* Auto-save indicator */}
        <div className="flex items-center gap-1.5 text-xs text-text-muted transition-all duration-300">
          {autoSaveStatus === 'saving' && (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse-soft" />
              <span>保存中...</span>
            </>
          )}
          {autoSaveStatus === 'saved' && (
            <>
              <CheckCircle2 size={14} className="text-primary" />
              <span className="text-primary">已自动保存</span>
            </>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === step;
            const isDone = i < step;
            return (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`flex items-center justify-center w-9 h-9 rounded-full transition-all duration-500 ${
                    isDone
                      ? 'bg-primary text-white shadow-warm'
                      : isActive
                      ? 'bg-primary-light text-primary shadow-warm ring-2 ring-primary/20'
                      : 'bg-bg-muted text-text-muted'
                  }`}
                >
                  {isDone ? <CheckCircle2 size={18} /> : <Icon size={18} />}
                </div>
                <span className={`text-sm font-medium transition-colors duration-300 hidden sm:inline ${
                  isActive ? 'text-primary' : isDone ? 'text-text-main' : 'text-text-muted'
                }`}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`w-8 sm:w-12 h-0.5 rounded-full transition-colors duration-500 mx-1 ${
                    isDone ? 'bg-primary' : 'bg-border-light'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
        <div className="p-6 min-h-[420px]">
          {/* Step 0: Category Selection */}
          {step === 0 && (
            <div className="animate-fade-in">
              <h2 className="text-lg font-semibold text-text-main mb-1">选择分类</h2>
              <p className="text-sm text-text-sub mb-5">为你分享的内容找到最合适的归类</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {categories.map((cat, i) => {
                  const isSelected = formData.category_id === String(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleChange('category_id', String(cat.id))}
                      className={`group relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover ${
                        isSelected
                          ? `border-${cat.color} bg-${cat.lightColor} shadow-warm`
                          : 'border-border/40 bg-bg-surface hover:border-border-dark'
                      }`}
                      style={{
                        animationDelay: `${i * 40}ms`,
                        ...(isSelected ? {
                          borderColor: `var(--color-cat-${cat.color.replace('cat-', '')})`,
                          backgroundColor: `var(--color-cat-${cat.color.replace('cat-', '')}-light)`,
                        } : {}),
                      }}
                    >
                      <span className="text-2xl">{cat.emoji}</span>
                      <span className={`text-xs font-medium transition-colors ${
                        isSelected ? 'text-text-main' : 'text-text-sub group-hover:text-text-main'
                      }`}>
                        {cat.name}
                      </span>
                      {isSelected && (
                        <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center animate-scale-in">
                          <CheckCircle2 size={12} className="text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 1: Location Picker */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-lg font-semibold text-text-main mb-1">选择地点</h2>
              <p className="text-sm text-text-sub mb-5">标记信息发生的位置，帮助更多人发现</p>

              {/* Search */}
              <div className="relative mb-4">
                <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="搜索校园地点..."
                  className="w-full h-11 pl-10 pr-4 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              {/* Mini Map Placeholder */}
              <div className="relative w-full h-48 bg-bg-body rounded-xl border border-border/40 mb-4 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <MapPinned size={32} className="mx-auto text-text-muted mb-2" />
                    <p className="text-xs text-text-muted">校园地图</p>
                  </div>
                </div>
                {/* Decorative grid lines */}
                <div className="absolute inset-0 opacity-10">
                  {[...Array(8)].map((_, i) => (
                    <div key={`h${i}`} className="absolute w-full h-px bg-primary" style={{ top: `${(i + 1) * 12.5}%` }} />
                  ))}
                  {[...Array(8)].map((_, i) => (
                    <div key={`v${i}`} className="absolute h-full w-px bg-primary" style={{ left: `${(i + 1) * 12.5}%` }} />
                  ))}
                </div>
                {formData.location_name && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce-gentle">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-float">
                      <MapPin size={16} className="text-white" />
                    </div>
                    <div className="w-2 h-2 bg-primary/40 rounded-full mx-auto mt-0.5" />
                  </div>
                )}
              </div>

              {/* Location Chips */}
              <div className="flex flex-wrap gap-2">
                {campusLocations
                  .filter(loc => !locationSearch || loc.name.includes(locationSearch))
                  .map(loc => {
                    const isSelected = formData.location_name === loc.name;
                    return (
                      <button
                        key={loc.name}
                        onClick={() => {
                          handleChange('location_name', loc.name);
                          handleChange('location_lat', loc.lat);
                          handleChange('location_lng', loc.lng);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          isSelected
                            ? 'bg-primary text-white shadow-warm'
                            : 'bg-bg-body text-text-sub border border-border/40 hover:border-primary/30 hover:text-primary'
                        }`}
                      >
                        <MapPin size={14} />
                        {loc.name}
                      </button>
                    );
                  })}
              </div>

              {/* Custom location input */}
              <div className="mt-4 pt-4 border-t border-border-light">
                <p className="text-xs text-text-muted mb-2">或手动输入地点</p>
                <input
                  type="text"
                  value={formData.location_name}
                  onChange={(e) => handleChange('location_name', e.target.value)}
                  placeholder="例如：图书馆、食堂、教学楼等"
                  className="w-full h-10 px-3 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>
          )}

          {/* Step 2: Content Form */}
          {step === 2 && (
            <div className="animate-fade-in space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-text-main mb-1">编辑内容</h2>
                <p className="text-sm text-text-sub">详细描述你想分享的信息</p>
              </div>

              {/* Title */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-text-main mb-2">
                  <Type size={16} className="text-primary" />
                  标题 <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="请输入标题（5-100字符）"
                  maxLength={100}
                  className="w-full h-11 px-4 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <div className="flex justify-end mt-1">
                  <span className={`text-xs ${formData.title.length < 5 ? 'text-text-muted' : 'text-primary'}`}>
                    {formData.title.length}/100
                  </span>
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-text-main mb-2">
                  <FileText size={16} className="text-primary" />
                  内容 <span className="text-error">*</span>
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => handleChange('content', e.target.value)}
                  placeholder="请输入内容（10-5000字符）"
                  rows={6}
                  maxLength={5000}
                  className="w-full px-4 py-3 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
                <div className="flex justify-end mt-1">
                  <span className={`text-xs ${formData.content.length < 10 ? 'text-text-muted' : 'text-primary'}`}>
                    {formData.content.length}/5000
                  </span>
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-text-main mb-2">
                  <Camera size={16} className="text-primary" />
                  图片 <span className="text-text-muted font-normal">(最多9张)</span>
                </label>
                <div
                  ref={dropRef}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 ${
                    isDragging
                      ? 'border-primary bg-primary-light/50 scale-[1.01]'
                      : 'border-border/60 bg-bg-body hover:border-primary/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => e.target.files && handleImageFiles(e.target.files)}
                    className="hidden"
                  />
                  <ImagePlus size={28} className={`mx-auto mb-2 transition-colors ${isDragging ? 'text-primary' : 'text-text-muted'}`} />
                  <p className="text-sm text-text-sub">拖拽图片到此处，或<span
                    onClick={() => fileInputRef.current?.click()}
                    className="text-primary font-medium cursor-pointer hover:underline"
                  >点击上传</span></p>
                  <p className="text-xs text-text-muted mt-1">支持 JPG、PNG、GIF，单张不超过 5MB</p>
                </div>

                {/* Image Previews */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mt-3">
                    {images.map((img, i) => (
                      <div key={i} className="relative group rounded-xl overflow-hidden border border-border/40 animate-scale-in" style={{ animationDelay: `${i * 60}ms` }}>
                        <img src={img.preview} alt="" className="w-full h-24 object-cover" />
                        {img.progress < 100 && (
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-bg-overlay">
                            <div
                              className="h-full bg-primary transition-all duration-300"
                              style={{ width: `${img.progress}%` }}
                            />
                          </div>
                        )}
                        <button
                          onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 w-5 h-5 bg-bg-overlay/70 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={12} className="text-white" />
                        </button>
                      </div>
                    ))}
                    {images.length < 9 && (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center justify-center h-24 border-2 border-dashed border-border/40 rounded-xl text-text-muted hover:border-primary/30 hover:text-primary transition-all"
                      >
                        <ImagePlus size={24} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-text-main mb-2">
                  <Hash size={16} className="text-primary" />
                  标签 <span className="text-text-muted font-normal">(最多5个)</span>
                </label>
                <div className="relative">
                  <div className="flex flex-wrap gap-2 p-3 bg-bg-body border border-border/60 rounded-xl min-h-[44px] focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                    {formData.tags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-light text-primary rounded-full text-xs font-medium animate-scale-in"
                      >
                        #{tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-primary-dark transition-colors">
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => {
                        setTagInput(e.target.value);
                        setShowTagSuggestions(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && tagInput.trim()) {
                          e.preventDefault();
                          addTag(tagInput);
                        }
                      }}
                      onFocus={() => setShowTagSuggestions(true)}
                      placeholder={formData.tags.length === 0 ? '输入标签后按回车添加' : ''}
                      className="flex-1 min-w-[100px] bg-transparent text-sm text-text-main placeholder:text-text-muted focus:outline-none"
                    />
                  </div>
                  {/* Tag Suggestions */}
                  {showTagSuggestions && filteredTagSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-bg-surface border border-border/60 rounded-xl shadow-float py-1 animate-slide-down">
                      {filteredTagSuggestions.map(tag => (
                        <button
                          key={tag}
                          onClick={() => addTag(tag)}
                          className="w-full text-left px-3 py-2 text-sm text-text-sub hover:bg-primary-light hover:text-primary transition-colors"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Validity Period */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-text-main mb-2">
                  <CalendarDays size={16} className="text-primary" />
                  有效期
                </label>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { label: '1天', value: '1' },
                    { label: '3天', value: '3' },
                    { label: '7天', value: '7' },
                    { label: '30天', value: '30' },
                    { label: '自定义', value: 'custom' },
                  ].map(opt => {
                    const isActive = formData.expire_at === opt.value || (opt.value === 'custom' && formData.expire_at && !['1','3','7','30'].includes(formData.expire_at));
                    return (
                      <button
                        key={opt.value}
                        onClick={() => handleChange('expire_at', opt.value === 'custom' ? '' : opt.value)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          isActive
                            ? 'bg-primary text-white shadow-warm'
                            : 'bg-bg-body text-text-sub border border-border/40 hover:border-primary/30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {formData.expire_at === '' && (
                  <input
                    type="date"
                    onChange={(e) => handleChange('expire_at', e.target.value)}
                    className="mt-2 w-full h-10 px-3 bg-bg-body border border-border/60 rounded-xl text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                )}
              </div>

              {/* Anonymous Toggle */}
              <div className="flex items-center justify-between p-4 bg-bg-body rounded-xl border border-border/40">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${
                    formData.is_anonymous ? 'bg-primary-light' : 'bg-bg-muted'
                  }`}>
                    <Ghost size={20} className={formData.is_anonymous ? 'text-primary' : 'text-text-muted'} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-main">匿名发布</p>
                    <p className="text-xs text-text-muted">其他人将看不到你的昵称</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('is_anonymous', !formData.is_anonymous)}
                  className={`relative w-12 h-7 rounded-full transition-colors duration-300 ${
                    formData.is_anonymous ? 'bg-primary' : 'bg-border'
                  }`}
                >
                  <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-transform duration-300 ${
                    formData.is_anonymous ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`} style={{
                    transform: formData.is_anonymous ? 'translateX(22px)' : 'translateX(2px)'
                  }} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Preview */}
          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="text-lg font-semibold text-text-main mb-1">预览发布</h2>
              <p className="text-sm text-text-sub mb-5">确认信息无误后点击发布</p>

              <div className="bg-bg-body rounded-xl border border-border/40 p-5">
                {/* Category & Location */}
                <div className="flex items-center gap-2 mb-3">
                  {selectedCategory && (
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: `var(--color-cat-${selectedCategory.color.replace('cat-', '')}-light)`,
                        color: `var(--color-cat-${selectedCategory.color.replace('cat-', '')})`,
                      }}
                    >
                      {selectedCategory.emoji} {selectedCategory.name}
                    </span>
                  )}
                  {formData.location_name && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-light text-primary rounded-full text-xs font-medium">
                      <MapPin size={12} /> {formData.location_name}
                    </span>
                  )}
                  {formData.is_anonymous && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-bg-muted text-text-muted rounded-full text-xs font-medium">
                      <Ghost size={12} /> 匿名
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-text-main mb-2">{formData.title}</h3>

                {/* Content */}
                <p className="text-sm text-text-sub whitespace-pre-wrap mb-4 leading-relaxed">{formData.content}</p>

                {/* Images Preview */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {images.map((img, i) => (
                      <img key={i} src={img.preview} alt="" className="w-full h-24 object-cover rounded-lg" />
                    ))}
                  </div>
                )}

                {/* Tags */}
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {formData.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-primary-light text-primary rounded-full text-xs">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-text-muted pt-3 border-t border-border-light">
                  {formData.expire_at && (
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> 有效期：{formData.expire_at === '1' ? '1天' : formData.expire_at === '3' ? '3天' : formData.expire_at === '7' ? '7天' : formData.expire_at === '30' ? '30天' : formData.expire_at}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <ShieldCheck size={12} /> 待审核
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-bg-paper border-t border-border-light">
          <Button
            variant="text"
            size="md"
            onClick={prevStep}
            disabled={step === 0}
            icon={<ChevronLeft size={16} />}
          >
            上一步
          </Button>
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-primary' : i < step ? 'bg-primary/50' : 'bg-border'
                }`}
              />
            ))}
          </div>
          {step < 3 ? (
            <Button
              variant="primary"
              size="md"
              onClick={nextStep}
              disabled={!canGoNext()}
              icon={<ChevronRight size={16} />}
            >
              下一步
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={handleSubmit}
              loading={loading}
              icon={<Send size={16} />}
            >
              发布
            </Button>
          )}
        </div>
      </div>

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
