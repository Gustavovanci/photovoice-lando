/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'epic-bg': '#030305',
        'epic-cyan': '#00f3ff',
        'epic-purple': '#b026ff',
      },
      fontFamily: {
        display: ['Syncopate', 'sans-serif'],
        body: ['Space Grotesk', 'sans-serif'],
      },
    },
  },
  plugins: [],
}