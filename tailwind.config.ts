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
        background: "#05070C",
        card: "#0B0E17",
        border: "#161B29",
        accent: {
          DEFAULT: "#3B82F6",
          bright: "#60A5FA",
          dim: "rgba(59, 130, 246, 0.12)",
          glow: "rgba(96, 165, 250, 0.35)",
        },
        foreground: "#E8ECF4",
        muted: "#8890A3",
        positive: "#22C55E",
        negative: "#EF4444",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        "accent-glow": "0 0 24px rgba(59, 130, 246, 0.25)",
        "accent-glow-lg": "0 0 48px rgba(96, 165, 250, 0.2)",
      },
      animation: {
        pulse: "pulse 2s ease-in-out infinite",
        "pulse-slow": "pulse-slow 4s ease-in-out infinite",
      },
      keyframes: {
        "pulse-slow": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.02)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
