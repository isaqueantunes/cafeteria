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
        // Paleta "café de origem" — não usar "coffee" genérico
        pergaminho: {
          DEFAULT: "#F5EFE6",
          50: "#FBF8F3",
          100: "#F5EFE6",
          200: "#EBE2D2",
        },
        espresso: {
          DEFAULT: "#1F1410",
          50: "#3A2A21",
          100: "#2D1F17",
          900: "#1F1410",
        },
        torra: {
          DEFAULT: "#6B3F1E",
          light: "#8C5630",
          mid: "#6B3F1E",
          dark: "#3D2412",
        },
        caramelizado: {
          DEFAULT: "#C2884A",
          hover: "#A8723A",
        },
        marcador: "#8C6B4A",
        papel: "#FBF8F3",
        creme: "#E8DDC9",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        "display-tight": "-0.04em",
        "display-wide": "0.02em",
        eyebrow: "0.18em",
      },
      container: {
        center: true,
        padding: {
          DEFAULT: "1.25rem",
          sm: "1.5rem",
          lg: "2rem",
          xl: "2.5rem",
          "2xl": "3rem",
        },
      },
      animation: {
        "fade-up": "fadeUp 600ms cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "fade-in": "fadeIn 400ms ease-out both",
        "drawer-in": "drawerIn 320ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        "backdrop-in": "backdropIn 240ms ease-out",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        drawerIn: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        backdropIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;