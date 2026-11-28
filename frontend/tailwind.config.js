export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FEFEFE',
        surface: '#FFFFFF',
        ink: '#141515',
        muted: '#6B655D',
        line: '#E7E1D8',
        navy: '#10151E',
        'navy-soft': '#171D28',
        'navy-line': '#2A3342',
        accent: '#FD6503',
        'accent-deep': '#E52003',
        'accent-soft': '#FD9A04',
        'accent-warm': '#FDD10A',
      },
      fontFamily: {
        sans: ['Manrope Variable', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(120deg, #E52003 0%, #FD6503 45%, #FD9A04 75%, #FDD10A 100%)',
      },
    },
  },
  plugins: [],
};
