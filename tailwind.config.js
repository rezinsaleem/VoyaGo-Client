/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // The four enamel paints of a lorry tailboard, plus tar for ink. Nothing else.
      colors: {
        enamel: { DEFAULT: '#1b2c6b', deep: '#142154', soft: '#2a3d82' },
        marigold: { DEFAULT: '#f2a516', deep: '#d18a05' },
        vermilion: { DEFAULT: '#d7362b', deep: '#b42a20' },
        chalk: { DEFAULT: '#f5f1e8', deep: '#e8e1d2' },
        tar: { DEFAULT: '#111317', soft: '#3a3d45' },
      },
      fontFamily: {
        letter: ['Teko', 'Arial Narrow', 'sans-serif'],
        sans: ['Hind', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Lettering scale: hierarchy comes from size, not from extra colour.
        'letter-xs': ['1.125rem', { lineHeight: '1', letterSpacing: '0.12em' }],
        'letter-sm': ['1.5rem', { lineHeight: '1', letterSpacing: '0.08em' }],
        'letter-md': ['2.25rem', { lineHeight: '0.95', letterSpacing: '0.02em' }],
        'letter-lg': ['3.5rem', { lineHeight: '0.9', letterSpacing: '0.01em' }],
        'letter-xl': ['clamp(3.75rem, 9vw, 6rem)', { lineHeight: '0.82', letterSpacing: '0' }],
      },
      boxShadow: {
        panel: '0 18px 40px -18px rgba(17, 19, 23, 0.55)',
        lift: '0 10px 24px -12px rgba(17, 19, 23, 0.6)',
      },
      transitionTimingFunction: {
        brush: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      maxWidth: { board: '84rem' },
    },
  },
  plugins: [],
};
