/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ivory:  { DEFAULT: "#F7F3EA", 2: "#F0EADC" },
        paper:  "#FFFFFF",
        ink:    { DEFAULT: "#15211B", soft: "#3C4B43", muted: "#7C857D", 900: "#0C1A14" },
        forest: { DEFAULT: "#0E5239", 2: "#0A3F2C", tint: "#E6EFE9" },
        gold:   { DEFAULT: "#C9A24B", deep: "#A8842F", tint: "#F5ECD6" },
        amber:  { DEFAULT: "#E29A2B", tint: "#FBEFD6" },
        coral:  { DEFAULT: "#C75D43", tint: "#F7E3DC" },
        sky:    { DEFAULT: "#3E7CB1", tint: "#E1ECF4" },
        violet: { DEFAULT: "#7C5CBF", tint: "#ECE5F8" },
        line:   "#E8E0D0",
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans:  ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,33,27,.04), 0 6px 20px rgba(15,33,27,.05)",
        lg2:  "0 2px 4px rgba(15,33,27,.05), 0 18px 50px rgba(15,33,27,.10)",
      },
    },
  },
  plugins: [],
};
