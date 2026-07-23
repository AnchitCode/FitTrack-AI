import React from "react";

export default function StreakBar({ label, rightLabel, logs = [] }) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  // Create a mock active pattern if none provided,
  // or use the actual boolean map if passed in.
  const activeDays = logs.length === 7 ? logs : [true, true, false, true, false, false, false];

  return (
    <div className="group glass-strong rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-bold uppercase tracking-wider text-slate-400">{label}</div>
        {rightLabel && <div className="text-sm font-bold text-neon-green">{rightLabel}</div>}
      </div>

      <div className="flex items-center justify-between gap-2 mt-6">
        {days.map((day, idx) => {
          const isActive = activeDays[idx];
          return (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1">
              <div
                className={`flex h-10 w-full max-w-[40px] items-center justify-center rounded-xl border transition-all duration-300 ${
                  isActive
                    ? "border-neon-green/30 bg-neon-green/10 text-neon-green shadow-glowGreen scale-110"
                    : "border-slate-800 bg-slate-900/50 text-slate-600 group-hover:bg-slate-800/50"
                }`}
              >
                {isActive ? (
                  <svg className="w-5 h-5 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
              <div className={`text-xs font-bold ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>{day}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
