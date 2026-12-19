/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        display: ['"Zen Kaku Gothic New"', '"IBM Plex Sans"', 'sans-serif'],
      },
      colors: {
        ink: '#1B2540',
        paper: '#F2F3F5',
      },
    },
  },
  plugins: [],
}
