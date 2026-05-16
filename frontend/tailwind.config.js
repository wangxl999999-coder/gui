/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a25',
          600: '#252532',
          500: '#3a3a4a',
        },
        accent: {
          red: '#dc2626',
          orange: '#ea580c',
        }
      }
    },
  },
  plugins: [],
}
