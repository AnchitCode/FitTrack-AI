import React from 'react';

export default function WorkoutStreakCard({ streak = 0 }) {
  const goal = 5; // e.g. 5 day target streak
  const pct = Math.min(100, Math.round((streak / goal) * 100));
  const circumference = 2 * Math.PI * 24;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-neon-orange/30 bg-gradient-to-br from-neon-orange/10 to-slate-900 p-6 shadow-glowOrange transition-all duration-300 hover:-translate-y-1">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-neon-orange/20 blur-2xl transition-colors duration-500 group-hover:bg-neon-orange/30" />

      <div className="flex items-center gap-6 relative z-10">
        <div className="relative h-16 w-16 shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 60 60">
            <circle
              className="stroke-slate-800"
              strokeWidth="4"
              fill="transparent"
              r="24"
              cx="30"
              cy="30"
            />
            <circle
              className="stroke-neon-orange drop-shadow-[0_0_8px_rgba(249,115,22,0.6)] transition-all duration-1000 ease-out"
              strokeWidth="4"
              strokeLinecap="round"
              fill="transparent"
              r="24"
              cx="30"
              cy="30"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: offset
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl leading-none">🔥</span>
          </div>
        </div>

        <div>
           <div className="text-lg font-extrabold text-white tracking-tight mb-1">Workout Streak</div>
           <div className="text-neon-orange font-bold text-sm mb-2">{streak} days in a row</div>
           <div className="text-xs font-medium leading-relaxed text-slate-300">
             Keep the momentum going. Log today's workout to extend your streak.
           </div>
        </div>
      </div>
    </div>
  );
}
