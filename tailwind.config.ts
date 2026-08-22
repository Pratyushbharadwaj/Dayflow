import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0C0E",
        sidebar: "#101113",
        surface: {
          DEFAULT: "#151618",
          elevated: "#1B1D20",
          hover: "#22252A",
        },
        border: {
          DEFAULT: "#282B30",
          subtle: "#1F2126",
          strong: "#3B4048",
        },
        text: {
          primary: "#F5F5F5",
          secondary: "#9A9DA3",
          muted: "#6F737A",
        },
        brand: {
          DEFAULT: "#6C63FF",
          hover: "#7A73FF",
          light: "rgba(108, 99, 255, 0.15)",
        },
        status: {
          success: "#35C77A",
          "success-bg": "rgba(53, 199, 122, 0.12)",
          warning: "#F4B740",
          "warning-bg": "rgba(244, 183, 64, 0.12)",
          danger: "#EF5B6A",
          "danger-bg": "rgba(239, 91, 106, 0.12)",
          info: "#48A9FF",
          "info-bg": "rgba(72, 169, 255, 0.12)",
        },
      },
      borderRadius: {
        container: "1.25rem", // 20px (16-24px spec)
        card: "0.875rem",     // 14px (12-18px spec)
        input: "0.6875rem",   // 11px (10-12px spec)
        badge: "9999px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.4)",
        card: "0 4px 12px 0 rgba(0, 0, 0, 0.35)",
        elevated: "0 10px 24px -4px rgba(0, 0, 0, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
