/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#0E6B45',
          greenDark: '#084D32',
          greenLight: '#E7F3EC',
          red: '#C41E3A',
          redDark: '#9C132C',
          navy: '#0D1B2A',
          navyLight: '#182B40',
          cream: '#F8F5EE',
          sand: '#EFE8DA',
          gold: '#C99A3E',
        },
        ink: '#1F2A33',
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'Cambria', 'serif'],
      },
      boxShadow: {
        card: '0 20px 50px -24px rgba(13, 27, 42, 0.25)',
        soft: '0 10px 30px -18px rgba(13, 27, 42, 0.2)',
        glow: '0 20px 60px -20px rgba(14, 107, 69, 0.45)',
      },
      maxWidth: {
        '8xl': '90rem',
      },
      keyframes: {
        kenburns: {
          '0%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1.14)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        kenburns: 'kenburns 16s ease-out forwards',
        fadeUp: 'fadeUp 0.7s ease-out both',
        slideIn: 'slideIn 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
