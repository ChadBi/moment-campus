import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { authApi } from '../services/auth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';
import { Mail, Lock, Eye, EyeOff, Leaf, BookOpen, TreePine, GraduationCap } from 'lucide-react';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.email || !formData.password) {
      setError('请填写所有必填项');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.login({ email: formData.email, password: formData.password });
      setAuth(response.user, response.access_token, response.refresh_token);
      setToast({ message: '登录成功，欢迎回来！', type: 'success' });
      setTimeout(() => navigate('/'), 800);
    } catch (err: any) {
      const message = err.response?.data?.detail || '登录失败，请检查邮箱和密码';
      setError(message);
      setToast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg-body">
      {/* ── Left: Decorative Illustration Area ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-primary-800">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(126,196,158,0.3),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(79,168,122,0.2),transparent_50%)]" />

        {/* Floating decorative shapes */}
        <div className="absolute top-[12%] left-[15%] animate-float" style={{ animationDelay: '0s' }}>
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm rotate-12 border border-white/20" />
        </div>
        <div className="absolute top-[28%] right-[18%] animate-float" style={{ animationDelay: '1s' }}>
          <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20" />
        </div>
        <div className="absolute bottom-[25%] left-[25%] animate-float" style={{ animationDelay: '2s' }}>
          <div className="w-20 h-20 rounded-3xl bg-white/8 backdrop-blur-sm -rotate-12 border border-white/15" />
        </div>
        <div className="absolute top-[55%] right-[30%] animate-float" style={{ animationDelay: '0.5s' }}>
          <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm rotate-45 border border-white/20" />
        </div>
        <div className="absolute bottom-[15%] right-[15%] animate-float" style={{ animationDelay: '1.5s' }}>
          <div className="w-14 h-14 rounded-2xl bg-white/8 backdrop-blur-sm rotate-[20deg] border border-white/15" />
        </div>

        {/* Floating icons */}
        <div className="absolute top-[18%] left-[40%] animate-bounce-gentle" style={{ animationDelay: '0.3s' }}>
          <Leaf className="w-8 h-8 text-white/30" />
        </div>
        <div className="absolute top-[45%] left-[12%] animate-bounce-gentle" style={{ animationDelay: '0.8s' }}>
          <BookOpen className="w-7 h-7 text-white/25" />
        </div>
        <div className="absolute bottom-[35%] right-[20%] animate-bounce-gentle" style={{ animationDelay: '1.2s' }}>
          <TreePine className="w-9 h-9 text-white/20" />
        </div>
        <div className="absolute top-[70%] left-[55%] animate-bounce-gentle" style={{ animationDelay: '0.6s' }}>
          <GraduationCap className="w-8 h-8 text-white/25" />
        </div>

        {/* Dotted pattern overlay */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center px-16 text-white">
          <div className="animate-slide-up">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Leaf className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">此刻校园</h1>
                <p className="text-white/60 text-xs tracking-widest mt-0.5">MOMENT CAMPUS</p>
              </div>
            </div>

            {/* Tagline */}
            <h2 className="text-4xl font-bold leading-tight mb-4">
              记录校园<br />
              <span className="text-white/80">每一刻美好</span>
            </h2>
            <p className="text-white/60 text-base leading-relaxed max-w-sm">
              在这里分享校园生活、发现周边美食、寻找失物招领，让每一天都充满惊喜与温暖。
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 mt-8">
              {['美食探店', '活动发现', '失物招领', '学习互助'].map((tag, i) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-white/80 text-sm border border-white/15 animate-fade-in"
                  style={{ animationDelay: `${0.3 + i * 0.1}s` }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right: Login Form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative">
        {/* Mobile background pattern */}
        <div className="absolute inset-0 lg:hidden opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle, #2F7D5A 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-text-main">此刻校园</h1>
              <p className="text-text-muted text-2xs">MOMENT CAMPUS</p>
            </div>
          </div>

          {/* Header */}
          <div className="mb-8 animate-slide-up">
            <h2 className="text-2xl font-bold text-text-main mb-2">欢迎回来 👋</h2>
            <p className="text-text-sub text-sm">登录你的账号，继续探索校园</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <Input
              label="邮箱"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="请输入邮箱"
              icon={<Mail size={18} />}
              required
            />

            <div className="relative">
              <Input
                label="密码"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="请输入密码"
                icon={<Lock size={18} />}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[22px] text-text-muted hover:text-text-sub transition-colors duration-200"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={formData.remember}
                    onChange={handleChange}
                    className="peer sr-only"
                  />
                  <div className="w-4.5 h-4.5 rounded-md border-2 border-border group-hover:border-primary/40 transition-colors duration-200 peer-checked:bg-primary peer-checked:border-primary flex items-center justify-center">
                    {formData.remember && (
                      <svg className="w-3 h-3 text-white animate-scale-in" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-text-sub group-hover:text-text-main transition-colors duration-200">记住我</span>
              </label>
              <button type="button" className="text-sm text-primary hover:text-primary-dark transition-colors duration-200 hover:underline underline-offset-2">
                忘记密码？
              </button>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error-light border border-error/20 text-error text-sm animate-wiggle">
                <div className="w-5 h-5 rounded-full bg-error/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs">!</span>
                </div>
                {error}
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              {loading ? '登录中...' : '登 录'}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-7 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/60" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-bg-body text-text-muted">其他登录方式</span>
            </div>
          </div>

          {/* Social login buttons */}
          <div className="grid grid-cols-3 gap-3 animate-fade-in" style={{ animationDelay: '0.25s' }}>
            {[
              { name: '微信', color: 'hover:bg-[#07C160]/10 hover:border-[#07C160]/30', icon: (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm3.97 3.258c-2.031 0-3.898.727-5.309 1.916-1.39 1.171-2.229 2.834-2.229 4.675 0 1.842.839 3.505 2.229 4.676a7.44 7.44 0 0 0 2.09 1.2.634.634 0 0 1 .424-.013l1.387.812a.238.238 0 0 0 .122.04c.117 0 .212-.097.212-.215 0-.053-.021-.105-.035-.156l-.284-1.078a.43.43 0 0 1 .155-.484c1.337-.984 2.192-2.448 2.192-4.082 0-1.634-.855-3.098-2.192-4.082a.43.43 0 0 1-.155-.484l.284-1.078c.014-.051.035-.103.035-.156 0-.118-.095-.215-.212-.215a.238.238 0 0 0-.122.04l-1.387.812a.634.634 0 0 1-.424-.013 7.44 7.44 0 0 0-2.09-.32zm-1.86 3.3c.467 0 .846.385.846.86a.853.853 0 0 1-.846.858.853.853 0 0 1-.846-.859c0-.474.379-.858.846-.858zm4.244 0c.467 0 .846.385.846.86a.853.853 0 0 1-.846.858.853.853 0 0 1-.846-.859c0-.474.38-.858.846-.858z"/>
                </svg>
              )},
              { name: 'QQ', color: 'hover:bg-[#12B7F5]/10 hover:border-[#12B7F5]/30', icon: (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 13.2c-.28 1.12-.88 2-1.68 2.56.32.36.52.84.52 1.36 0 .72-.4 1.36-1 1.72-.08.04-.16.08-.24.12-.56.24-1.2.36-1.88.36-.88 0-1.68-.24-2.28-.68-.08-.04-.16-.12-.24-.16-.6-.36-1-.96-1-1.68 0-.44.16-.84.4-1.16-.88-.52-1.56-1.36-1.88-2.44-.36.08-.72.12-1.08.12-1.2 0-2.28-.48-2.96-1.24-.52-.56-.8-1.28-.8-2.04 0-2 2.08-3.64 4.64-3.64.4 0 .8.04 1.16.12C10.04 7.52 10.96 7.2 12 7.2s1.96.32 2.76.88c.36-.08.76-.12 1.16-.12 2.56 0 4.64 1.64 4.64 3.64 0 .76-.28 1.48-.8 2.04-.68.76-1.76 1.24-2.96 1.24-.24 0-.48-.04-.72-.08l-.44.4z"/>
                </svg>
              )},
              { name: '手机', color: 'hover:bg-primary/10 hover:border-primary/30', icon: (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
                </svg>
              )},
            ].map((social) => (
              <button
                key={social.name}
                type="button"
                className={`flex items-center justify-center gap-2 h-11 rounded-xl border border-border/60 bg-bg-surface text-text-sub text-sm font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${social.color}`}
              >
                {social.icon}
              </button>
            ))}
          </div>

          {/* Register link */}
          <div className="mt-8 text-center text-sm animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <span className="text-text-sub">还没有账号？</span>
            <Link
              to="/register"
              className="text-primary font-medium ml-1.5 hover:text-primary-dark transition-all duration-200 hover:underline underline-offset-2 inline-block hover:translate-x-0.5"
            >
              立即注册 →
            </Link>
          </div>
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

export default LoginPage;
