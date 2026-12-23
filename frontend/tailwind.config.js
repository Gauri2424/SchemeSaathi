/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#087F70',
          dark: '#06665A',
          light: '#0C9B89',
        },
        secondary: {
          DEFAULT: '#DDF3EB',
          soft: '#ECF8F3',
        },
        accent: {
          DEFAULT: '#F4A340',
          dark: '#D98620',
          soft: '#FEF3E2',
        },
        canvas: '#F7FAF9',
        ink: {
          DEFAULT: '#26332B',
          muted: '#526258',
          subtle: '#74857B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Noto Sans Devanagari', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(38, 51, 43, 0.06), 0 1px 2px rgba(38, 51, 43, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(8, 127, 112, 0.10), 0 4px 10px -2px rgba(38, 51, 43, 0.05)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
    },
  },
  plugins: [],
};
