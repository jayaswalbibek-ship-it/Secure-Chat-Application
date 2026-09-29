/** @type {import('tailwindcss').Config} */
export default {
  // Enable class-based dark mode toggling
  darkMode: 'class',

  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],

  theme: {
    extend: {
      // ── Brand colours ──────────────────────────────────────────
      colors: {
        primary: {
          DEFAULT: '#6C4DFF',
          50:  '#F0EDFF',
          100: '#E1DBFF',
          200: '#C3B8FF',
          300: '#A594FF',
          400: '#8771FF',
          500: '#6C4DFF',
          600: '#5538F5',
          700: '#4229D4',
          800: '#311DAA',
          900: '#221381',
        },
        secondary: {
          DEFAULT: '#8F7CFF',
          50:  '#F4F2FF',
          100: '#EAE6FF',
          200: '#D5CCFF',
          300: '#BFB3FF',
          400: '#AA99FF',
          500: '#8F7CFF',
          600: '#7460F5',
          700: '#5A47D4',
          800: '#4231AA',
          900: '#2C1F81',
        },
        accent: {
          DEFAULT: '#20C997',
          50:  '#E8FBF5',
          100: '#C5F5E4',
          200: '#8FECCC',
          300: '#59E2B3',
          400: '#30D9A5',
          500: '#20C997',
          600: '#18A87D',
          700: '#118563',
          800: '#0A6249',
          900: '#044030',
        },
        surface: {
          DEFAULT: '#F5F7FB',
          50:  '#FFFFFF',
          100: '#F5F7FB',
          200: '#ECEEF5',
          300: '#DDE0EE',
          400: '#C8CCE0',
          500: '#B0B5CF',
        },
        dark: {
          bg:      '#0F0F13',
          surface: '#18181F',
          card:    '#1E1E28',
          border:  '#2A2A38',
          muted:   '#3A3A50',
          text:    '#E2E2F0',
          subtle:  '#9090B0',
        },
      },

      // ── Typography ─────────────────────────────────────────────
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },

      // ── Border radius ──────────────────────────────────────────
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // ── Box shadows ────────────────────────────────────────────
      boxShadow: {
        'soft-sm': '0 2px 8px rgba(108, 77, 255, 0.08)',
        'soft':    '0 4px 16px rgba(108, 77, 255, 0.12)',
        'soft-lg': '0 8px 32px rgba(108, 77, 255, 0.16)',
        'soft-xl': '0 16px 48px rgba(108, 77, 255, 0.20)',
        'card':    '0 2px 12px rgba(0, 0, 0, 0.06)',
        'card-lg': '0 8px 30px rgba(0, 0, 0, 0.10)',
        'glow':    '0 0 20px rgba(108, 77, 255, 0.40)',
        'glow-accent': '0 0 20px rgba(32, 201, 151, 0.35)',
      },

      // ── Animations ─────────────────────────────────────────────
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-left': {
          '0%':   { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'bounce-subtle': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
        'typing-dot': {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '30%':           { transform: 'translateY(-6px)', opacity: '1' },
        },
        'pulse-ring': {
          '0%':   { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },

      animation: {
        'fade-in':        'fade-in 0.3s ease-out',
        'slide-in-left':  'slide-in-left 0.3s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'scale-in':       'scale-in 0.2s ease-out',
        'bounce-subtle':  'bounce-subtle 2s ease-in-out infinite',
        'typing-dot':     'typing-dot 1.2s ease-in-out infinite',
        'pulse-ring':     'pulse-ring 1.5s ease-out infinite',
        shimmer:          'shimmer 1.8s linear infinite',
      },

      // ── Transitions ────────────────────────────────────────────
      transitionDuration: {
        DEFAULT: '300ms',
      },

      // ── Backdrop blur (glassmorphism) ──────────────────────────
      backdropBlur: {
        xs: '2px',
      },

      // ── Z-index scale ──────────────────────────────────────────
      zIndex: {
        60:  '60',
        70:  '70',
        80:  '80',
        90:  '90',
        100: '100',
      },
    },
  },

  plugins: [],
};
