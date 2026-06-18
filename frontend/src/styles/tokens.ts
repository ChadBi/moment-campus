/**
 * 设计令牌（Design Tokens）
 * 基于 UI/UX 设计规范定义的颜色、字体、间距等常量
 */

// 颜色系统
export const colors = {
  // 品牌色
  primary: '#2F7D5A',
  primaryLight: '#E8F3ED',
  
  // 背景色
  bgBody: '#F7F8F5',
  bgSurface: '#FFFFFF',
  
  // 文本色
  textMain: '#17211C',
  textSub: '#66736C',
  textDisabled: '#A8B0AC',
  
  // 功能色
  border: '#DDE5E0',
  warning: '#F2B85B',
  error: '#D76565',
  info: '#5C83B5',
  
  // 分类色板
  category: {
    food: { main: '#E67E22', light: '#FDF2E9' },
    event: { main: '#9B59B6', light: '#F5EEF8' },
    service: { main: '#3498DB', light: '#EBF5FB' },
    study: { main: '#27AE60', light: '#E8F8F5' },
    lostFound: { main: '#E74C3C', light: '#FDEDEC' },
    club: { main: '#F39C12', light: '#FEF5E7' },
    default: { main: '#95A5A6', light: '#F4F6F7' },
  },
} as const;

// 字体系统
export const fonts = {
  family: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    mono: '"SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace',
  },
  
  // 标题层级
  heading: {
    h1: { mobile: '24px', desktop: '28px', lineHeight: 1.3, fontWeight: 600 },
    h2: { mobile: '20px', desktop: '24px', lineHeight: 1.35, fontWeight: 600 },
    h3: { mobile: '18px', desktop: '20px', lineHeight: 1.4, fontWeight: 600 },
    h4: { mobile: '16px', desktop: '18px', lineHeight: 1.45, fontWeight: 600 },
    h5: { mobile: '14px', desktop: '16px', lineHeight: 1.5, fontWeight: 600 },
    h6: { mobile: '12px', desktop: '14px', lineHeight: 1.5, fontWeight: 600 },
  },
  
  // 正文字体
  body: {
    large: { size: '16px', lineHeight: 1.6, fontWeight: 400 },
    normal: { size: '14px', lineHeight: 1.6, fontWeight: 400 },
    small: { size: '12px', lineHeight: 1.5, fontWeight: 400 },
    xsmall: { size: '10px', lineHeight: 1.4, fontWeight: 400 },
  },
} as const;

// 间距系统（基于 4px）
export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '48px',
} as const;

// 圆角系统
export const borderRadius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
} as const;

// 阴影系统
export const shadows = {
  sm: '0 1px 2px 0 rgba(0,0,0,0.05)',
  md: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
  lg: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
  xl: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
} as const;

// 图标尺寸
export const iconSize = {
  xs: '12px',
  sm: '16px',
  md: '20px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
} as const;

// 按钮尺寸
export const buttonSize = {
  sm: { height: '32px', padding: '8px 16px', fontSize: '14px', iconSize: '14px' },
  md: { height: '40px', padding: '12px 20px', fontSize: '14px', iconSize: '16px' },
  lg: { height: '48px', padding: '16px 24px', fontSize: '16px', iconSize: '20px' },
} as const;

// 输入框尺寸
export const inputSize = {
  md: { height: '40px', padding: '8px 12px', fontSize: '14px' },
  lg: { height: '48px', padding: '12px 16px', fontSize: '14px' },
} as const;

// 断点
export const breakpoints = {
  mobile: '320px',
  tablet: '768px',
  desktop: '1024px',
  wide: '1280px',
} as const;

// 过渡动画
export const transitions = {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
} as const;

// Z-index 层级
export const zIndex = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
} as const;
