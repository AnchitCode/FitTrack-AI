/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        /* ── New design system tokens ── */
        ft: {
          bg: "var(--bg)",
          "bg-soft": "var(--bg-soft)",
          surface: "var(--surface)",
          "surface-2": "var(--surface-2)",
          "surface-3": "var(--surface-3)",
          line: "var(--line)",
          "line-soft": "var(--line-soft)",
          text: "var(--text)",
          muted: "var(--muted)",
          faint: "var(--faint)",
          ember: "var(--ember)",
          gold: "var(--gold)",
          green: "var(--green)",
          red: "var(--red)",
        },

        /* ── Legacy palettes (kept during migration, removed in step 6) ── */
        ink: {
          950: "#0B0F1A",
          900: "#111827",
          850: "#1A233A",
          800: "#24314A",
        },
        neon: {
          blue: "#4FD1FF",
          green: "#22C55E",
          orange: "#F97316",
          purple: "#A855F7",
          pink: "#FB7185",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque"', "Inter", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        /* New shadows */
        "ft": "var(--shadow-sm)",
        "ft-lg": "var(--shadow)",
        "ft-glow-ember": "var(--shadow-glow-ember)",
        "ft-glow-green": "var(--shadow-glow-green)",
        "ft-glow-gold": "var(--shadow-glow-gold)",
        "ft-glow-red": "var(--shadow-glow-red)",

        /* Legacy shadows (kept during migration) */
        soft: "0 10px 30px rgba(0, 0, 0, 0.4)",
        glowBlue: "0 0 0 1px rgba(79, 209, 255, 0.15), 0 20px 60px rgba(79, 209, 255, 0.12)",
        glowPurple: "0 0 0 1px rgba(168, 85, 247, 0.15), 0 20px 60px rgba(168, 85, 247, 0.12)",
        glowGreen: "0 0 0 1px rgba(34, 197, 94, 0.14), 0 20px 60px rgba(34, 197, 94, 0.12)",
        glowOrange: "0 0 0 1px rgba(249, 115, 22, 0.15), 0 20px 60px rgba(249, 115, 22, 0.12)",
      },
      backgroundImage: {
        /* Legacy gradients (kept during migration) */
        "hero-radial":
          "radial-gradient(900px 500px at 20% 0%, rgba(79, 209, 255, 0.15), transparent 60%), radial-gradient(900px 500px at 80% 10%, rgba(168, 85, 247, 0.12), transparent 60%), radial-gradient(700px 450px at 60% 90%, rgba(34, 197, 94, 0.10), transparent 60%)",
        "card-glow":
          "radial-gradient(400px 200px at 20% 0%, rgba(79, 209, 255, 0.20), transparent 60%), radial-gradient(400px 200px at 80% 0%, rgba(168, 85, 247, 0.15), transparent 60%)",
        "grad-blue-purple": "linear-gradient(135deg, rgba(79, 209, 255, 0.85), rgba(168, 85, 247, 0.85))",
        "grad-green-blue": "linear-gradient(135deg, rgba(34, 197, 94, 0.85), rgba(79, 209, 255, 0.85))",
        "grad-orange-pink": "linear-gradient(135deg, rgba(249, 115, 22, 0.9), rgba(251, 113, 133, 0.85))",
      },
      borderRadius: {
        "ft": "var(--radius)",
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
