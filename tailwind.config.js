/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f0ff',
          100: '#b3d1ff',
          200: '#80b3ff',
          300: '#4d94ff',
          400: '#1a76ff',
          500: '#0058e6', // Deep Blue
          600: '#0046b8',
          700: '#00348a',
          800: '#00235c',
          900: '#00112e',
        },
        secondary: {
          50: '#e6fcff',
          100: '#b3f0ff',
          200: '#80e4ff',
          300: '#4dd8ff',
          400: '#1accff',
          500: '#00b8e6', // Cyan
          600: '#0093b8',
          700: '#006e8a',
          800: '#00495c',
          900: '#00242e',
        },
        accent: {
          50: '#f3ffe6',
          100: '#d4ffb3',
          200: '#b5ff80',
          300: '#96ff4d',
          400: '#77ff1a', // Lime Green
          500: '#5ce600',
          600: '#47b800',
          700: '#328a00',
          800: '#235c00',
          900: '#112e00',
        },
        warning: {
          50: '#fff7ed',
          100: '#ffecd5',
          200: '#fed2aa',
          300: '#fca565',
          400: '#f97316',
          500: '#ea580c', // Orange
          600: '#c2410c',
          700: '#9a3412',
          800: '#7c2d12',
          900: '#431407',
        },
        critical: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444', // Red
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, rgba(0,40,100,0.9) 0%, rgba(0,100,150,0.8) 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(243,244,246,0.9) 100%)',
        'card-gradient-dark': 'linear-gradient(135deg, rgba(31,41,55,0.9) 0%, rgba(17,24,39,0.9) 100%)',
      },
      boxShadow: {
        'soft': '0 2px 15px rgba(0,0,0,0.08)',
        'medium': '0 4px 25px rgba(0,0,0,0.12)',
        'large': '0 10px 40px rgba(0,0,0,0.15)',
        'glow': '0 0 20px rgba(0,184,230,0.3)',
        'glow-accent': '0 0 20px rgba(92,230,0,0.3)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
