/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { neon: "#00E5FF", dark: "#0B0F14" }
    }
  },
  plugins: []
};
