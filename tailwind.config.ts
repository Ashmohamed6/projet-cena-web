// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Couleurs officielles du Bénin
        "benin-green": {
          DEFAULT: "#009e60",
          50: "#e6f7f0",
          100: "#b3e6d1",
          200: "#80d5b2",
          300: "#4dc493",
          400: "#1ab374",
          500: "#009e60",
          600: "#008050",
          700: "#006240",
          800: "#004430",
          900: "#002620",
        },
        "benin-yellow": {
          DEFAULT: "#fcd116",
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#fcd116",
          600: "#e5b800",
          700: "#ca9f00",
          800: "#a07d00",
          900: "#755b00",
        },
        "benin-red": {
          DEFAULT: "#e8112d",
          50: "#fef2f2",
          100: "#fee2e2",
          200: "#fecaca",
          300: "#fca5a5",
          400: "#f87171",
          500: "#e8112d",
          600: "#dc2626",
          700: "#b91c1c",
          800: "#991b1b",
          900: "#7f1d1d",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};

export default config;
