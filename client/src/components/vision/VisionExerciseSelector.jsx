import React from "react";
import { motion } from "framer-motion";
import { EXERCISE_LIST } from "../../lib/mediapipe/exercises";

const CONFIG = {
  squat: {
    artwork: "/assets/squat-artwork.png",
    objectPosition: "center bottom",
    scale: 1.28,
    translateY: "4%",
    emoji: "🦵",
  },
  pushup: {
    artwork: "/assets/pushup-artwork.png",
    objectPosition: "center center",
    scale: 1.06,
    translateY: "0%",
    emoji: "💪",
  },
  "bicep-curl": {
    artwork: "/assets/bicep-curl-artwork.png",
    objectPosition: "center bottom",
    scale: 1.22,
    translateY: "5%",
    emoji: "🦾",
  },
  lunge: {
    artwork: "/assets/lunge-artwork.png",
    objectPosition: "center bottom",
    scale: 1.08,
    translateY: "2%",
    emoji: "🏃",
  },
};

const DIFFICULTY_COLOR = {
  Beginner: "text-ft-green",
  Intermediate: "text-ft-gold",
  Advanced: "text-ft-red",
};

export default function VisionExerciseSelector({ onSelect }) {
  // Only display the 4 supported exercises
  const supportedIds = ["squat", "pushup", "bicep-curl", "lunge"];
  const exercises = EXERCISE_LIST.filter(ex => supportedIds.includes(ex.id));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {exercises.map((ex, idx) => {
        const conf = CONFIG[ex.id];

        return (
          <motion.button
            key={ex.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            onClick={() => onSelect(ex.id)}
            className="group relative flex flex-col md:flex-row rounded-[24px] border border-ft-line text-left transition-all duration-300 focus:outline-none overflow-hidden min-h-[320px] hover:-translate-y-[2px] hover:border-[rgba(255,106,57,0.32)] hover:shadow-[0_18px_50px_rgba(0,0,0,0.28),0_0_32px_rgba(255,106,57,0.06)] focus:border-[rgba(255,106,57,0.55)] focus:shadow-[0_0_0_2px_rgba(255,106,57,0.12),0_20px_55px_rgba(0,0,0,0.30)]"
            style={{
              background: "radial-gradient(circle at 24% 48%, rgba(255, 106, 57, 0.09), transparent 40%), var(--surface)"
            }}
          >
            {/* Artwork Side (Left on Desktop, Top on Mobile) */}
            <div className="relative w-full md:w-[46%] min-h-[220px] md:min-h-[320px] flex items-end justify-center overflow-hidden shrink-0">
              <img 
                src={conf.artwork} 
                alt={`${ex.name} artwork`}
                className="w-full h-full object-contain pointer-events-none origin-bottom"
                style={{
                  objectPosition: conf.objectPosition,
                  transform: `translateY(${conf.translateY}) scale(${conf.scale})`,
                  filter: "saturate(.95) contrast(1.03)"
                }}
              />
              {/* Soft blend around artwork */}
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "radial-gradient(circle at 50% 52%, rgba(255, 106, 57, 0.13), rgba(255, 106, 57, 0.04) 38%, transparent 68%)"
                }}
              />
              {/* Bottom fade */}
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "linear-gradient(to top, var(--surface) 0%, transparent 28%)"
                }}
              />
            </div>

            {/* Content Side (Right on Desktop, Bottom on Mobile) */}
            <div className="flex-1 w-full md:w-[54%] flex flex-col p-6 md:p-8 relative z-10 md:pl-2">
              <div className="text-xl mb-1">{conf.emoji}</div>
              <h3 className="font-display text-2xl font-bold text-ft-text mb-2 tracking-tight">
                {ex.name}
              </h3>
              <p className="text-sm text-ft-muted mb-6 leading-relaxed flex-1">
                {ex.description}
              </p>

              {/* Muscle Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {ex.muscleGroups.map((mg) => (
                  <span
                    key={mg}
                    className="px-2.5 py-1 rounded-full border border-ft-ember/20 bg-ft-ember/5 text-[10px] font-bold text-ft-ember uppercase tracking-wider font-mono shadow-sm"
                  >
                    {mg}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-ft-line/50 mt-auto">
                <span className={`text-[12px] font-bold font-mono uppercase tracking-wider ${DIFFICULTY_COLOR[ex.difficulty] || "text-ft-muted"}`}>
                  {ex.difficulty}
                </span>
                <span className="font-mono text-[11px] font-semibold text-ft-faint">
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
