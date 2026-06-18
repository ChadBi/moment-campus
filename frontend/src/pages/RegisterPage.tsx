import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { authApi } from '../services/auth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';
import { Mail, Lock, User, Eye, EyeOff, Leaf, BookOpen, TreePine, GraduationCap, Check, Sparkles } from 'lucide-react';

type Step = 1 | 2;

const getPasswordStrength = (password: string): { score: number; label: string; color: string } => {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: '弱', color: 'bg-error' };
  if (score <= 2) return { score: 2, label: '一般', color: 'bg-warning' };
  if (score <= 3) return { score: 3, label: '中等', color: 'bg-warning-dark' };
  if (score <= 4) return { score: 4, label: '强', color: 'bg-primary' };
  return { score: 5, label: '很强', color: 'bg-primary-dark' };
};

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState({
    email: '',
    nickname: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const passwordStrength = useMemo(() => getPasswordStrength(formData.password), [formData.password]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError(null);
    // Clear field error on change
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.email) {
      errors.email = '请输入邮箱';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '邮箱格式不正确';
    }
    if (!formData.nickname) {
      errors.nickname = '请输入昵称';
    } else if (formData.nickname.length < 2) {
      errors.nickname = '昵称至少2个字符';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.password) {
      errors.password = '请输入密码';
    } else if (formData.password.length < 6) {
      errors.password = '密码至少6位';
    }
    if (!formData.confirmPassword) {
      errors.confirmPassword = '请确认密码';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = '两次密码不一致';
    }
    if (!formData.agreeTerms) {
      setError('请阅读并同意用户协议');
      return false;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    setStep(1);
    setError(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setLoading(true);
    setError(null);
    try {
      const response = await authApi.register({
        email: formData.email,
        nickname: formData.nickname,
        password: formData.password,
        school_id: 1,
      });
      setAuth(response.user, response.access_token, response.refresh_token);
      setRegisterSuccess(true);
      setToast({ message: '注册成功，欢迎加入！', type: 'success' });
      setTimeout(() => navigate('/'), 1500);
    } catch (err: any) {
      const message = err.response?.data?.detail || '注册失败，请稍后重试';
      setError(message);
      setToast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Success animation overlay
  if (registerSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-body">
        <div className="text-center animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-primary animate-bounce-gentle" />
          </div>
          <h2 className="text-2xl font-bold text-text-main mb-2">注册成功！</h2>
          <p className="text-text-sub text-sm">欢迎加入此刻校园，正在跳转...</p>
          <div className="mt-6">
            <div className="w-48 h-1 rounded-full bg-border/50 mx-auto overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60 animate-shimmer" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-bg-body">
      {/* ── Left: Decorative Illustration Area ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-grad-forest">
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(126,196,158,0.25),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(79,168,122,0.2),transparent_50%)]" />

        {/* Floating decorative shapes */}
        <div className="absolute top-[10%] right-[20%] animate-float" style={{ animationDelay: '0s' }}>
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm -rotate-12 border border-white/20" />
        </div>
        <div className="absolute top-[35%] left-[15%] animate-float" style={{ animationDelay: '1.2s' }}>
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20" />
        </div>
        <div className="absolute bottom-[20%] right-[25%] animate-float" style={{ animationDelay: '0.6s' }}>
          <div className="w-18 h-18 rounded-3xl bg-white/8 backdrop-blur-sm rotate-[15deg] border border-white/15" />
        </div>
        <div className="absolute top-[60%] right-[10%] animate-float" style={{ animationDelay: '1.8s' }}>
          <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm rotate-45 border border-white/20" />
        </div>
        <div className="absolute bottom-[40%] left-[30%] animate-float" style={{ animationDelay: '2.2s' }}>
          <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm rotate-[30deg] border border-white/15" />
        </div>

        {/* Floating icons */}
        <div className="absolute top-[22%] left-[35%] animate-bounce-gentle" style={{ animationDelay: '0.4s' }}>
          <Leaf className="w-7 h-7 text-white/30" />
        </div>
        <div className="absolute top-[50%] right-[15%] animate-bounce-gentle" style={{ animationDelay: '0.9s' }}>
          <BookOpen className="w-8 h-8 text-white/25" />
        </div>
        <div className="absolute bottom-[30%] left-[18%] animate-bounce-gentle" style={{ animationDelay: '1.4s' }}>
          <TreePine className="w-9 h-9 text-white/20" />
        </div>
        <div className="absolute top-[75%] left-[50%] animate-bounce-gentle" style={{ animationDelay: '0.7s' }}>
          <GraduationCap className="w-7 h-7 text-white/25" />
        </div>

        {/* Dotted pattern overlay */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center px-16 text-white">
          <div className="animate-slide-up">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Leaf className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">此刻校园</h1>
                <p className="text-white/60 text-xs tracking-widest mt-0.5">MOMENT CAMPUS</p>
              </div>
            </div>

            <h2 className="text-4xl font-bold leading-tight mb-4">
              开启你的<br />
              <span className="text-white/80">校园之旅</span>
            </h2>
            <p className="text-white/60 text-base leading-relaxed max-w-sm">
              注册账号，加入数千名同学的校园社区，发现身边的精彩。
            </p>

            {/* Testimonial card */}
            <div className="mt-10 p-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 max-w-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-medium">
                  林
                </div>
                <div>
                  <p className="text-sm font-medium text-white/90">林同学</p>
                  <p className="text-xs text-white/50">计算机学院 · 大三</p>
                </div>
              </div>
              <p className="text-sm text-white/70 leading-relaxed">
                "在校园里捡到了饭卡，通过此刻校园半小时就找到了失主，太方便了！"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right: Register Form ── */}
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
          <div className="mb-6 animate-slide-up">
            <h2 className="text-2xl font-bold text-text-main mb-2">创建账号 ✨</h2>
            <p className="text-text-sub text-sm">加入此刻校园，开始你的校园之旅</p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-3 mb-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            {[
              { num: 1, label: '账号信息' },
              { num: 2, label: '设置密码' },
            ].map((s, i) => (
              <React.Fragment key={s.num}>
                <button
                  onClick={() => s.num < step && setStep(s.num as Step)}
                  className={`flex items-center gap-2 transition-all duration-300 ${s.num < step ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                      step > s.num
                        ? 'bg-primary text-white scale-100'
                        : step === s.num
                        ? 'bg-primary text-white shadow-glow scale-105'
                        : 'bg-border/60 text-text-muted'
                    }`}
                  >
                    {step > s.num ? <Check size={16} /> : s.num}
                  </div>
                  <span className={`text-sm transition-colors duration-300 ${
                    step >= s.num ? 'text-text-main font-medium' : 'text-text-muted'
                  }`}>
                    {s.label}
                  </span>
                </button>
                {i === 0 && (
                  <div className={`flex-1 h-0.5 rounded-full transition-all duration-500 ${
                    step > 1 ? 'bg-primary' : 'bg-border/60'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step 1: Account Info */}
          {step === 1 && (
            <div className="space-y-5 animate-slide-in-right">
              <Input
                label="邮箱"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="请输入邮箱"
                icon={<Mail size={18} />}
                error={fieldErrors.email}
                required
              />

              <Input
                label="昵称"
                name="nickname"
                type="text"
                value={formData.nickname}
                onChange={handleChange}
                placeholder="给自己取个名字吧"
                icon={<User size={18} />}
                error={fieldErrors.nickname}
                required
              />

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error-light border border-error/20 text-error text-sm animate-wiggle">
                  <div className="w-5 h-5 rounded-full bg-error/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs">!</span>
                  </div>
                  {error}
                </div>
              )}

              <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleNextStep}
              >
                下一步
              </Button>

              <div className="mt-6 text-center text-sm">
                <span className="text-text-sub">已有账号？</span>
                <Link
                  to="/login"
                  className="text-primary font-medium ml-1.5 hover:text-primary-dark transition-all duration-200 hover:underline underline-offset-2 inline-block hover:translate-x-0.5"
                >
                  立即登录 →
                </Link>
              </div>
            </div>
          )}

          {/* Step 2: Password */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-5 animate-slide-in-right">
              <div className="relative">
                <Input
                  label="密码"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="请输入密码（至少6位）"
                  icon={<Lock size={18} />}
                  error={fieldErrors.password}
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

              {/* Password strength indicator */}
              {formData.password && (
                <div className="animate-fade-in">
                  <div className="flex gap-1.5 mb-1.5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                          level <= passwordStrength.score
                            ? passwordStrength.color
                            : 'bg-border/40'
                        }`}
                        style={{ transitionDelay: `${level * 50}ms` }}
                      />
                    ))}
                  </div>
                  <p className={`text-xs transition-colors duration-300 ${
                    passwordStrength.score <= 2 ? 'text-error' :
                    passwordStrength.score <= 3 ? 'text-warning' : 'text-primary'
                  }`}>
                    密码强度：{passwordStrength.label}
                  </p>
                </div>
              )}

              <div className="relative">
                <Input
                  label="确认密码"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="请再次输入密码"
                  icon={<Lock size={18} />}
                  error={fieldErrors.confirmPassword}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-[22px] text-text-muted hover:text-text-sub transition-colors duration-200"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Password match indicator */}
              {formData.confirmPassword && (
                <div className="animate-fade-in">
                  {formData.password === formData.confirmPassword ? (
                    <p className="text-xs text-primary flex items-center gap-1">
                      <Check size={14} /> 密码一致
                    </p>
                  ) : (
                    <p className="text-xs text-error">密码不一致</p>
                  )}
                </div>
              )}

              {/* Terms checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer group">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleChange}
                    className="peer sr-only"
                  />
                  <div className="w-4.5 h-4.5 rounded-md border-2 border-border group-hover:border-primary/40 transition-colors duration-200 peer-checked:bg-primary peer-checked:border-primary flex items-center justify-center">
                    {formData.agreeTerms && (
                      <svg className="w-3 h-3 text-white animate-scale-in" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-xs text-text-sub leading-relaxed group-hover:text-text-main transition-colors duration-200">
                  我已阅读并同意{' '}
                  <button type="button" className="text-primary hover:underline underline-offset-2">用户协议</button>
                  {' '}和{' '}
                  <button type="button" className="text-primary hover:underline underline-offset-2">隐私政策</button>
                </span>
              </label>

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error-light border border-error/20 text-error text-sm animate-wiggle">
                  <div className="w-5 h-5 rounded-full bg-error/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs">!</span>
                  </div>
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={handlePrevStep}
                  className="flex-shrink-0"
                >
                  上一步
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  className="flex-1"
                >
                  {loading ? '注册中...' : '注 册'}
                </Button>
              </div>
            </form>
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

export default RegisterPage;
