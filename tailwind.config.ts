import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        trace: {
          bg: "#08080d",
          card: "#111118",
          border: "#1c1c28",
          accent: "#7C6FF0",
          "accent-glow": "#9b8ff5",
          muted: "#6b6b7b",
          text: "#e8e8ed",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(124, 111, 240, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
