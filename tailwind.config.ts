import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"]
      },
      colors: {
        bg: "rgb(var(--color-bg) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        "surface-alt": "rgb(var(--color-surface-alt) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        border: "rgb(var(--color-border) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        "accent-hover": "rgb(var(--color-accent-hover) / <alpha-value>)",
        cyan: "rgb(var(--color-cyan) / <alpha-value>)"
      },
      borderRadius: {
        card: "1.5rem",
        panel: "2rem"
      },
      boxShadow: {
        soft: "0 1px 0 rgb(255 255 255 / 0.55) inset, 0 10px 30px -14px rgb(var(--shadow) / 0.28)",
        glass: "0 1px 0 rgb(255 255 255 / 0.6) inset, 0 28px 70px -28px rgb(var(--shadow) / 0.5)",
        glow: "0 0 0 1px rgb(var(--color-accent) / 0.35), 0 10px 34px -8px rgb(var(--color-accent) / 0.55)"
      },
      keyframes: {
        "aurora-a": {
          "0%": { transform: "translate3d(-6%, -4%, 0) scale(1)" },
          "100%": { transform: "translate3d(10%, 8%, 0) scale(1.18)" }
        },
        "aurora-b": {
          "0%": { transform: "translate3d(8%, 6%, 0) scale(1.1)" },
          "100%": { transform: "translate3d(-10%, -6%, 0) scale(0.95)" }
        },
        "aurora-c": {
          "0%": { transform: "translate3d(0, 8%, 0) scale(1)" },
          "100%": { transform: "translate3d(-8%, -10%, 0) scale(1.2)" }
        }
      },
      animation: {
        "aurora-a": "aurora-a 26s ease-in-out infinite alternate",
        "aurora-b": "aurora-b 32s ease-in-out infinite alternate",
        "aurora-c": "aurora-c 38s ease-in-out infinite alternate"
      }
    }
  },
  plugins: []
};

export default config;
