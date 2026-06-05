/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#fffdf8',
          100: '#fff9ef',
          200: '#f3f0e8',
          300: '#ddd4c4',
          400: '#c6baa4'
        },
        teal: {
          650: '#0f766e'
        }
      },
      boxShadow: {
        soft: '0 20px 60px rgba(82, 64, 34, 0.12)'
      },
      fontFamily: {
        sans: ['Manrope', 'Segoe UI', 'sans-serif']
      },
      keyframes: {
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        'rise-in': 'riseIn 360ms ease both'
      }
    }
  },
  plugins: []
};
