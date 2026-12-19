/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EEF6F1',
          100: '#D4E9DC',
          200: '#A9D3B9',
          300: '#76B58F',
          400: '#448F64',
          500: '#226E44',
          600: '#1A5D38',
          700: '#134E2E',
          800: '#0E3B23',
          900: '#092918',
          950: '#051A0F',
        },
        limefresh: {
          50: '#F7FEE7',
          100: '#ECFCCB',
          200: '#D9F99D',
          300: '#BEF264',
          400: '#A3E635',
          500: '#84CC16',
          600: '#65A30D',
          700: '#4D7C0F',
        },
        cream: {
          50: '#FDFBF7',
          100: '#FAF7F0',
          200: '#F3EFE6',
          300: '#E9E3D5',
          400: '#DCD4C2',
          500: '#C7BDA7',
        },
        ink: {
          DEFAULT: '#17261C',
          muted: '#526358',
          subtle: '#7B8A80',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Devanagari"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        display: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(19, 78, 46, 0.06), 0 1px 3px 0 rgba(19, 78, 46, 0.04)',
        'card-hover': '0 14px 32px -8px rgba(19, 78, 46, 0.14), 0 4px 10px -2px rgba(19, 78, 46, 0.06)',
        float: '0 18px 42px -10px rgba(9, 41, 24, 0.22)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'pop': {
          '0%': { transform: 'scale(0.95)' },
          '50%': { transform: 'scale(1.04)' },
          '100%': { transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
        'slide-in-right': 'slide-in-right 0.28s cubic-bezier(0.16, 1, 0.3, 1) both',
        'slide-up': 'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        pop: 'pop 0.22s ease-out',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};
