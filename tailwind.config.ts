import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        stonebg: "#F3EFEA",
        cream: "#FAF8F5",
        sandborder: "#C9BFB2",
        sandstone: "#E6DDD0",
        charcoal: "#1C1917",
        warmgrey: "#57534E",
        terracotta: "#7C2D12",
        warmgold: "#B45309",
        forestgreen: "#15803D",
        brickred: "#B91C1C",
        deepemerald: "#047857",
        espresso: "#1B1512",
        bronzeborder: "#6B5B4D",
      },
      fontFamily: {
        serif: [
          "var(--font-lora)",
          "var(--font-noto-kannada)",
          "Georgia",
          "serif",
        ],
        sans: [
          "var(--font-manrope)",
          "var(--font-noto-kannada)",
          "Noto Sans Kannada",
          "sans-serif",
        ],
        mono: ["var(--font-ibm-plex-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
