import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Raleway', 'Noto Sans Devanagari', 'sans-serif'] },
      colors: {
        primary: { DEFAULT: '#DC143C', 50: '#FEF1F4', 100: '#FDE0E7', 200: '#FBC0CF', 500: '#DC143C', 600: '#C21135', 700: '#A00E2C' },
        secondary: { DEFAULT: '#003893', 50: '#EEF3FC', 100: '#D9E4F8', 500: '#003893', 600: '#002F7A', 700: '#002560' },
        accent: { DEFAULT: '#F4A300', 50: '#FFF8E6', 100: '#FEEDBF', 500: '#F4A300', 600: '#D18B00' },
        paper: '#FFF8F0',
        navy: { DEFAULT: '#050814', 900: '#080D1C', 800: '#0D1426', 700: '#141E36', 600: '#1D2947' },
        success: '#16A34A',
        warning: '#F59E0B',
        danger: '#DC2626',
      },
      boxShadow: { soft: '0 6px 24px -8px rgba(15,23,42,0.15)', lift: '0 14px 40px -12px rgba(15,23,42,0.25)' },
      keyframes: {
        sway: { '0%,100%': { transform: 'skewX(-4deg) rotate(-1deg)' }, '50%': { transform: 'skewX(4deg) rotate(1deg)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        twinkle: { '0%,100%': { opacity: '0.3' }, '50%': { opacity: '1' } },
        pulseRing: { '0%': { transform: 'scale(1)', opacity: '0.6' }, '100%': { transform: 'scale(2.4)', opacity: '0' } },
      },
      animation: { sway: 'sway 3s ease-in-out infinite', shimmer: 'shimmer 1.6s infinite', twinkle: 'twinkle 3s ease-in-out infinite', pulseRing: 'pulseRing 1.8s ease-out infinite' },
    },
  },
  plugins: [],
} satisfies Config;
