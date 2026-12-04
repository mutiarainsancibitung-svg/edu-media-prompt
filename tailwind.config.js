/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        corporate: {
          bg: '#F6F9FD',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        azure: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          500: '#0EA5E9',
          600: '#0284C7',
        },
        ink: {
          900: '#0F172A',
          800: '#1E293B',
          600: '#475569',
          500: '#64748B',
          400: '#94A3B8',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(15, 23, 42, 0.08)',
        warm: '0 18px 40px -15px rgba(37, 99, 235, 0.14)',
        glow: '0 10px 26px -8px rgba(37, 99, 235, 0.36)',
      },
    },
  },
  plugins: [],
};
