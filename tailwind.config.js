/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        physiological: '#3B82F6',
        'work-learning': '#22C55E',
        transport: '#F97316',
        leisure: '#A855F7',
        social: '#EF4444',
        other: '#6B7280',
      },
    },
  },
  plugins: [],
}
