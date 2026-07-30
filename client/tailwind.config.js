/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ft: {
          bg: "var(--bg)",
          "bg-soft": "var(--bg-soft)",
          surface: "var(--surface)",
          "surface-2": "var(--surface-2)",
          "surface-3": "var(--surface-3)",
          "surface-hover": "var(--surface-hover)",
          line: "var(--line)",
          "line-soft": "var(--line-soft)",
          "line-strong": "var(--line-strong)",
          text: "var(--text)",
          "text-soft": "var(--text-soft)",
          muted: "var(--muted)",
          faint: "var(--faint)",
          ember: "var(--ember)",
          orange: "var(--orange)",
          gold: "var(--gold)",
          green: "var(--green)",
          red: "var(--red)",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque"', "Inter", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        ft: "var(--shadow-sm)",
        "ft-lg": "var(--shadow)",
        "ft-card": "var(--shadow-card)",
        "ft-glow-ember": "var(--shadow-glow-ember)",
        "ft-glow-green": "var(--shadow-glow-green)",
        "ft-glow-gold": "var(--shadow-glow-gold)",
        "ft-glow-red": "var(--shadow-glow-red)",
      },
      borderRadius: {
        ft: "var(--radius)",
        "ft-sm": "var(--radius-sm)",
        "ft-lg": "var(--radius-lg)",
        "ft-xl": "var(--radius-xl)",
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-30%)" },
          "100%": { transform: "translateX(130%)" },
        },
        pop: {
          "0%": { transform: "scale(0.98)", opacity: "0.0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        fillRing: {
          "0%": { strokeDasharray: "0 100" },
          "100%": { strokeDasharray: "var(--pct) 100" },
        },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        shimmer: "shimmer 1.6s ease-in-out infinite",
        pop: "pop 240ms ease-out",
        fillRing: "fillRing 1.2s ease-out forwards",
      },
    },
  },
  plugins: [],
};
