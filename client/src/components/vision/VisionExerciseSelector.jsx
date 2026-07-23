import React from "react";
import { motion } from "framer-motion";
import { EXERCISE_LIST } from "../../lib/mediapipe/exercises";

const TONE = {
  squat: {
    border: "ring-emerald-500/20",
    bg: "from-emerald-900/40 to-ink-900",
    glow: "hover:shadow-glowGreen",
    text: "text-emerald-400",
    pill: "bg-emerald-500/20 text-emerald-300",
    blob: "bg-emerald-500/10",
  },
  pushup: {
    border: "ring-cyan-500/20",
    bg: "from-cyan-900/40 to-ink-900",
    glow: "hover:shadow-glowBlue",
    text: "text-cyan-400",
    pill: "bg-cyan-500/20 text-cyan-300",
    blob: "bg-cyan-500/10",
  },
  "bicep-curl": {
    border: "ring-purple-500/20",
    bg: "from-purple-900/40 to-ink-900",
    glow: "hover:shadow-glowPurple",
    text: "text-purple-400",
    pill: "bg-purple-500/20 text-purple-300",
    blob: "bg-purple-500/10",
  },
  lunge: {
    border: "ring-orange-500/20",
    bg: "from-orange-900/40 to-ink-900",
    glow: "hover:shadow-glowOrange",
    text: "text-orange-400",
    pill: "bg-orange-500/20 text-orange-300",
    blob: "bg-orange-500/10",
  },
};

export default function VisionExerciseSelector({ onSelect }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {EXERCISE_LIST.map((ex, idx) => {
        const t = TONE[ex.id] || TONE.squat;
        return (
          <motion.button
            key={ex.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            onClick={() => onSelect(ex.id)}
            className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${t.bg} p-6 ring-1 ring-inset ${t.border} text-left transition-all hover:-translate-y-1 ${t.glow} focus:outline-none focus:ring-2 focus:ring-neon-blue/50`}
          >
            {/* Background glow blob */}
            <div
              className={`absolute -right-6 -top-6 h-32 w-32 rounded-full ${t.blob} blur-3xl opacity-30 group-hover:opacity-60 transition-opacity duration-500`}
            />

            <div className="relative z-10">
              <div className="text-4xl mb-3">{ex.icon}</div>
              <div className="text-lg font-bold text-white mb-1">{ex.name}</div>
              <div className="text-sm text-slate-400 mb-3 leading-snug">
                {ex.description}
              </div>

              {/* Muscle group pills */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {ex.muscleGroups.map((mg) => (
                  <span
                    key={mg}
                    className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-2.5 py-0.5 ${t.pill}`}
                  >
                    {mg}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold ${t.text}`}>
                  {ex.difficulty}
                </span>
                <span className="text-xs text-slate-500">
                  ~{ex.caloriesPerRep} kcal / rep
                </span>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
