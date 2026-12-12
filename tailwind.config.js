/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Schibsted Grotesk"', 'system-ui', 'sans-serif'],
        luxury: ['"Fraunces"', 'Georgia', 'serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Schibsted Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#140F0C',
        obsidianDeep: '#140F0C',
        charcoal: '#241B15',
        champagne: '#D8A96B',
        champagneLight: '#F3D9AD',
        alabaster: '#FAF3E8',
        linen: '#F2E8DA',
        surfaceLight: '#FAF3E8',
        ink: '#140F0C',
        maritime: '#8C6239',
        cyanAccent: '#D8A96B',
        abyss: '#140F0C',
        navy: '#1F1712',
        slateNavy: '#2B2019',
        gold: '#D8A96B',
        goldLight: '#F3D9AD',
        aqua: '#F3D9AD',
      },
    },
  },
  plugins: [],
};
