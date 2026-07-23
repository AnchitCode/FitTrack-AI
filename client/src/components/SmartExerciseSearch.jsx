import React from 'react';
import { IconWorkout } from './Icons';

export default function SmartExerciseSearch({ query, setQuery, suggestions, onSelect, onClear }) {
  return (
    <div className="relative z-30">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-slate-500 group-focus-within:text-neon-orange transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (onClear) onClear();
          }}
          className="w-full bg-slate-900/60 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-500 outline-none focus:border-neon-orange/50 focus:ring-1 focus:ring-neon-orange/50 transition-all shadow-soft backdrop-blur-sm"
          placeholder="Search exercises (running, squats, cycling…)"
        />
      </div>

      {suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md origin-top animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1">
            {suggestions.map((ex) => {
                const isCardio = ex.category === 'Cardio';
                const isStrength = ex.category === 'Strength';

                const iconColor = isCardio ? 'text-neon-orange bg-neon-orange/10 border-neon-orange/20' : isStrength ? 'text-neon-blue bg-neon-blue/10 border-neon-blue/20' : 'text-neon-purple bg-neon-purple/10 border-neon-purple/20';
                const categoryColor = isCardio ? 'text-neon-orange' : isStrength ? 'text-neon-blue' : 'text-neon-purple';

                return (
                  <button
                    key={ex._id}
                    onClick={() => onSelect(ex)}
                    className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors flex items-center gap-4 group/item"
                  >
                    <div className={`h-10 w-10 shrink-0 grid place-items-center rounded-xl border group-hover/item:scale-110 transition-transform ${iconColor}`}>
                      <IconWorkout />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white truncate">{ex.activityName}</div>
                      <div className={`text-[10px] uppercase font-bold mt-1 tracking-wider ${categoryColor}`}>{ex.category}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-white">{Math.round((ex.met * 3.5 * 70) / 200)} <span className="text-xs text-slate-500 font-semibold">kcal / min</span></div>
                      <div className="text-[10px] text-slate-400 font-medium">Est. 70kg person</div>
                    </div>
                  </button>
                );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
