export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          0: 'var(--background-0)',
          1: 'var(--background-1)',
          2: 'var(--background-2)',
          3: 'var(--background-3)',
        },
        brand: {
          blue:   '#3b82f6',
          violet: '#8b5cf6',
          cyan:   '#06b6d4',
          green:  '#10b981',
          yellow: '#f59e0b',
          red:    '#ef4444',
          orange: '#f97316',
          purple: '#a855f7',
        },
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        sans:    ['DM Sans', 'sans-serif'],
      },
      boxShadow: {
        'glow-blue':      '0 0 30px rgba(59,130,246,0.15)',
        'glow-violet':    '0 0 30px rgba(139,92,246,0.12)',
        'glow-red':       '0 0 30px rgba(239,68,68,0.18)',
        'glow-green':     '0 0 20px rgba(16,185,129,0.15)',
        'card':           '0 4px 24px rgba(0,0,0,0.4)',
        'card-lg':        '0 8px 40px rgba(0,0,0,0.5)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
}
