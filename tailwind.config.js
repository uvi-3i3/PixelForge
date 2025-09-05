/** @type {import('tailwindcss').Config} */
import animate from 'tailwindcss-animate'

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
      brightness: {
        130: '1.30',
        135: '1.35',
        140: '1.40',
      },
      rotate: {
        60: '60deg',
        70: '70deg',
      },
    },
  },
  plugins: [animate],
}
