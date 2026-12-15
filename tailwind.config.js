/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Figtree"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Brand wordmark - an elegant old-style serif (natural, classy).
        brand: ['"Fraunces"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#6F4A2A',
          green: '#6F4A2A',
          dark: '#4F3620',
          sidebar: '#2E1D10',
          deep: '#20120A',
        },
        gold: {
          DEFAULT: '#BE9A3E',
          light: '#E2C77E',
          pale: '#F1E4C0',
          tint: '#FAF4E4',
          border: '#EADFBE',
          text: '#9A7018',
          hover: '#B8912C',
        },
        app: {
          bg: '#EAE3D5',
          card: '#F7F2E9',
          border: '#DED3C1',
          panel: '#F1EBDF',
          subtle: '#F1EBDF',
        },
        ink: {
          DEFAULT: '#241C15',
          primary: '#241C15',
          secondary: '#6B5E4C',
          body: '#4A4033',
          muted: '#8A7B68',
          faint: '#A79A87',
        },
        side: {
          active: '#F1E4C0',
          inactive: '#B3A48C',
        },
        // Input convention
        manual: { DEFAULT: '#2A62C9', text: '#2A62C9', bg: '#F8FAFF', border: '#C9D9F4' },
        master: { DEFAULT: '#6F4A2A', text: '#6F4A2A', bg: '#F5EEE2', border: '#E3D3BB' },
        auto: { text: '#241C15', bg: '#F2EFEA', border: '#E4DDD2' },
        // Status
        ok: { text: '#6F4A2A', bg: '#F3ECE1', border: '#E5D5BE' },
        warn: { text: '#9A7018', bg: '#FBF3DC', border: '#EAD9A6' },
        danger: { text: '#B3261E', bg: '#FDE9E5', border: '#F5C6BD' },
      },
      borderRadius: {
        card: '16px',
        modal: '18px',
        field: '10px',
        btn: '12px',
        pill: '99px',
      },
      maxWidth: {
        content: '1240px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(30,20,10,0.04), 0 8px 24px rgba(30,20,10,0.05)',
        modal: '0 24px 80px rgba(30,20,10,0.3)',
      },
      keyframes: {
        cbRing: {
          '0%,100%': { transform: 'scale(1)', opacity: '0.55' },
          '50%': { transform: 'scale(1.12)', opacity: '0.9' },
        },
        cbBarFill: { '0%': { width: '0%' }, '100%': { width: '100%' } },
        cbFadeOut: { '0%': { opacity: '1' }, '100%': { opacity: '0' } },
        cbFadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        sheetUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        cbRing: 'cbRing 2s ease-in-out infinite',
        cbBarFill: 'cbBarFill 2.4s ease-out forwards',
        cbFadeOut: 'cbFadeOut 0.75s ease forwards',
        cbFadeUp: 'cbFadeUp 0.7s ease-out both',
        fadeIn: 'fadeIn 0.2s ease',
        sheetUp: 'sheetUp 0.25s ease',
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
}
