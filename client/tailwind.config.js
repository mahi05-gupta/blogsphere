
import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#5850EC",
          50: "#EEEDFD",
          100: "#DEDBFB",
          200: "#BDB6F7",
          300: "#9B92F3",
          400: "#7A6DEF",
          500: "#5850EC",
          600: "#3B2FE0",
          700: "#2C22B0",
          800: "#1E1780",
          900: "#0F0C50",
        },
        accent: {
          DEFAULT: "#00C2A8",
          50: "#E0FBF7",
          100: "#B3F4EA",
          200: "#80ECDC",
          300: "#4DE3CD",
          400: "#26DBC3",
          500: "#00C2A8",
          600: "#00A28D",
          700: "#008271",
          800: "#006255",
          900: "#004239",
        },
        surface: {
          light: "#FAFAFC",
          card: "#FFFFFF",
          border: "#E7E7EF",
          dark: "#0E0E16",
          "card-dark": "#17171F",
          "border-dark": "#262631",
        },
        ink: {
          DEFAULT: "#14141F",
          muted: "#5D5D72",
          dark: "#F2F2F7",
          "muted-dark": "#9C9CB0",
        },
        category: {
          technology: "#3B82F6",
          food: "#F97316",
          travel: "#0EA5A0",
          sports: "#EF4444",
          lifestyle: "#EC4899",
          education: "#8B5CF6",
          entertainment: "#F59E0B",
          health: "#22C55E",
          business: "#64748B",
          other: "#94A3B8",
        },
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
        control: "8px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 12, 40, 0.04), 0 4px 16px rgba(15, 12, 40, 0.06)",
        "card-dark": "0 1px 2px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
