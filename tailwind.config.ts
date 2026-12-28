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
        maroon: {
          bg: "#3B1010",
          deep: "#260808",
          btn: "#5C0607",
          hover: "#731113",
          ink: "#4A0A0B",
        },
        parchment: {
          DEFAULT: "#FBEDD6",
          soft: "#F7EAD2",
          warm: "#F2DEC0",
          edge: "#E6CBA3",
          card: "#FCF4E6",
        },
        gold: {
          accent: "#DEA975",
          bright: "#F0C994",
          deep: "#B57D45",
          bronze: "#7D4F22",
        },
        sea: {
          DEFAULT: "#557B84",
          deep: "#1E5466",
          dark: "#0F3847",
          foam: "#D9ECEF",
        },
        terracotta: {
          DEFAULT: "#8A3D05",
          warm: "#A65314",
        },
        paddy: {
          DEFAULT: "#6B8B3D",
          soft: "#B5C97B",
        },
        plum: {
          soft: "#7A5B91",
          wash: "#D6CAE2",
        },
      },
      fontFamily: {
        display: ["var(--font-berkshire)", "Georgia", "serif"],
        crest: ["var(--font-almendra)", "Georgia", "serif"],
        brush: ["var(--font-brush)", "Georgia", "cursive"],
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        scroll: "0 28px 60px -12px rgba(18, 4, 4, 0.72), 0 12px 24px -8px rgba(18, 4, 4, 0.55)",
        parchment: "0 32px 72px -18px rgba(24, 6, 6, 0.65), inset 0 0 60px rgba(168, 118, 62, 0.16)",
        button: "0 8px 20px -4px rgba(74, 8, 9, 0.45), inset 0 1px 0 rgba(255, 232, 204, 0.25)",
        card: "0 10px 28px -12px rgba(59, 16, 16, 0.16), inset 0 1px 0 rgba(255, 252, 246, 0.75)",
      },
      screens: {
        xs: "390px",
      },
    },
  },
  plugins: [],
};

export default config;
