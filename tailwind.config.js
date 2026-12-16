import defaultTheme from 'tailwindcss/defaultTheme';

/** TrustLayer Africa design tokens. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0A1F3C',
          800: '#0F2A4F',
          700: '#153460',
          600: '#1E4278',
        },
        // Extends (does not replace) Tailwind's teal scale, so teal-600/700 remain available
        // for accessible text on white backgrounds.
        teal: {
          50: '#F0FDFA',
          400: '#2DD4BF',
          500: '#14B8A6',
        },
        risk: {
          high: '#DC2626',
          medium: '#F59E0B',
          low: '#16A34A',
          safe: '#059669',
        },
      },
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      maxWidth: {
        container: '1280px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(15 42 79 / 0.04), 0 1px 3px 0 rgb(15 42 79 / 0.06)',
        'card-hover': '0 4px 6px -1px rgb(15 42 79 / 0.06), 0 12px 24px -6px rgb(15 42 79 / 0.10)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(0%)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { transform: 'translateY(var(--scan-distance, 160px))', opacity: '0' },
        },
      },
      animation: {
        scan: 'scan 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
