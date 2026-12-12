/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Outfit"', '"Plus Jakarta Sans"', "sans-serif"],
      },
      colors: {
        obsidian: "#070709",
        surface: "#121318",
        crimson: "#E11D48",
        gold: "#F59E0B",
      },
    },
  },
  plugins: [],
};
