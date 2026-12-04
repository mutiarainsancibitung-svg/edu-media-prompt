/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#FDFBF8',
          100: '#FAF6F0',
          200: '#F4ECE1',
          300: '#EADFD2',
        },
        peach: {
          50: '#FDF3EC',
          100: '#FBECE2',
          200: '#F6DCCB',
          300: '#ECC5AB',
        },
        terracotta: {
          50: '#FDF2EA',
          100: '#FAE2D2',
          200: '#F4C1A3',
          500: '#DE6B27',
          600: '#D96B27',
          700: '#C05A1B',
          800: '#9A4716',
          900: '#783611',
        },
        sage: {
          50: '#EEF5F4',
          100: '#D9EAE7',
          500: '#558E87',
          600: '#4B8C84',
          700: '#3C726B',
        },
        mustard: {
          50: '#FEF9EC',
          100: '#FDF0CE',
          500: '#F4B73F',
          600: '#DF9D23',
        },
        ink: {
          900: '#221F1D',
          800: '#35302D',
          600: '#6C6259',
          500: '#857A70',
          400: '#A59A8F',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(108, 66, 35, 0.08)',
        warm: '0 14px 36px -14px rgba(120, 68, 35, 0.12)',
        glow: '0 10px 24px -8px rgba(217, 107, 39, 0.35)',
      },
    },
  },
  plugins: [],
};
