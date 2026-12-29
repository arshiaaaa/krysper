module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0a1f",
        surface: "#151231",
        raised: "#1f1a42",
        line: "rgba(255, 255, 255, 0.12)",
        muted: "#aba6c9",
        pink: "#ff4da6",
        mint: "#5ee6b0",
      },
      fontFamily: {
        sans: ["'Manrope Variable'", "sans-serif"],
        display: ["'Bricolage Grotesque Variable'", "sans-serif"],
      },
      animation: {
        pop: "pop 0.25s ease-out",
        rise: "rise 0.4s ease-out",
      },
      keyframes: {
        pop: { "0%": { opacity: 0, transform: "scale(0.4)" }, "70%": { transform: "scale(1.2)" }, "100%": { opacity: 1, transform: "scale(1)" } },
        rise: { "0%": { opacity: 0, transform: "translateY(8px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
