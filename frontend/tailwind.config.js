/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyscom: '#0ff1ce', // Cyscom cyber color
        dark: '#0a0a23',
      },
      fontFamily: {
        cyber: ['"Share Tech Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
