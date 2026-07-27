// tailwind.config.js (Tailwind v3, ESM style cocok Vite)
import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'sans-serif'],
      },
      dropShadow: {
        poke: "0 20px 40px rgba(0, 0, 0, 0.3)",
        glow: "0 0 25px rgba(239, 68, 68, 0.4)",
      },
      boxShadow: {
        panel: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
        chip: "0 10px 30px -5px rgba(0, 0, 0, 0.2)",
        card: "0 20px 40px -15px rgba(0, 0, 0, 0.25)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        'glow-red': "0 0 25px rgba(239, 68, 68, 0.35)",
        'glow-yellow': "0 0 25px rgba(234, 179, 8, 0.35)",
        'glow-blue': "0 0 25px rgba(59, 130, 246, 0.35)",
        'glow-green': "0 0 25px rgba(34, 197, 94, 0.35)",
      },
      borderRadius: {
        "2p": "24px",
        "3xl": "1.75rem",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        spinSlow: { to: { transform: "rotate(360deg)" } },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pokeballShake: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "20%": { transform: "rotate(-18deg)" },
          "40%": { transform: "rotate(18deg)" },
          "60%": { transform: "rotate(-10deg)" },
          "80%": { transform: "rotate(10deg)" },
        },
        damageFloat: {
          "0%": { transform: "translateY(0) scale(0.8)", opacity: "0" },
          "30%": { transform: "translateY(-20px) scale(1.2)", opacity: "1" },
          "100%": { transform: "translateY(-40px) scale(1)", opacity: "0" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        }
      },
      animation: {
        float: "float 3.5s ease-in-out infinite",
        spinSlow: "spinSlow 3s linear infinite",
        shimmer: "shimmer 1.5s linear infinite",
        pokeballShake: "pokeballShake 1.2s ease-in-out infinite",
        damageFloat: "damageFloat 1s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards",
        pulseGlow: "pulseGlow 2s ease-in-out infinite",
      },
      colors: {
        page: "#0b0f19",
        tab: "#ffd54e",
        pokered: "#ee1515",
        pokedark: "#0f172a",
        type: {
          fire: "#ef4444",
          water: "#3b82f6",
          grass: "#22c55e",
          electric: "#eab308",
          psychic: "#ec4899",
          ice: "#06b6d4",
          dragon: "#6366f1",
          dark: "#334155",
          fairy: "#f472b6",
          normal: "#94a3b8",
          fighting: "#f97316",
          flying: "#38bdf8",
          poison: "#a855f7",
          ground: "#d97706",
          rock: "#b45309",
          bug: "#84cc16",
          ghost: "#7e22ce",
          steel: "#64748b",
        }
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        pokedex: {
          primary: "#10b981",
          secondary: "#eab308",
          accent: "#ef4444",
          neutral: "#0f172a",
          "base-100": "#0f172a",
        },
      },
    ],
  },
};

