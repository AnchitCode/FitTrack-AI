import React from 'react';

export default function WorkoutBuilderCard({ exercise, duration, setDuration, onAdd, saving }) {
  if (!exercise) return null;

  const m = Number(duration) || 0;
  // Standard MET formula: Calories burned per minute = (MET x 3.5 x Body Weight in kg) / 200
  // Defaulting to 70kg for live dashboard estimates if user weight isn't passed down.
  const calPerMin = (exercise.met * 3.5 * 70) / 200;
  const cals = Math.round(calPerMin * m);

  return (
    <div className="mt-6 glass-strong rounded-3xl p-6 relative overflow-hidden group animate-in slide-in-from-bottom-4 duration-500 z-10 border border-neon-orange/20">
      <div className="absolute top-0 right-0 w-64 h-64 bg-neon-orange/5 rounded-full blur-3xl -z-10 group-hover:bg-neon-orange/10 transition-colors duration-500" />

      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Selected Exercise</div>
          <div className="text-2xl font-extrabold text-white tracking-tight">{exercise.activityName}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">Workout Duration</label>
          <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-700/50 p-2 rounded-2xl w-full">
            <button
              type="button"
              onClick={() => setDuration(String(Math.max(1, m - 5)))}
              className="w-10 h-10 shrink-0 rounded-xl bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors font-bold text-lg"
            >
              -
            </button>
            <div className="flex-1 flex flex-col items-center">
                <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="bg-transparent text-center text-xl font-bold text-white outline-none w-16"
                />
                <span className="text-[10px] font-bold text-slate-500 uppercase">Minutes</span>
            </div>
            <button
              type="button"
              onClick={() => setDuration(String(m + 5))}
              className="w-10 h-10 shrink-0 rounded-xl bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors font-bold text-lg"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-center items-end text-right">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Estimated Burn</div>
            <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-neon-orange tracking-tight drop-shadow-[0_0_12px_rgba(249,115,22,0.4)]">{cals}</span>
                <span className="text-sm font-bold text-slate-400">kcal</span>
            </div>
        </div>
      </div>

      <button
        onClick={onAdd}
        disabled={saving || !exercise || m <= 0}
        type="button"
        className="mt-8 w-full rounded-2xl bg-gradient-to-r from-neon-orange to-rose-500 p-[1px] group/btn transition-all hover:shadow-glowOrange disabled:opacity-50 disabled:pointer-events-none hover:-translate-y-0.5"
      >
        <div className="bg-slate-900 rounded-[15px] px-4 py-4 transition-colors group-hover/btn:bg-transparent text-center">
          <span className="font-bold text-white transition-colors block tracking-wide">
            {saving ? "Logging Session..." : "Add Workout Session"}
          </span>
        </div>
      </button>
    </div>
  );
}
