/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        app: '#050706',
        surfaceTop: '#0E1410',
        surfaceBottom: '#151F16',
        limeAccent: '#B7FF00',
        limeInk: '#101800',
        textMain: '#F4F7F2',
        textMuted: '#A4AEA5',
        restSage: '#2A3A31',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        limeGlow: '0 0 24px rgba(183, 255, 0, 0.28)',
        limeRing: '0 0 0 2px #B7FF00, 0 0 18px rgba(183, 255, 0, 0.45)',
        phoneFrame: '0 28px 90px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
