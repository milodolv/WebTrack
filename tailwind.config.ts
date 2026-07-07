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
          bg: "#0a0a0f",
          card: "#12121a",
          border: "#1e1e2e",
          blue: "#3b82f6",
          "blue-glow": "#60a5fa",
          muted: "#71717a",
          text: "#e4e4e7",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(59, 130, 246, 0.15)",
      },
    },
  },
  plugins: [],
};
export default config;
