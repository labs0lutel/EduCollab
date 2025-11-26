const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"SF Pro Display"', ...defaultTheme.fontFamily.sans]
      },
      colors: {
        primary: {
          DEFAULT: '#0A84FF',
          50: '#E8F2FF',
          100: '#CFE4FF',
          200: '#9FCCFF',
          300: '#6FB4FF',
          400: '#3F9DFF',
          500: '#0A84FF',
          600: '#006FDB',
          700: '#0055A6',
          800: '#003B70',
          900: '#00223A'
        },
        surface: '#0B0B0F',
        accent: '#FF375F'
      },
      backdropBlur: {
        xs: '2px'
      },
      boxShadow: {
        glass: '0 30px 60px -15px rgba(10, 10, 20, 0.35)'
      }
    }
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')]
};

