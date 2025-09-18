// tailwind.config.js (Tailwind v3, ESM style cocok Vite)
import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts}"],
  theme: {
    extend: {
      dropShadow: {
        poke: "0 25px 60px rgba(15,17,26,0.18)",
      },
      boxShadow: {
        panel: "0 45px 120px -35px rgba(15,17,26,.18)",
        chip: "0 25px 60px -15px rgba(15,17,26,.12)",
        card: "0 30px 80px -20px rgba(15,17,26,0.15)",
      },
      borderRadius: { "2p": "20px" },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-4px)" } },
        spinSlow: { to: { transform: "rotate(360deg)" } },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        float: "float 3s ease-in-out infinite",
        spinSlow: "spinSlow 2.2s linear infinite",
        shimmer: "shimmer 1.2s linear infinite",
      },
      colors: { page: "#e8ecf7", tab: "#ffd54e" },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        pokedex: {
          primary: "#1f8f4c",
          secondary: "#ffd54e",
          accent: "#ef4444",
          neutral: "#1f2937",
          "base-100": "#ffffff",
        },
      },
    ],
  },
};
