import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        well: "var(--bg-well)",
        hairline: "var(--border-hairline)",
        foreground: "var(--text-primary)",
        muted: "var(--text-muted)",
        bhav: {
          emerald: "var(--accent-emerald-strong)",
          "emerald-light": "var(--accent-emerald)",
          amber: "var(--accent-amber)",
          danger: "var(--accent-danger)",
        },
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
        display: ["var(--font-rubik)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      boxShadow: {
        card: "var(--shadow-card)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "laser-scan": "laserScan 1.6s ease-in-out infinite",
      },
      keyframes: {
        laserScan: {
          "0%, 100%": { transform: "translateY(0%)", opacity: "0.25" },
          "50%": { transform: "translateY(280%)", opacity: "0.95" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
