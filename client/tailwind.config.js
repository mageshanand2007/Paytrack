/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7F9',
        ink: {
          50: '#F8F9FB',
          100: '#F1F3F6',
          150: '#EAEDF1',
          200: '#E2E6EB',
          300: '#CDD3DB',
          400: '#98A1AE',
          500: '#6B7585',
          600: '#4B5565',
          700: '#344054',
          800: '#1B2A44',
          900: '#0F1E36',
          950: '#0A1528',
        },
        accent: {
          50: '#F0F4FD',
          100: '#DFE7FA',
          200: '#C2D2F4',
          500: '#3D68D8',
          600: '#2E57C4',
          700: '#2547A3',
        },
        positive: { 50: '#EEF8F2', 200: '#C3E6D1', 500: '#2F9461', 600: '#1F7A4D', 700: '#17633E' },
        caution: { 50: '#FDF6EA', 200: '#F3DDB0', 500: '#C98A1B', 600: '#A86C0E', 700: '#87550A' },
        negative: { 50: '#FCF1F0', 200: '#F2CBC7', 500: '#D2473A', 600: '#B4352A', 700: '#922A21' },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', '16px'],
        xs: ['12px', '16px'],
        '13': ['13px', '20px'],
      },
      boxShadow: {
        xs: '0 1px 2px rgba(16, 24, 40, 0.04)',
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 0 0 1px rgba(16, 24, 40, 0.02)',
        pop: '0 8px 24px -4px rgba(15, 30, 54, 0.12), 0 2px 6px -2px rgba(15, 30, 54, 0.06)',
        modal: '0 24px 48px -12px rgba(15, 30, 54, 0.22)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'rise-in': { from: { opacity: 0, transform: 'translateY(6px) scale(0.99)' }, to: { opacity: 1, transform: 'none' } },
        'slide-in': { from: { transform: 'translateX(24px)', opacity: 0 }, to: { transform: 'none', opacity: 1 } },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'rise-in': 'rise-in 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'slide-in': 'slide-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
