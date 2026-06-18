import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

/* ─── Floating Leaf Component ─── */
const Leaf: React.FC<{ delay: number; left: string; size: number; duration: number; rotation: number }> = ({
  delay, left, size, duration, rotation
}) => (
  <div
    className="absolute animate-float pointer-events-none"
    style={{
      left,
      top: `${10 + Math.random() * 30}%`,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }}
  >
    <svg
      width={size}
      height={size * 1.4}
      viewBox="0 0 30 42"
      fill="none"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path
        d="M15 0C15 0 28 12 28 24C28 33 22 42 15 42C8 42 2 33 2 24C2 12 15 0 15 0Z"
        fill="currentColor"
        className="text-primary/20"
      />
      <path
        d="M15 8V36"
        stroke="currentColor"
        className="text-primary/30"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-body relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-cat-market/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/3 w-32 h-32 bg-cat-activity/5 rounded-full blur-3xl" />

        {/* Floating leaves */}
        <Leaf delay={0} left="8%" size={18} duration={4} rotation={-20} />
        <Leaf delay={0.8} left="22%" size={14} duration={3.5} rotation={15} />
        <Leaf delay={1.5} left="75%" size={20} duration={4.5} rotation={-35} />
        <Leaf delay={2.2} left="85%" size={12} duration={3.8} rotation={25} />
        <Leaf delay={0.5} left="60%" size={16} duration={4.2} rotation={-10} />
        <Leaf delay={1.8} left="40%" size={10} duration={3.2} rotation={40} />
        <Leaf delay={2.8} left="92%" size={15} duration={3.6} rotation={-45} />

        {/* Ground grass */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-primary/5 to-transparent" />
        <svg className="absolute bottom-0 left-0 right-0 w-full" height="40" viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path
            d="M0 40 L0 28 Q60 10 120 28 Q180 40 240 25 Q300 12 360 28 Q420 38 480 22 Q540 8 600 26 Q660 36 720 20 Q780 6 840 24 Q900 34 960 18 Q1020 4 1080 22 Q1140 32 1200 16 Q1260 2 1320 20 Q1380 30 1440 24 L1440 40 Z"
            fill="currentColor"
            className="text-primary/8"
          />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-md mx-auto animate-fade-in">
        {/* 404 Illustration */}
        <div className="relative mb-8">
          {/* Campus building silhouette */}
          <svg className="mx-auto w-64 h-40" viewBox="0 0 256 160" fill="none">
            {/* Sky line */}
            <rect x="0" y="130" width="256" height="30" fill="currentColor" className="text-primary/5" />

            {/* Building 1 - Library */}
            <rect x="30" y="60" width="50" height="70" rx="3" fill="currentColor" className="text-primary/15" />
            <rect x="38" y="70" width="10" height="12" rx="1" fill="currentColor" className="text-primary/25" />
            <rect x="52" y="70" width="10" height="12" rx="1" fill="currentColor" className="text-primary/25" />
            <rect x="38" y="88" width="10" height="12" rx="1" fill="currentColor" className="text-primary/25" />
            <rect x="52" y="88" width="10" height="12" rx="1" fill="currentColor" className="text-primary/25" />
            <rect x="44" y="110" width="12" height="20" rx="2" fill="currentColor" className="text-primary/20" />
            {/* Roof */}
            <path d="M25 60 L55 40 L85 60" fill="currentColor" className="text-primary/20" />

            {/* Building 2 - Tower */}
            <rect x="100" y="40" width="35" height="90" rx="3" fill="currentColor" className="text-primary/12" />
            <rect x="108" y="50" width="8" height="10" rx="1" fill="currentColor" className="text-primary/22" />
            <rect x="120" y="50" width="8" height="10" rx="1" fill="currentColor" className="text-primary/22" />
            <rect x="108" y="66" width="8" height="10" rx="1" fill="currentColor" className="text-primary/22" />
            <rect x="120" y="66" width="8" height="10" rx="1" fill="currentColor" className="text-primary/22" />
            <rect x="108" y="82" width="8" height="10" rx="1" fill="currentColor" className="text-primary/22" />
            <rect x="120" y="82" width="8" height="10" rx="1" fill="currentColor" className="text-primary/22" />
            {/* Clock */}
            <circle cx="117.5" cy="48" r="6" fill="currentColor" className="text-primary/20" />
            <line x1="117.5" y1="48" x2="117.5" y2="44" stroke="currentColor" className="text-primary/40" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="117.5" y1="48" x2="120" y2="48" stroke="currentColor" className="text-primary/40" strokeWidth="1" strokeLinecap="round" />
            {/* Spire */}
            <path d="M117.5 25 L112 40 L123 40 Z" fill="currentColor" className="text-primary/18" />

            {/* Building 3 - Modern */}
            <rect x="155" y="75" width="60" height="55" rx="3" fill="currentColor" className="text-primary/10" />
            <rect x="162" y="82" width="14" height="10" rx="1" fill="currentColor" className="text-primary/20" />
            <rect x="180" y="82" width="14" height="10" rx="1" fill="currentColor" className="text-primary/20" />
            <rect x="198" y="82" width="10" height="10" rx="1" fill="currentColor" className="text-primary/20" />
            <rect x="162" y="98" width="14" height="10" rx="1" fill="currentColor" className="text-primary/20" />
            <rect x="180" y="98" width="14" height="10" rx="1" fill="currentColor" className="text-primary/20" />
            <rect x="198" y="98" width="10" height="10" rx="1" fill="currentColor" className="text-primary/20" />

            {/* Tree */}
            <rect x="237" y="105" width="4" height="25" rx="1" fill="currentColor" className="text-primary/15" />
            <circle cx="239" cy="95" r="14" fill="currentColor" className="text-primary/12" />
            <circle cx="232" cy="100" r="10" fill="currentColor" className="text-primary/10" />
            <circle cx="246" cy="100" r="10" fill="currentColor" className="text-primary/10" />

            {/* Small tree */}
            <rect x="12" y="110" width="3" height="20" rx="1" fill="currentColor" className="text-primary/12" />
            <circle cx="13.5" cy="103" r="10" fill="currentColor" className="text-primary/8" />

            {/* Path */}
            <path d="M0 140 Q60 135 128 138 Q196 141 256 136 L256 160 L0 160 Z" fill="currentColor" className="text-primary/4" />
          </svg>

          {/* 404 Number */}
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className="text-7xl font-bold text-primary/20 select-none" style={{ marginTop: '-20px' }}>
              404
            </h1>
          </div>
        </div>

        {/* Fun message */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-text-main mb-2">
            这个页面去上课了 📚
          </h2>
          <p className="text-text-sub leading-relaxed">
            看起来你迷路了，不过没关系，<br />
            让我们帮你找到回校园的路
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索校园信息..."
              className="w-full h-12 pl-12 pr-4 bg-bg-surface border border-border/60 rounded-2xl text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-card transition-all"
            />
          </div>
        </form>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
          <Button
            variant="primary"
            size="lg"
            icon={<Home size={18} />}
            onClick={() => navigate('/')}
          >
            返回首页
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<ArrowLeft size={18} />}
            onClick={() => navigate(-1)}
          >
            返回上页
          </Button>
        </div>

        {/* Fun suggestion */}
        <p className="text-xs text-text-muted mt-8">
          也许你想看看 <Link to="/" className="text-primary hover:underline">校园广场</Link> · <Link to="/publish" className="text-primary hover:underline">发布信息</Link> · <Link to="/map" className="text-primary hover:underline">校园地图</Link>
        </p>
      </div>
    </div>
  );
};

export default NotFoundPage;
