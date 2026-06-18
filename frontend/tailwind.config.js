/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      /* ─── Colors ─────────────────────────────────────────── */
      colors: {
        // 品牌主色 · Brand Primary
        primary: {
          DEFAULT: '#2F7D5A',
          hover: '#267A4E',
          active: '#1E6640',
          light: '#E8F3ED',
          lighter: '#F2F8F5',
          dark: '#1B5E3A',
          50: '#F0F9F4',
          100: '#D6EDDF',
          200: '#AEDBC2',
          300: '#7EC49E',
          400: '#4FA87A',
          500: '#2F7D5A',
          600: '#267A4E',
          700: '#1E6640',
          800: '#175233',
          900: '#0F3B23',
        },

        // 背景色 · Background
        'bg-body': '#F7F8F5',
        'bg-surface': '#FFFFFF',
        'bg-surface-warm': '#FDFCF9',
        'bg-muted': '#F0F2ED',
        'bg-paper': '#FAFAF7',
        'bg-overlay': 'rgba(23, 33, 28, 0.45)',

        // 文本色 · Text
        'text-main': '#17211C',
        'text-sub': '#66736C',
        'text-muted': '#8E9A93',
        'text-disabled': '#A8B0AC',
        'text-inverse': '#FFFFFF',
        'text-link': '#2F7D5A',
        'text-link-hover': '#1E6640',

        // 边框色 · Border
        'border-default': '#DDE5E0',
        'border-light': '#EAF0EB',
        'border-dark': '#B8C5BD',

        // 功能色 · Functional
        warning: {
          DEFAULT: '#F2B85B',
          light: '#FFF8EB',
          dark: '#D49A3D',
        },
        error: {
          DEFAULT: '#D76565',
          light: '#FDF0F0',
          dark: '#B94A4A',
        },
        success: {
          DEFAULT: '#2F7D5A',
          light: '#E8F3ED',
        },
        info: {
          DEFAULT: '#5C83B5',
          light: '#EDF3FA',
        },

        // 分类色 · Category
        cat: {
          food: '#E8925B',
          'food-light': '#FFF3EB',
          study: '#5C83B5',
          'study-light': '#EDF3FA',
          event: '#D4758B',
          'event-light': '#FDF0F3',
          lost: '#9B7DB5',
          'lost-light': '#F5F0FA',
          activity: '#5BA8A0',
          'activity-light': '#EDF8F6',
          market: '#C4A24E',
          'market-light': '#FBF6E8',
          help: '#7BA35C',
          'help-light': '#F0F7EC',
        },

        // 渐变色 · Gradient
        grad: {
          primary: '#4FA87A',
          warm: '#E8925B',
          sunset: '#D4758B',
          ocean: '#5BA8A0',
          forest: '#7EC49E',
        },
      },

      /* ─── Font Family ────────────────────────────────────── */
      fontFamily: {
        sans: [
          '"Noto Sans SC"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"SF Mono"',
          'Monaco',
          '"Cascadia Code"',
          '"Roboto Mono"',
          'Consolas',
          '"Courier New"',
          'monospace',
        ],
        display: [
          '"Noto Sans SC"',
          '"PingFang SC"',
          'sans-serif',
        ],
      },

      /* ─── Font Size ──────────────────────────────────────── */
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1.4' }],
        xs: ['0.75rem', { lineHeight: '1.5' }],
        sm: ['0.8125rem', { lineHeight: '1.5' }],
        base: ['0.9375rem', { lineHeight: '1.6' }],
        lg: ['1.0625rem', { lineHeight: '1.5' }],
        xl: ['1.25rem', { lineHeight: '1.4' }],
        '2xl': ['1.5rem', { lineHeight: '1.35' }],
        '3xl': ['1.875rem', { lineHeight: '1.3' }],
        '4xl': ['2.25rem', { lineHeight: '1.25' }],
      },

      /* ─── Spacing ────────────────────────────────────────── */
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
        '15': '3.75rem',
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
        '30': '7.5rem',
        '34': '8.5rem',
      },

      /* ─── Border Radius ──────────────────────────────────── */
      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '20px',
        '2xl': '28px',
        '3xl': '36px',
        full: '9999px',
      },

      /* ─── Box Shadow ─────────────────────────────────────── */
      boxShadow: {
        xs: '0 1px 2px rgba(47, 125, 90, 0.04)',
        sm: '0 1px 3px rgba(47, 125, 90, 0.06), 0 1px 2px rgba(47, 125, 90, 0.04)',
        md: '0 4px 6px -1px rgba(47, 125, 90, 0.06), 0 2px 4px -1px rgba(47, 125, 90, 0.04)',
        lg: '0 10px 15px -3px rgba(47, 125, 90, 0.06), 0 4px 6px -2px rgba(47, 125, 90, 0.03)',
        xl: '0 20px 25px -5px rgba(47, 125, 90, 0.06), 0 10px 10px -5px rgba(47, 125, 90, 0.02)',
        card: '0 2px 8px rgba(47, 125, 90, 0.06), 0 1px 2px rgba(47, 125, 90, 0.04)',
        'card-hover': '0 8px 24px rgba(47, 125, 90, 0.10), 0 2px 6px rgba(47, 125, 90, 0.04)',
        float: '0 12px 32px rgba(47, 125, 90, 0.12), 0 4px 8px rgba(47, 125, 90, 0.04)',
        inner: 'inset 0 2px 4px rgba(47, 125, 90, 0.04)',
        focus: '0 0 0 3px rgba(47, 125, 90, 0.15)',
        glow: '0 0 0 3px rgba(47, 125, 90, 0.1), 0 0 0 1px rgba(47, 125, 90, 0.05)',
      },

      /* ─── Keyframes ──────────────────────────────────────── */
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeOut: {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.65' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '25%': { transform: 'translateY(-4px)' },
          '50%': { transform: 'translateY(0)' },
          '75%': { transform: 'translateY(-2px)' },
        },
        spinSlow: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        toastSlideIn: {
          from: { opacity: '0', transform: 'translateX(100%) scale(0.95)' },
          to: { opacity: '1', transform: 'translateX(0) scale(1)' },
        },
        toastSlideOut: {
          from: { opacity: '1', transform: 'translateX(0) scale(1)' },
          to: { opacity: '0', transform: 'translateX(100%) scale(0.95)' },
        },
        modalBackdropIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        modalContentIn: {
          from: { opacity: '0', transform: 'scale(0.94) translateY(12px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        modalContentOut: {
          from: { opacity: '1', transform: 'scale(1) translateY(0)' },
          to: { opacity: '0', transform: 'scale(0.94) translateY(12px)' },
        },
        pageEnter: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pageExit: {
          from: { opacity: '1', transform: 'translateY(0)' },
          to: { opacity: '0', transform: 'translateY(-8px)' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.4' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '20%': { transform: 'rotate(-3deg)' },
          '40%': { transform: 'rotate(3deg)' },
          '60%': { transform: 'rotate(-2deg)' },
          '80%': { transform: 'rotate(2deg)' },
        },
      },

      /* ─── Animation ──────────────────────────────────────── */
      animation: {
        'fade-in': 'fadeIn 400ms cubic-bezier(0.4, 0, 0.2, 1) both',
        'fade-out': 'fadeOut 250ms cubic-bezier(0.4, 0, 0.2, 1) both',
        'slide-up': 'slideUp 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'slide-down': 'slideDown 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'slide-in-left': 'slideInLeft 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'slide-in-right': 'slideInRight 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'scale-in': 'scaleIn 250ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        shimmer: 'shimmer 1.8s ease-in-out infinite',
        float: 'float 3s cubic-bezier(0.25, 0.1, 0.25, 1) infinite',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.25, 0.1, 0.25, 1) infinite',
        'bounce-gentle': 'bounceGentle 2s cubic-bezier(0.25, 0.1, 0.25, 1) infinite',
        'spin-slow': 'spinSlow 8s linear infinite',
        'toast-in': 'toastSlideIn 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'toast-out': 'toastSlideOut 250ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'modal-backdrop-in': 'modalBackdropIn 400ms cubic-bezier(0.4, 0, 0.2, 1) both',
        'modal-content-in': 'modalContentIn 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'modal-content-out': 'modalContentOut 250ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'page-enter': 'pageEnter 400ms cubic-bezier(0, 0, 0.2, 1) both',
        'page-exit': 'pageExit 150ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        ripple: 'ripple 600ms cubic-bezier(0.4, 0, 0.2, 1) both',
        wiggle: 'wiggle 0.6s cubic-bezier(0.25, 0.1, 0.25, 1)',
      },

      /* ─── Transition Timing ──────────────────────────────── */
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        smooth: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        out: 'cubic-bezier(0, 0, 0.2, 1)',
      },

      transitionDuration: {
        150: '150ms',
        250: '250ms',
        400: '400ms',
        600: '600ms',
      },

      /* ─── Container ──────────────────────────────────────── */
      container: {
        center: true,
        padding: {
          DEFAULT: '16px',
          sm: '20px',
          lg: '24px',
          xl: '32px',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
        },
      },

      /* ─── Backdrop Blur ──────────────────────────────────── */
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
      },

      /* ─── Letter Spacing ─────────────────────────────────── */
      letterSpacing: {
        tighter: '-0.02em',
        tight: '-0.01em',
        normal: '0em',
        wide: '0.01em',
        wider: '0.02em',
      },

      /* ─── Z-Index ────────────────────────────────────────── */
      zIndex: {
        base: '0',
        dropdown: '100',
        sticky: '200',
        overlay: '300',
        modal: '400',
        toast: '500',
        tooltip: '600',
      },
    },
  },
  plugins: [],
}
