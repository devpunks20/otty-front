/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#58CC02',
          dark: '#4CAD02',
          light: '#7ED321',
        },
        secondary: {
          DEFAULT: '#1CB0F6',
          dark: '#1899D6',
        },
        warning: {
          DEFAULT: '#FF9600',
          light: '#FFC800',
        },
        danger: {
          DEFAULT: '#FF4B4B',
          light: '#FFDFE0',
        },
        success: {
          DEFAULT: '#58CC02',
          light: '#D7FFB8',
        },
        yellow: {
          DEFAULT: '#FFC800',
          light: '#FFF4CC',
        },
        gray: {
          50: '#FAFAFA',
          100: '#F7F7F7',
          200: '#E5E5E5',
          300: '#AFAFAF',
          400: '#777777',
          500: '#4B4B4B',
        },
        peach: {
          DEFAULT: '#FFDDB8',
          light: '#FFF5EB',
        },
        purple: {
          DEFAULT: '#CE82FF',
          light: '#F3E5FF',
        },
        pink: {
          DEFAULT: '#FF86D0',
          light: '#FFE5F4',
        },
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'modal': '0 4px 24px rgba(0, 0, 0, 0.15)',
        'button': '0 4px 0 #4CAD02',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.3s ease-out forwards',
        'scale-in': 'scaleIn 0.2s ease-out forwards',
        'bounce-sm': 'bounceSm 0.4s ease-in-out',
        'pulse': 'pulse 2s ease-in-out infinite',
        'shake': 'shake 0.5s ease-in-out',
        'float': 'float 3s ease-in-out infinite',
        'spin': 'spin 1s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        bounceSm: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-4px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(4px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      transitionTimingFunction: {
        'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      screens: {
        'xs': '375px',
      },
    },
  },
  plugins: [],
}
