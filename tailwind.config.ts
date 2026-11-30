import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
        display: ["var(--font-quicksand)", "var(--font-nunito)", "sans-serif"],
      },
      colors: {
        cream: "#FFFDF7",
        skysoft: "#EBF7FF",
        mintsoft: "#E9FBF3",
        peachsoft: "#FFF1E6",
        lavender: "#F3EEFF",
        sunny: "#FFF7D6",
      },
      boxShadow: {
        playful: "0 4px 0 0 rgba(15, 23, 42, 0.08)",
        "playful-sky": "0 4px 0 0 #0284C7",
        "playful-mint": "0 4px 0 0 #059669",
        "playful-amber": "0 4px 0 0 #D97706",
      },
      keyframes: {
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.96) translateY(6px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "gentle-bounce": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "pop-in": "pop-in 0.25s ease-out forwards",
        "gentle-bounce": "gentle-bounce 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
