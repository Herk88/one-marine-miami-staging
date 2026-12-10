/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Geist"', 'Inter', 'system-ui', 'sans-serif'],
        luxury: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Geist"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#000000',
        obsidianDeep: '#07080A',
        charcoal: '#0D0F13',
        champagne: '#C9A96E',
        champagneLight: '#E5CFA3',
        alabaster: '#F6F3EE',
        linen: '#EFEAE1',
        surfaceLight: '#F8F8F8',
        ink: '#0B0B0B',
        maritime: '#004B91',
        cyanAccent: '#2CB5E8',
        abyss: '#040914',
        navy: '#0A1526',
        slateNavy: '#11223B',
        gold: '#D4AF37',
        goldLight: '#F0D78C',
        aqua: '#22D3EE',
      },
    },
  },
  plugins: [],
};
