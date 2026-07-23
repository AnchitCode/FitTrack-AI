import React from "react";
import { motion } from "framer-motion";

const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary", desc: "Office job, little or no exercise", icon: "🪑" },
  { value: "lightly_active", label: "Lightly Active", desc: "Light exercise 1-3 days/week", icon: "🚶" },
  { value: "moderately_active", label: "Moderately Active", desc: "Moderate exercise 3-5 days/week", icon: "🏋️" },
  { value: "very_active", label: "Very Active", desc: "Hard exercise 6-7 days/week", icon: "🏃" },
  { value: "extremely_active", label: "Extremely Active", desc: "Athlete or very physical job", icon: "⚡" },
];

const WEEKDAYS = [
  { value: "monday", label: "Mon" },
  { value: "tuesday", label: "Tue" },
  { value: "wednesday", label: "Wed" },
  { value: "thursday", label: "Thu" },
  { value: "friday", label: "Fri" },
  { value: "saturday", label: "Sat" },
  { value: "sunday", label: "Sun" },
];

export default function LifestyleStep({ data, onChange }) {
  const selectedDays = data.availableWorkoutDays || [];

  function toggleDay(day) {
    const current = [...selectedDays];
    const idx = current.indexOf(day);
    if (idx >= 0) {
      current.splice(idx, 1);
    } else {
      current.push(day);
    }
    onChange({ availableWorkoutDays: current });
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Your lifestyle</h2>
        <p className="mt-2 text-sm text-slate-400">This helps us match your plan to your schedule.</p>
      </div>

      <div className="max-w-xl mx-auto space-y-8">
        {/* Activity Level */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 block">
            Daily Activity Level
          </label>
          <div className="space-y-2">
            {ACTIVITY_LEVELS.map((level, idx) => {
              const selected = data.activityLevel === level.value;
              return (
                <motion.button
                  key={level.value}
                  type="button"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => onChange({ activityLevel: level.value })}
                  className={`w-full flex items-center gap-4 rounded-xl px-4 py-3.5 text-left transition-all ${
                    selected
                      ? "bg-neon-blue/15 ring-2 ring-neon-blue border-transparent"
                      : "bg-white/[0.03] border border-white/10 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="text-xl flex-shrink-0">{level.icon}</span>
                  <div className="flex-1">
                    <div className={`text-sm font-bold ${selected ? "text-white" : "text-slate-200"}`}>
                      {level.label}
                    </div>
                    <div className="text-xs text-slate-400">{level.desc}</div>
                  </div>
                  {selected && (
                    <svg className="w-5 h-5 text-neon-blue flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Available Workout Days */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 block">
            Available Workout Days
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Select the days you can commit to working out. We'll build your plan around these.
          </p>
          <div className="flex gap-2 flex-wrap">
            {WEEKDAYS.map((day) => {
              const selected = selectedDays.includes(day.value);
              return (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  className={`rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                    selected
                      ? "bg-neon-green/20 ring-2 ring-neon-green text-neon-green"
                      : "bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {day.label}
                </button>
              );
            })}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {selectedDays.length === 0
              ? "Select at least one day"
              : `${selectedDays.length} day${selectedDays.length === 1 ? "" : "s"} selected`}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
