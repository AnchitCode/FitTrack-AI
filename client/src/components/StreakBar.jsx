import React from "react";

export default function StreakBar({ label, rightLabel, logs = [] }) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  // Create a mock active pattern if none provided,
  // or use the actual boolean map if passed in.
  const activeDays = logs.length === 7 ? logs : [true, true, false, true, false, false, false];

  return (
    <div className="group rounded-ft-lg border border-ft-line bg-ft-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-ft">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-bold uppercase tracking-wider text-ft-muted">{label}</div>
        {rightLabel && <div className="text-sm font-bold text-ft-green">{rightLabel}</div>}
      </div>

      <div className="flex items-center justify-between gap-2 mt-6">
        {days.map((day, idx) => {
          const isActive = activeDays[idx];
          return (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1">
              <div
                className={`flex h-10 w-full max-w-[40px] items-center justify-center rounded-xl border transition-all duration-300 ${
                  isActive
                    ? "border-ft-green/30 bg-ft-green/10 text-ft-green shadow-ft-glow-green scale-110"
                    : "border-ft-line bg-ft-surface/50 text-ft-faint group-hover:bg-ft-surface-2/50"
                }`}
              >
                {isActive ? (
                  <svg className="w-5 h-5 drop-shadow-[0_0_8px_rgba(56,224,163,0.6)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
              <div className={`text-xs font-bold ${isActive ? 'text-ft-muted' : 'text-ft-faint'}`}>{day}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
