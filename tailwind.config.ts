import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}', './modules/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        status: {
          open: '#f59e0b',
          closed: '#10b981',
          pending: '#6366f1',
          overdue: '#ef4444',
        },
      },
    },
  },
  plugins: [],
};

export default config;
