/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          sky: '#0EA5E9',
          'sky-dark': '#0284C7',
          'sky-light': '#E0F2FE',
          amber: '#FCA311',
          yellow: '#FDE047',
          accent: '#E11D48',
          navy: '#0F172A',
          'navy-alt': '#1E293B',
        },
      },
      fontFamily: {
        heading: ['Outfit', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -5px rgba(15, 23, 42, 0.08)',
        card: '0 4px 20px rgba(15, 23, 42, 0.06)',
        glow: '0 12px 32px -8px rgba(14, 165, 233, 0.45)',
      },
    },
  },
  plugins: [],
};
