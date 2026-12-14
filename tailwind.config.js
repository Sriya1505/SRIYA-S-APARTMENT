/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pastel: {
          pink: '#FF8FB8',
          softPink: '#FFD1E3',
          babyBlue: '#A8D8FF',
          skyBlue: '#75BDF5',
          lavender: '#C8B6FF',
          bg: '#F7EFFF',
          white: '#FFFFFF',
          text: '#394568',
          accent: '#FF6FAE',
        },
      },
      fontFamily: {
        pixel: ['"Silkscreen"', '"Press Start 2P"', 'monospace'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['"Nunito"', '"Quicksand"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'pixel-pink': '0 4px 24px rgba(255, 143, 184, 0.32)',
        'pixel-blue': '0 4px 24px rgba(117, 189, 245, 0.32)',
        'glass-soft': '0 12px 40px rgba(121, 99, 173, 0.16)',
      },
    },
  },
  plugins: [],
};
