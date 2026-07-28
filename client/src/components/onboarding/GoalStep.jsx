import React from "react";
import { motion } from "framer-motion";

const GOALS = [
  {
    value: "lose_weight",
    label: "Lose Weight",
    desc: "Burn fat and reduce body weight",
    icon: "🔥",
    gradient: "from-ft-red500/20 to-orange-500/10",
    ring: "ring-rose-500/30",
    glow: "hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]",
  },
  {
    value: "build_muscle",
    label: "Build Muscle",
    desc: "Increase strength and muscle mass",
    icon: "💪",
    gradient: "from-blue-500/20 to-purple-500/10",
    ring: "ring-blue-500/30",
    glow: "hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]",
  },
  {
    value: "improve_endurance",
    label: "Improve Endurance",
    desc: "Boost stamina and cardiovascular health",
    icon: "🏃",
    gradient: "from-ft-green500/20 to-ft-green500/10",
    ring: "ring-emerald-500/30",
    glow: "hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]",
  },
  {
    value: "maintain_fitness",
    label: "Maintain Fitness",
    desc: "Stay in shape and preserve progress",
    icon: "⚖️",
    gradient: "from-ft-gold500/20 to-ft-gold500/10",
    ring: "ring-amber-500/30",
    glow: "hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]",
  },
  {
    value: "general_health",
    label: "General Health",
    desc: "Improve overall wellness and vitality",
    icon: "🌿",
    gradient: "from-ft-ember500/20 to-sky-500/10",
    ring: "ring-cyan-500/30",
    glow: "hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]",
  },
];

export default function GoalStep({ value, onChange }) {
  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-ft-text tracking-tight">What's your fitness goal?</h2>
        <p className="mt-2 text-sm text-ft-muted">Choose the goal that best describes what you want to achieve.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
        {GOALS.map((goal, idx) => {
          const selected = value === goal.value;
          return (
            <motion.button
              key={goal.value}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.3 }}
              onClick={() => onChange(goal.value)}
              className={`relative group text-left rounded-2xl p-5 transition-all duration-200 border ${
                selected
                  ? `bg-gradient-to-br ${goal.gradient} ${goal.ring} ring-2 scale-[1.02]`
                  : `bg-ft-surface/50 border-ft-line hover:border-ft-line ${goal.glow}`
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`text-2xl flex-shrink-0 ${selected ? "scale-110" : ""} transition-transform`}>
                  {goal.icon}
                </div>
                <div>
                  <div className={`text-sm font-bold ${selected ? "text-ft-text" : "text-ft-text"}`}>
                    {goal.label}
                  </div>
                  <div className="text-xs text-ft-muted mt-1">{goal.desc}</div>
                </div>
              </div>
              {selected && (
                <div className="absolute top-3 right-3">
                  <svg className="w-5 h-5 text-ft-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
