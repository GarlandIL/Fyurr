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
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-archivo)", "system-ui", "sans-serif"],
      },
      colors: {
        gallery: {
          bg: "#FAFAFA",
          surface: "#FFFFFF",
          subtle: "#F3F4F6",
          border: "#E5E7EB",
          ink: "#0A0A0A",
          muted: "#64748B",
          faint: "#64748B",
          accent: "#0A0A0A",
          accentHover: "#262626",
          accentSoft: "#F3F4F6",
        },
      },
    },
  },
  plugins: [],
};

export default config;
