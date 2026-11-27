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
        background: "#F7F5F0", // Warm Ivory background
        surface: "#FFFFFF",    // Pure white cards & containers
        primary: {
          DEFAULT: "#263B36",  // Deep Forest Green
          dark: "#1C2C28",
          light: "#354E48",
          subtle: "#EAEFEA",
        },
        accent: {
          DEFAULT: "#B69A63",  // Warm Gold / Brass
          dark: "#9E824F",
          light: "#D8C59A",
          subtle: "#F9F6EE",
        },
        ink: {
          main: "#292B29",     // Main text
          secondary: "#898B84",// Secondary text
          muted: "#B2B5AE",    // Subtle borders / placeholders
          subtle: "#E4E6DE",
        },
        status: {
          success: "#2E6B4F",
          warning: "#C28522",
          danger: "#A8383B",
          info: "#2B5E79",
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "-apple-system", "sans-serif"],
        serif: ["var(--font-serif)", "Playfair Display", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(41, 43, 41, 0.04), 0 1px 2px -1px rgba(41, 43, 41, 0.04)",
        elevated: "0 10px 25px -5px rgba(38, 59, 54, 0.06), 0 8px 10px -6px rgba(38, 59, 54, 0.04)",
        dropdown: "0 20px 25px -5px rgba(0, 0, 0, 0.07), 0 8px 10px -6px rgba(0, 0, 0, 0.04)",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
      }
    },
  },
  plugins: [],
};
export default config;
